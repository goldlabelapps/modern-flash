---
order: 103
title: Garmin Devices & FIT Conversion
description: How Garmin Forerunner, Fenix, and Edge computers record FIT binary files and convert to GPX.
icon: watch
tags: garmin, fit, edge, fenix, elevation, barometric
category: Data Collection
---

# Garmin Devices & FIT Conversion

Garmin dominates the endurance sports and outdoor navigation market with devices ranging from **Forerunner** and **Fenix** watches to **Edge** cycling computers.

---

## Native Binary Storage: FIT vs GPX

While Garmin devices export GPX files via Garmin Connect or USB mass storage, they internally write files in **FIT (Flexible and Interoperable Data Transfer)** format.

```
[Satellites / Sensors] ──> [Garmin Chipset] ──> [.FIT Binary File] ──> [Garmin Connect API / USB] ──> [GPX Export]
```

### Why FIT on Device?
- **Compact File Size**: Binary encoding uses up to 90% less disk space than raw XML.
- **Power Efficiency**: Low CPU overhead when writing binary structs on low-power ARM microcontrollers.

---

## Elevation: Barometric Altimeter vs GPS Altitude

Garmin devices record elevation using two distinct sensors:
1. **GPS Altitude**: Calculated via satellite geometry, subject to vertical dilution of precision (VDOP) errors.
2. **Barometric Altimeter**: Measures ambient atmospheric pressure changes, delivering smooth, high-resolution elevation gain profiles.

When exporting to GPX via Garmin Connect, elevation data defaults to the barometric altimeter curve or automatically applies DEM (Digital Elevation Model) terrain correction.
