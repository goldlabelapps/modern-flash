---
order: 101
title: Waypoints, Routes & Tracks
description: Deep dive into <wpt>, <rte>, and <trk> elements in GPX 1.1 files.
icon: map-pin
tags: wpt, rte, trk, trkpt, trkseg, gpx-schema
category: GPX Data Anatomy
---

# Waypoints, Routes & Tracks

GPX distinguishes between three types of spatial coordinates:

---

## 1. Waypoints (`<wpt>`)
A **Waypoint** represents an isolated, named point of interest (POI) independent of any specific sequence or path.
- *Examples*: A summit peak, campsite, water spring, or parking spot.

```xml
<wpt lat="46.0207" lon="7.7491">
  <ele>4478.0</ele>
  <name>Matterhorn Summit</name>
  <sym>Summit</sym>
</wpt>
```

---

## 2. Routes (`<rte>`)
A **Route** represents an ordered sequence of navigation turn points (`<rtept>`) representing a planned journey.
- *Key Concept*: It relies on the receiving GPS device to calculate road/trail routing between turn points.

```xml
<rte>
  <name>Alpine Loop Plan</name>
  <rtept lat="46.0100" lon="7.7400"><name>Turn Left at Fork</name></rtept>
  <rtept lat="46.0200" lon="7.7450"><name>Summit Rest</name></rtept>
</rte>
```

---

## 3. Tracks (`<trk>`)
A **Track** represents an exact recorded breadcrumb log of movement. A track contains one or more **Track Segments** (`<trkseg>`), which contain individual **Trackpoints** (`<trkpt>`).

```xml
<trk>
  <name>Morning Trail Run</name>
  <trkseg>
    <trkpt lat="46.0101" lon="7.7401">
      <ele>1620.5</ele>
      <time>2026-09-15T07:00:00Z</time>
    </trkpt>
    <trkpt lat="46.0105" lon="7.7408">
      <ele>1623.1</ele>
      <time>2026-09-15T07:00:05Z</time>
    </trkpt>
  </trkseg>
</trk>
```
