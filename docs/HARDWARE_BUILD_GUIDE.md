# Hardware Build Guide — JalRakshak Benchtop Rig

## 1. Benchtop Dimensions

- **Tabletop footprint**: `90 × 45 cm` foam-board city base on a `150 × 75 cm` expo table.
- **Road strip**: `70 × 20 cm` with recessed roadside grate leading into upstream chamber.
- **Chambers**: Two transparent acrylic chambers (`10 × 10 × 15 cm` internal cross-section `100 cm²`; overflow crest marked at `13.5 cm`).
- **Underground pipe**: Transparent PVC (`32–40 mm` internal diameter, `50–60 cm` long) with removable perforated debris insert.
- **Reservoir tank**: `3–5 L` collection tank (`~20 × 20 cm` measured cross-section `A_tank`) + submersible mini DC recirculation pump.
- **Diagnostic chamber**: `100–200 ml` acrylic reservoir with hinged flap actuated by SG90 micro servo (`100 ml` release = `+1.0 cm` rise in `100 cm²` upstream chamber).

---

## 2. ESP32 GPIO Pin Map

| Signal                   | ESP32 GPIO          | Electrical Interface                           | Notes                                             |
| :----------------------- | :------------------ | :--------------------------------------------- | :------------------------------------------------ |
| Upstream `TRIG`          | `GPIO 13`           | Direct 3.3 V output                            | Sequential trigger (`0 ms`)                       |
| Upstream `ECHO`          | `GPIO 34`           | **1 kΩ / 2 kΩ 5 V -> 3.3 V divider**           | Input-only pin; never feed 5 V directly           |
| Downstream `TRIG`        | `GPIO 14`           | Direct 3.3 V output                            | Triggered `+65 ms` after upstream                 |
| Downstream `ECHO`        | `GPIO 35`           | **1 kΩ / 2 kΩ 5 V -> 3.3 V divider**           | Input-only pin                                    |
| Tank `TRIG`              | `GPIO 27`           | Direct 3.3 V output                            | Triggered `+130 ms` after upstream                |
| Tank `ECHO`              | `GPIO 32`           | **1 kΩ / 2 kΩ 5 V -> 3.3 V divider**           | Supports digital input                            |
| Ponding probe excitation | `GPIO 25`           | 10 ms pulsed output                            | Prevents DC electrolysis corrosion                |
| Ponding probe sense      | `GPIO 33`           | ADC1 input (or float switch)                   | Reads wet/dry state at roadside grate             |
| SG90 Servo PWM           | `GPIO 18`           | 50 Hz PWM + **dedicated/decoupled 5 V rail**   | Add `470–1000 µF` bulk cap across servo `5 V/GND` |
| Recirculation Pump       | `GPIO 19`           | Logic-level N-MOSFET + `1N4007` flyback diode  | Wire physical toggle cutoff switch in series      |
| Status LEDs (G / Y / R)  | `GPIO 21 / 22 / 23` | `220 Ω` current-limiting resistors             | Local visual alerts                               |
| Piezo Buzzer             | `GPIO 26`           | Active/passive buzzer via `100 Ω` / transistor | Audible high-risk alert                           |

---

## 3. Mandatory Calibration Procedure (Before Experiments E01–E08)

1. **Tank Cross-Section (`A_tank`)**: Measure internal length and width of the collection tank (`cm`) with a ruler (`A_tank = L × W`, e.g., `400 cm²`). Record in `calibration_baselines`.
2. **Pump Flow Calibration (`Q_pump`)**: Run the pump at operating voltage into a graduated measuring cup for `30 s`, repeat 3 times, and average (`Q_pump = volume_ml / 0.5 / 1000` in `L/min`). Never use nominal pump ratings.
3. **HC-SR04 Mounting Height**: Mount each sensor **at least 4 cm above the 15 cm chamber top** (`SENSOR_MOUNT_HEIGHT_CM >= 19.0 cm`) so the 2 cm minimum ultrasonic dead zone never clips high water levels.
4. **Clear-Drain Baseline**: Run clear water at `Q_low` (`~0.9 L/min`), release 5 separate `100 ml` AHDM pulses, and record the median recovery time (`clear_recovery_max_s`) and head differential (`clear_head_diff_max_cm`).

---

## 4. Safety Checklist

- All electronics sit above the water plane on **5 V DC only** (no mains AC on the bench).
- Common ground tied cleanly between ESP32, 5 V servo/sensor supply, and MOSFET drain source.
- Manual hardware cutoff switch interrupts pump power immediately without relying on firmware.
- Overflow return tube routes excess upstream/downstream spillover safely back to the `3–5 L` reservoir.
