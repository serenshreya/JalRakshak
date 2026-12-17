# Feasibility Report — JalRakshak

## 1. Technical & Hydraulic Feasibility

- **Benchtop Physics (`10×10×15 cm` chambers, `36 mm` pipe)**: A `100 ml` pulse injects `1.0 cm` of instantaneous head—large enough to exceed HC-SR04's ~`0.3 cm` measurement resolution cleanly without overflowing when `upstream_cm <= 10.5 cm`.
- **Inlet Blockage Detection Gap (Resolved via Ponding Probe)**: Adding a ~₹45 pulsed GPIO ponding probe or sealed reed float switch makes surface grate blockage directly observable rather than inferred.
- **Discharge Uncertainty (`Q_out = A_tank · dh/dt + Q_pump`)**: Using a 10-sample rolling linear slope limits differentiation noise; output is restricted to 1 decimal place (`±0.2–0.3 L/min` estimated uncertainty) and requires measuring-cup calibration of `Q_pump`.
- **HC-SR04 Limits**: Sequential `65 ms` triggers eliminate crosstalk; `>= 4 cm` mounting margin avoids the `2 cm` minimum dead zone; median-of-5 filters splash outliers.

## 2. Electronics & Power Feasibility

- Voltage dividers (`1 kΩ / 2 kΩ`) protect 3.3 V ESP32 GPIOs from 5 V Echo pins.
- Dedicated/decoupled 5 V supply (`470–1000 µF` capacitor) prevents SG90 servo stall brownouts.
- N-MOSFET + `1N4007` flyback diode + manual toggle cutoff switch isolate inductive pump loads.

## 3. Operational & Network Feasibility

- **Expo LAN Mode**: Works completely offline on a phone hotspot; ESP32 buffers up to 60 readings in RAM during Wi-Fi drops and executes safety gates locally.
- **Scaling to Real Municipal Drains**: Hobby HC-SR04 and SG90 actuators **will fail** in real monsoon sewers due to humidity, grease, and solid trash. Production deployment requires IP67/IP68 ultrasonic or pressure sensors, debris-tolerant solenoid/flushing valves, LoRaWAN/NB-IoT backhaul, and per-manhole calibration.

## 4. Legal & Financial Feasibility

- Benchtop prototype fits comfortably inside **₹2,000–₹2,500** (`~₹2,129` estimate).
- All external data collectors use permitted APIs with attribution (`Open-Meteo` CC BY 4.0 non-commercial, `OSM` ODbL, `NASA POWER`), while restricted feeds (`IMD`, `Bhuvan`) are link-only.
