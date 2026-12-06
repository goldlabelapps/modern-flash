---
order: 137
title: Route Planning Apps & Cue Sheets
description: Komoot, RideWithGPS, AllTrails, and Outdooractive route planning, surfaces, and turn instructions.
icon: map
tags: komoot, ridewithgps, alltrails, route-planning, cue-sheets
category: Data Collection
---

# Route Planning Apps & Cue Sheets

Unlike recorded activity tracklogs (which capture where a user *actually went*), route planning applications build planned GPX files representing *where a user intends to go*.

---

## Key Platforms

### 1. Komoot
Focuses on surface types (tarmac, gravel, singletrack) and sport-specific routing (road cycling, gravel, hiking, mountain biking). Exports GPX files with rich surface tags and turn notifications.

### 2. RideWithGPS
Widely used by rando cycling events and club rides. Provides detailed **Cue Sheets** (e.g. *"Turn right on Alpine Pass Rd in 200m"*) embedded into GPX route extensions or course points.

### 3. AllTrails & Outdooractive
Focuses on verified trail guides, topographic maps, offline vector downloads, and community condition reports.

---

## Planned Routes vs Recorded Tracks

| Property | Planned Route (`<rte>` or planned `<trk>`) | Recorded Track (`<trk>`) |
| :--- | :--- | :--- |
| **Source** | Snap-to-road vector algorithm | GPS satellite receiver hardware |
| **Timestamps** | Synthetic or absent | Real UTC timestamps (`<time>`) |
| **Point Spacing** | Sparse (nodes at intersections) | Dense (1Hz or distance-threshold) |
| **Elevations** | Extracted from DEM mesh lookup | Barometric sensor or raw satellite |
