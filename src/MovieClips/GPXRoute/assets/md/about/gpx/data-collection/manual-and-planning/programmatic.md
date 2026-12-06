---
order: 139
title: Programmatic GPX Generation
description: Generating, parsing, and converting GPX files using Python, JavaScript, and GeoJSON utilities.
icon: terminal
tags: python, javascript, geojson, scripting, gpxpy, npm
category: Data Collection
---

# Programmatic GPX Generation

Developers frequently build automated pipelines to convert spatial datasets (GeoJSON, KML, CSV) into standardized GPX format, or to clean and simplify raw GPS logs.

---

## Ecosystem Libraries

### 1. Python (`gpxpy` & `geopandas`)
Python's `gpxpy` library provides a simple DOM parser for inspecting and generating GPX structures:

```python
import gpxpy
import gpxpy.gpx

gpx = gpxpy.gpx.GPX()
gpx_track = gpxpy.gpx.GPXTrack(name="Generated Route")
gpx.tracks.append(gpx_track)

gpx_segment = gpxpy.gpx.GPXTrackSegment()
gpx_track.segments.append(gpx_segment)

# Add trackpoint
gpx_segment.points.append(
    gpxpy.gpx.GPXTrackPoint(latitude=37.7749, longitude=-122.4194, elevation=45.2)
)

print(gpx.to_xml())
```

### 2. Node.js / TypeScript (`@tmcw/togeojson` & `gpx-builder`)
In TypeScript web apps:
- `@tmcw/togeojson`: Converts GPX XML documents into GeoJSON FeatureCollections for rendering on Mapbox or Leaflet.
- `gpx-builder`: Constructs valid GPX 1.1 XML strings programmatically in Node.js.
