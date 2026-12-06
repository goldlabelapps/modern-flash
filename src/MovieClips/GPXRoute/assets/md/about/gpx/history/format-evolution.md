---
order: 112
title: Evolution of Spatial Data Formats
description: From raw NMEA 0183 serial streams to KML, TCX, FIT, and GPX file standards.
icon: file-text
tags: nmea, kml, tcx, fit, formats, standards
category: History & Evolution
---

# Evolution of Spatial Data Formats

As consumer GPS devices proliferated in the early 2000s, software developers needed standard ways to persist, interchange, and display spatial movement logs.

---

## Evolution Timeline

```
[NMEA 0183 Serial Sentences]
        │
        ├──> [KML / KMZ] (Keyhole / Google Earth)
        ├──> [GPX] (Open XML Standard - Topografix, 2002)
        ├──> [TCX] (Garmin Training Center XML)
        └──> [FIT] (Garmin Flexible & Interoperable Data Binary)
```

---

## 1. NMEA 0183 (Serial Sentences)
Created by the National Marine Electronics Association, **NMEA 0183** is an ASCII serial protocol used by hardware receivers to output live GPS fixes over RS-232/USB.
- Sample sentence: `$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47`
- *Limitation*: Designed for streaming sensor data, not file storage or route sharing.

## 2. Keyhole Markup Language (KML / KMZ)
Developed by Keyhole Inc. (acquired by Google in 2004 for Google Earth), **KML** focuses heavily on visual presentation, styling, 3D overlays, and camera angles alongside coordinates.

## 3. Training Center XML (TCX)
Introduced by Garmin in 2006, **TCX** was optimized for fitness activities, structuring data into laps, workouts, and heart rate zones alongside spatial points.

## 4. Flexible and Interoperable Data Transfer (FIT)
Garmin later introduced the binary **FIT** format to save storage and battery on low-power wearable chips. While ultra-compact, FIT requires binary parsers, whereas **GPX** remains the universal, human-readable XML standard for web interoperability.
