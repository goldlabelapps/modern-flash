---
order: 138
title: Web Route Planners & Snap-to-Road
description: GPX Studio, Brouter, CalTopo, and OpenStreetMap routing engines for manual track editing.
icon: edit-3
tags: gpx-studio, brouter, caltopo, openstreetmap, snap-to-road
category: Data Collection
---

# Web Route Planners & Snap-to-Road

Web-based GPX editors allow users to inspect, split, reverse, merge, and manually draw routes directly in the browser.

---

## Modern Web GPX Editors

### 1. GPX Studio
An open-source web application for editing GPX files using Mapbox GL JS and OpenStreetMap vector tiles. Features include elevation graph scrubbing, time injection, segment merging, and side-by-side file comparison.

### 2. Brouter (Bike Routing Engine)
An ultra-fast offline and web routing engine written in Java/TypeScript. Brouter calculates optimal bike routes taking elevation penalties, surface quality, and traffic into account.

### 3. CalTopo
The gold standard for Search and Rescue (SAR) teams, backcountry skiing, and wilderness navigation, supporting custom layer blends, slope angle shading, and high-resolution topo maps.

---

## How Snap-to-Road Works

When a user clicks two distant points on a map:
1. **Dijkstra / A* Graph Search**: The routing engine queries an OpenStreetMap (OSM) highway network graph.
2. **Path Reconstruction**: Finds the shortest/fastest edge path between nodes.
3. **GPX Output**: Generates an ordered sequence of `<trkpt>` coordinates that follow the exact curve of roads or trails.
