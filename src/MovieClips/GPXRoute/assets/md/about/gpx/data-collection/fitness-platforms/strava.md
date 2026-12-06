---
order: 104
title: Strava Exports & Data Privacy
description: How Strava processes activity recordings, exports GPX files, handles privacy zones, and matches segments.
icon: share-2
tags: strava, export, privacy-zones, segment-matching, api
category: Data Collection
---

# Strava Exports & Data Privacy

**Strava** is the world's largest social network for athletes, processing millions of spatial activities daily uploaded from Garmin, Apple Watch, mobile devices, and direct GPX imports.

---

## Exporting GPX from Strava

Athletes can export their activities as raw GPX files via:
1. **Web Activity Page**: `Export GPX` button under activity settings.
2. **Bulk Archive Download**: Downloading full account history outputs a zip file containing raw `.gpx` or `.gpx.gz` tracks.
3. **Strava v3 API**: `/activities/{id}/streams` endpoint returning latency-optimized coordinate streams (`latlng`, `altitude`, `time`, `watts`, `heartrate`).

---

## Privacy Zone Truncation

To protect athlete home and work addresses, Strava enforces customizable **Privacy Zones** (e.g. 200m–1km radius).

```
[Start Point at Home] ── (Hidden inside Privacy Zone) ──> [First Visible Trackpoint] ──> [Activity Route]
```

When exporting a GPX file:
- **Original Owner Export**: Includes full untruncated track coordinates if logged in as the activity owner.
- **Third-Party / Public Export**: Automatically strips `<trkpt>` elements that fall inside the athlete's configured privacy perimeter.
