---
order: 140
title: Action Cameras & Drone Telemetry
description: Extracting GPX streams from GoPro GPMF metadata, Insta360 videos, and DJI flight logs.
icon: video
tags: gopro, gpmf, insta360, drones, dji, telemetry, action-cam
category: Data Collection
---

# Action Cameras & Drone Telemetry

Video hardware often embedded GPS receivers to overlay speedometers, elevation gauges, and 3D maps directly onto video footage.

---

## Action Camera Telemetry

### 1. GoPro GPMF Stream
GoPro cameras (HERO5 through HERO11 Black) write telemetry into the MP4 file using the **GPMF (GoPro Metadata Format)** stream. This includes:
- 18Hz GPS fixes (latitude, longitude, altitude, speed).
- Accelerometer and gyroscope 3-axis readings.
- ISO, shutter speed, and camera temperature.

Tools like `gopro-telemetry` extract the embedded GPMF stream into standard GPX files synced frame-by-frame with the video.

### 2. Insta360 360° Cameras
Insta360 cameras record GPS data via paired smartphone GPS or the dedicated **Insta360 GPS Action Remote**, storing position coordinates in sidecar metadata files for export to GPX or MP4 overlays.

---

## Drone Flight Logs (DJI)

DJI drones (Mavic, Air, Phantom, Enterprise) log flight trajectories at 10Hz to internal memory (`.DAT` or `.TXT` logs). Extracted logs reveal:
- Drone 3D position (latitude, longitude, altitude above launch point).
- Controller position.
- Pitch, roll, yaw angles, and battery voltage.

Converting DJI flight logs to GPX allows pilots to visualize flight paths in Google Earth or GIS software.
