---
order: 102
title: GPX Schema Design & Namespaces
description: Topografix GPX 1.1 XML Schema Definition (XSD), namespaces, and extension tags.
icon: layers
tags: gpx, xml, schema, xsd, namespaces
category: XML & Architecture
---

# GPX Schema Design & Namespaces

The **GPX format** was created in 2002 by Dan Foster at **Topografix** as an open XML schema. The definitive specification today is **GPX 1.1** (released in 2004).

---

## The XML Root & Namespace Declaration

A standard GPX 1.1 document begins with XML namespace declarations:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<gpx
  version="1.1"
  creator="GpxRoute App"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>Alpine Trail Run</name>
    <time>2026-09-15T08:30:00Z</time>
  </metadata>
</gpx>
```

---

## Why XML Schema Definition (XSD) Matters

The official `gpx.xsd` schema defines:
- **WGS84 Coordinates**: `lat` and `lon` MUST be decimal degrees between `-90.0` and `90.0` (lat) and `-180.0` and `180.0` (lon).
- **ISO 8601 Timestamps**: `time` MUST follow UTC format (e.g. `2026-09-15T08:30:00Z`).
- **Elevation**: `<ele>` MUST be in meters above sea level.

---

## Extension Mechanism (`<extensions>`)

To allow third-party hardware manufacturers (like Garmin or Wahoo) to include extra sensor data without breaking standard GPX parsers, the schema includes an open `<extensions>` element. Any unknown tags inside `<extensions>` are safely ignored by basic parsers, preserving full backward compatibility.
