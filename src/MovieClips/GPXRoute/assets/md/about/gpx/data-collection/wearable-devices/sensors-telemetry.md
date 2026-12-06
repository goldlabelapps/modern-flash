---
order: 133
title: External Sensors & Telemetry
description: How ANT+ and Bluetooth Low Energy sensors stream heart rate, power, and cadence into GPX trackpoints.
icon: zap
tags: ant-plus, bluetooth-le, heartrate, power-meter, cadence, sensors
category: Data Collection
---

# External Sensors & Telemetry

Modern outdoor activities involve much more than latitude and longitude. Devices record biophysical and mechanical metrics streamed from external body and bike sensors.

---

## Sensor Communication Protocols

```
┌─────────────────────────────────────────────────────────────┐
│                       External Sensors                      │
├──────────────────────────────┬──────────────────────────────┤
│ Chest Strap / Optical HR     │ Heart Rate (bpm)             │
│ Cycling Power Meter          │ Power (Watts), Balance       │
│ Cadence & Speed Sensors      │ Revolutions per minute (RPM) │
│ Core Temp / Muscle O2        │ Temperature (°C), SmO2       │
└──────────────┬───────────────┴──────────────┬───────────────┘
               │                              │
          [ANT+ 2.4GHz]                 [Bluetooth LE]
               │                              │
               └──────────────┬───────────────┘
                              ▼
                   [GPS Head Unit / Watch]
                              │
                              ▼
                [GPX File (<extensions>)]
```

---

## Sensor Tagging in GPX

Standard GPX 1.1 does not contain native fields for heart rate or power. Hardware vendors store this telemetry inside the `<extensions>` tag using namespace extensions such as `gpxtpx:TrackPointExtension`:

```xml
<trkpt lat="37.7749" lon="-122.4194">
  <ele>45.2</ele>
  <time>2026-09-15T08:30:00Z</time>
  <extensions>
    <gpxtpx:TrackPointExtension>
      <gpxtpx:hr>164</gpxtpx:hr>
      <gpxtpx:cad>88</gpxtpx:cad>
    </gpxtpx:TrackPointExtension>
  </extensions>
</trkpt>
```
