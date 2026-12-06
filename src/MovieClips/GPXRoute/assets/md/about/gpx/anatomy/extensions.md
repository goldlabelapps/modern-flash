---
order: 152
title: GPX Extensions & Custom Tags
description: How custom XML schemas add heart rate, cadence, power, and temperature data to GPX trackpoints.
icon: puzzle
tags: extensions, garmin-extensions, hr, cadence, power, xml-schema
category: GPX Data Anatomy
---

# GPX Extensions & Custom Tags

Because standard GPX 1.1 strictly specifies spatial fields (`lat`, `lon`, `ele`, `time`), vendor-specific data relies on the `<extensions>` element.

---

## Popular Extension Schemas

### 1. Garmin TrackPoint Extension v2 (`gpxtpx`)
The most widely supported extension format across Strava, Garmin, Wahoo, and Suunto:

```xml
<trkpt lat="37.7749" lon="-122.4194">
  <ele>45.2</ele>
  <time>2026-09-15T08:30:00Z</time>
  <extensions>
    <gpxtpx:TrackPointExtension>
      <gpxtpx:atemp>18.5</gpxtpx:atemp>  <!-- Air Temp °C -->
      <gpxtpx:hr>155</gpxtpx:hr>         <!-- Heart Rate BPM -->
      <gpxtpx:cad>86</gpxtpx:cad>        <!-- Cadence RPM -->
    </gpxtpx:TrackPointExtension>
  </extensions>
</trkpt>
```

### 2. Cycling Power Extensions (`gpxpx` / `ns3`)
Used by cycling power meters to encode wattage and left/right pedal smoothness:

```xml
<extensions>
  <power>285</power> <!-- Power in Watts -->
</extensions>
```

---

## Extensibility Best Practices

1. **Namespace Declarations**: Always include standard XML namespace declarations in the root `<gpx>` element (`xmlns:gpxtpx="..."`).
2. **Graceful Degradation**: Parsers should ignore unrecognized XML elements inside `<extensions>` without crashing.
