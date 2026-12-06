---
order: 1
title: Garmin Connect
description: How to export GPX activity data from Garmin Connect web and mobile apps.
icon: watch
tags: garmin, connect, gpx, export, guide
category: Find Data
---

# Exporting GPX from Garmin Connect

Learn how to export recorded activity tracks from Garmin Connect as `.gpx` files for 3D route visualization.

---

## Step-by-Step Instructions

1. Open your browser and navigate to [Garmin Connect](https://connect.garmin.com).
2. Log into your account and select **Activities** > **All Activities** from the left navigation bar.
3. Click on the specific activity you want to export.
4. Click the gear icon (**⚙️**) in the top right corner of the activity view.
5. Select **Export to GPX** from the dropdown menu.
6. Save the `.gpx` file to your computer.

> **Tip:** Remember where you saved your `.gpx` file (such as your **Downloads** folder or **Desktop**) so you can easily find and select it when uploading to GpxRoute°.

---

## Modernizing Garmin Activity Embeds

Garmin Connect provides basic activity embedding via fixed or responsive iframes:

```html
<!-- Garmin Activity Embed (Fixed Width) -->
<iframe src='https://connect.garmin.com/embed/activity/24419154039' width='465' height='548' title='Activity Embed' frameborder="0"></iframe>

<!-- Garmin Activity Embed (Responsive) -->
<iframe src='https://connect.garmin.com/embed/activity/24419154039' width="100%" height="100%" title='Activity Embed' frameborder="0"></iframe>
```

### Upgrading to GpxRoute° Interactive 3D Embeds

Replace the legacy Garmin URL with `gpxroute.pro/embed/<slug>` or `/embed/activity/<slug>` to render our interactive Cesium 3D Globe route component:

```html
<!-- GpxRoute Responsive 3D Activity Embed -->
<iframe src='https://gpxroute.pro/embed/activity/24419154039' width="100%" height="100%" title='GpxRoute 3D Embed' frameborder="0"></iframe>
```

