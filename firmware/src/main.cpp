#include <Arduino.h>
#include <ArduinoJson.h>
#include <ESP32Servo.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <esp_task_wdt.h>
#include <math.h>
#include <time.h>

#if __has_include("secrets.h")
#include "secrets.h"
#else
#warning "secrets.h not found; using placeholder build values from secrets.h.example"
#include "secrets.h.example"
#endif

// --- Pin Map (avoids ESP32 boot-strapping conflicts) ---
static const int PIN_TRIG_UP = 13;
static const int PIN_ECHO_UP = 34;   // Input-only, via 5V->3.3V divider
static const int PIN_TRIG_DN = 14;
static const int PIN_ECHO_DN = 35;   // Input-only, via 5V->3.3V divider
static const int PIN_TRIG_TK = 27;
static const int PIN_ECHO_TK = 32;   // Via 5V->3.3V divider

static const int PIN_PONDING_PWR = 25; // Pulsed 10 ms excitation to prevent electrolysis
static const int PIN_PONDING_ADC = 33; // Divider / float switch sense
static const int PIN_SERVO = 18;
static const int PIN_PUMP_MOSFET = 19;
static const int PIN_LED_GREEN = 21;
static const int PIN_LED_YELLOW = 22;
static const int PIN_LED_RED = 23;
static const int PIN_BUZZER = 26;

// --- Calibration Constants (Uncalibrated Bench Defaults) ---
static const float CHAMBER_HEIGHT_CM = 15.0f;
static const float SENSOR_MOUNT_HEIGHT_CM = 19.5f; // Mounted >= 4 cm above 15 cm max water
static const float SAFE_PULSE_CLEARANCE_CM = 10.5f;
static const float CLEAR_HEAD_DIFF_MAX_CM = 3.0f;
static const float SPEED_OF_SOUND_CM_PER_US = 0.0348f; // ~28 C Vadodara ambient

static const int SAMPLE_INTERVAL_MS = 1000;
static const int RING_BUFFER_CAP = 60;
static const int WDT_TIMEOUT_S = 15;

struct TelemetryFrame {
  char ts_utc[32];
  float upstream_cm;
  float downstream_cm;
  float tank_cm;
  bool road_wet;
  bool pump_state;
  bool servo_state;
  uint32_t seq_no;
};

static TelemetryFrame ringBuf[RING_BUFFER_CAP];
static int ringHead = 0;
static int ringCount = 0;
static uint32_t seqCounter = 1;
static bool pumpRunning = true;
static bool servoOpen = false;
static unsigned long servoOpenedAtMs = 0;

static Servo diagnosticServo;

float medianOfFive(float vals[5], int count) {
  if (count <= 0) return NAN;
  for (int i = 0; i < count - 1; i++) {
    for (int j = i + 1; j < count; j++) {
      if (vals[j] < vals[i]) {
        float tmp = vals[i];
        vals[i] = vals[j];
        vals[j] = tmp;
      }
    }
  }
  return vals[count / 2];
}

float readUltrasonicDepthCm(int trigPin, int echoPin) {
  float valid[5];
  int validCount = 0;

  for (int i = 0; i < 5; i++) {
    digitalWrite(trigPin, LOW);
    delayMicroseconds(2);
    digitalWrite(trigPin, HIGH);
    delayMicroseconds(10);
    digitalWrite(trigPin, LOW);

    long durationUs = pulseIn(echoPin, HIGH, 25000);
    if (durationUs > 0) {
      float distanceCm = (durationUs * SPEED_OF_SOUND_CM_PER_US) / 2.0f;
      if (distanceCm >= 2.0f && distanceCm <= 40.0f) {
        valid[validCount++] = distanceCm;
      }
    }
    delay(25);
  }

  float dist = medianOfFive(valid, validCount);
  if (isnan(dist)) return NAN;
  float waterLevel = SENSOR_MOUNT_HEIGHT_CM - dist;
  if (waterLevel < 0.0f) waterLevel = 0.0f;
  if (waterLevel > CHAMBER_HEIGHT_CM) waterLevel = CHAMBER_HEIGHT_CM;
  return roundf(waterLevel * 10.0f) / 10.0f;
}

bool readPondingProbeWet() {
  // Energize for 10 ms only to avoid DC electrode corrosion
  digitalWrite(PIN_PONDING_PWR, HIGH);
  delay(10);
  int raw = analogRead(PIN_PONDING_ADC);
  digitalWrite(PIN_PONDING_PWR, LOW);
  return raw > 1600;
}

void formatIsoUtc(char* out, size_t len) {
  time_t now = time(nullptr);
  struct tm timeinfo;
  if (now > 1700000000 && gmtime_r(&now, &timeinfo)) {
    strftime(out, len, "%Y-%m-%dT%H:%M:%SZ", &timeinfo);
  } else {
    snprintf(out, len, "1970-01-01T00:00:%02luZ", millis() / 1000UL);
  }
}

void setStatusOutputs(bool fault, bool highRisk, bool suspected) {
  digitalWrite(PIN_LED_GREEN, (!fault && !highRisk && !suspected) ? HIGH : LOW);
  digitalWrite(PIN_LED_YELLOW, (suspected && !highRisk) ? HIGH : LOW);
  digitalWrite(PIN_LED_RED, (highRisk || fault) ? HIGH : LOW);
  if (highRisk) {
    tone(PIN_BUZZER, 2200, 120);
  }
}

// LOCAL SAFETY GATE: executes independently of Wi-Fi or remote commands.
bool attemptAhdmPulse(float upstreamCm) {
  if (isnan(upstreamCm) || upstreamCm > SAFE_PULSE_CLEARANCE_CM) {
    return false;
  }
  diagnosticServo.write(75); // Open 100 ml flap
  servoOpen = true;
  servoOpenedAtMs = millis();
  return true;
}

void enqueueFrame(const TelemetryFrame& f) {
  int idx = (ringHead + ringCount) % RING_BUFFER_CAP;
  if (ringCount == RING_BUFFER_CAP) {
    ringHead = (ringHead + 1) % RING_BUFFER_CAP;
  } else {
    ringCount++;
  }
  ringBuf[idx] = f;
}

bool postFrameToBackend(const TelemetryFrame& f, bool* serverRequestedTest) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  http.setTimeout(3000);
  if (!http.begin(JR_INGEST_URL)) return false;
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Device-Key", JR_DEVICE_API_KEY);

  JsonDocument doc;
  doc["device_id"] = JR_DEVICE_ID;
  doc["ts_utc"] = f.ts_utc;
  doc["upstream_cm"] = f.upstream_cm;
  doc["downstream_cm"] = f.downstream_cm;
  doc["tank_cm"] = f.tank_cm;
  doc["road_wet"] = f.road_wet;
  doc["pump_state"] = f.pump_state;
  doc["servo_state"] = f.servo_state;
  doc["fw_version"] = "0.1.0";
  doc["seq_no"] = f.seq_no;
  doc["mode"] = "LIVE";

  String body;
  serializeJson(doc, body);
  int code = http.POST(body);
  if (code >= 200 && code < 300) {
    String resp = http.getString();
    JsonDocument respDoc;
    if (deserializeJson(respDoc, resp) == DeserializationError::Ok) {
      JsonArray cmds = respDoc["pending_commands"];
      for (JsonObject c : cmds) {
        if (strcmp(c["command"] | "", "RUN_AHDM_TEST") == 0) {
          *serverRequestedTest = true;
        }
      }
    }
    http.end();
    return true;
  }
  http.end();
  return false;
}

void setup() {
  Serial.begin(115200);
  esp_task_wdt_init(WDT_TIMEOUT_S, true);
  esp_task_wdt_add(nullptr);

  pinMode(PIN_TRIG_UP, OUTPUT);
  pinMode(PIN_ECHO_UP, INPUT);
  pinMode(PIN_TRIG_DN, OUTPUT);
  pinMode(PIN_ECHO_DN, INPUT);
  pinMode(PIN_TRIG_TK, OUTPUT);
  pinMode(PIN_ECHO_TK, INPUT);
  pinMode(PIN_PONDING_PWR, OUTPUT);
  digitalWrite(PIN_PONDING_PWR, LOW);
  pinMode(PIN_PUMP_MOSFET, OUTPUT);
  digitalWrite(PIN_PUMP_MOSFET, HIGH); // Manual cutoff switch remains in series

  pinMode(PIN_LED_GREEN, OUTPUT);
  pinMode(PIN_LED_YELLOW, OUTPUT);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);

  diagnosticServo.attach(PIN_SERVO);
  diagnosticServo.write(0);

  WiFi.mode(WIFI_STA);
  WiFi.begin(JR_WIFI_SSID, JR_WIFI_PASSWORD);
  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 8000) {
    delay(250);
    esp_task_wdt_reset();
  }
  if (WiFi.status() == WL_CONNECTED) {
    configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  }
}

void loop() {
  esp_task_wdt_reset();

  // Close servo flap after 1.5 s pulse release
  if (servoOpen && millis() - servoOpenedAtMs >= 1500) {
    diagnosticServo.write(0);
    servoOpen = false;
  }

  // Sequential triggers (>= 60 ms spacing prevents ultrasonic crosstalk)
  float upCm = readUltrasonicDepthCm(PIN_TRIG_UP, PIN_ECHO_UP);
  delay(65);
  float dnCm = readUltrasonicDepthCm(PIN_TRIG_DN, PIN_ECHO_DN);
  delay(65);
  float tkCm = readUltrasonicDepthCm(PIN_TRIG_TK, PIN_ECHO_TK);
  bool roadWet = readPondingProbeWet();

  bool fault = isnan(upCm) || isnan(dnCm) || isnan(tkCm);
  bool highRisk = (!fault && (upCm > SAFE_PULSE_CLEARANCE_CM || roadWet));
  bool suspected = (!fault && ((upCm - dnCm) > CLEAR_HEAD_DIFF_MAX_CM));

  setStatusOutputs(fault, highRisk, suspected);

  if (!fault) {
    TelemetryFrame frame{};
    formatIsoUtc(frame.ts_utc, sizeof(frame.ts_utc));
    frame.upstream_cm = upCm;
    frame.downstream_cm = dnCm;
    frame.tank_cm = tkCm;
    frame.road_wet = roadWet;
    frame.pump_state = pumpRunning;
    frame.servo_state = servoOpen;
    frame.seq_no = seqCounter++;
    enqueueFrame(frame);
  }

  // Flush offline ring buffer when Wi-Fi is available
  bool serverTest = false;
  while (ringCount > 0 && WiFi.status() == WL_CONNECTED) {
    if (!postFrameToBackend(ringBuf[ringHead], &serverTest)) {
      break;
    }
    ringHead = (ringHead + 1) % RING_BUFFER_CAP;
    ringCount--;
    esp_task_wdt_reset();
  }

  if (serverTest && !servoOpen) {
    attemptAhdmPulse(upCm);
  }

  delay(SAMPLE_INTERVAL_MS);
}
