---
order: 135
title: OS Location Services & Background Tracking
description: iOS CoreLocation and Android Fused Location Provider APIs, battery optimization, and power management.
icon: cpu
tags: ios, corelocation, android, fusedlocation, battery, background-tracking
category: Data Collection
---

# OS Location Services & Background Tracking

Apps running on iOS or Android do not query the GPS chip directly. Instead, they interact with operating system location abstraction layers.

---

## OS Abstraction Layers

### 1. iOS CoreLocation (`CLLocationManager`)
Apple's framework blends GPS, Wi-Fi cell tower triangulation, Bluetooth beacons, and magnetometer sensors to compute location fixes efficiently.
- **Desired Accuracy Modes**: `kCLLocationAccuracyBestForNavigation`, `kCLLocationAccuracyBest`, `kCLLocationAccuracyNearestTenMeters`.
- **Background Modes**: Requires explicit user authorization (`Always`) and UI background mode flags (`location`).

### 2. Android Fused Location Provider API
Google Play Services fuses GNSS satellite signals, Wi-Fi RTT, and accelerometer/gyroscope dead reckoning.
- **Priority Settings**: `PRIORITY_HIGH_ACCURACY` (uses GPS satellite hardware), `PRIORITY_BALANCED_POWER_ACCURACY`.
- **Foreground Services**: Android requires persistent notifications for background location tracking to prevent silent battery drain.

---

## Battery vs Precision Tradeoffs

Continuous 1Hz GPS chip sampling drains smartphone batteries rapidly. Mobile apps balance track log quality by applying:
- **Distance Filters**: Emitting a new `<trkpt>` only when the user moves beyond a minimum distance threshold (e.g., 5 meters).
- **Time Thresholds**: Logging fixes every 1–5 seconds during outdoor sports, vs lower frequency when stationary.
