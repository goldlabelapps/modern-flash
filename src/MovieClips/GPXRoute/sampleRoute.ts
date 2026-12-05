import type { GpxRouteData } from './types';

/**
 * Built-in sample route (Honister Pass, Lake District, UK) used when no
 * explicit `points` or `route` prop is supplied to `<GPXRoute />`.
 */
export const SAMPLE_GPX_ROUTE: GpxRouteData = {
  id: 'honister-pass-sample',
  title: 'Honister Pass Loop',
  routeType: 'motorbike',
  countryCode: 'gb',
  startPointName: 'Seatoller',
  endPointName: 'Buttermere',
  distanceKm: 6.4,
  points: [
    { lat: 54.5156, lon: -3.1725, ele: 122, time: '2026-06-14T09:00:00.000Z' },
    { lat: 54.5149, lon: -3.1768, ele: 148, time: '2026-06-14T09:01:30.000Z' },
    { lat: 54.5138, lon: -3.1816, ele: 185, time: '2026-06-14T09:03:00.000Z' },
    { lat: 54.5125, lon: -3.1869, ele: 228, time: '2026-06-14T09:04:30.000Z' },
    { lat: 54.5112, lon: -3.1924, ele: 274, time: '2026-06-14T09:06:00.000Z' },
    { lat: 54.5101, lon: -3.1981, ele: 318, time: '2026-06-14T09:07:30.000Z' },
    { lat: 54.5094, lon: -3.2039, ele: 356, time: '2026-06-14T09:09:00.000Z' },
    { lat: 54.5102, lon: -3.2096, ele: 342, time: '2026-06-14T09:10:30.000Z' },
    { lat: 54.5119, lon: -3.2153, ele: 304, time: '2026-06-14T09:12:00.000Z' },
    { lat: 54.5142, lon: -3.2208, ele: 261, time: '2026-06-14T09:13:30.000Z' },
    { lat: 54.5171, lon: -3.2261, ele: 219, time: '2026-06-14T09:15:00.000Z' },
    { lat: 54.5205, lon: -3.2312, ele: 182, time: '2026-06-14T09:16:30.000Z' },
    { lat: 54.5241, lon: -3.2360, ele: 149, time: '2026-06-14T09:18:00.000Z' },
    { lat: 54.5279, lon: -3.2405, ele: 124, time: '2026-06-14T09:19:30.000Z' },
    { lat: 54.5318, lon: -3.2452, ele: 108, time: '2026-06-14T09:21:00.000Z' },
    { lat: 54.5357, lon: -3.2504, ele: 102, time: '2026-06-14T09:22:30.000Z' },
    { lat: 54.5396, lon: -3.2562, ele: 98, time: '2026-06-14T09:24:00.000Z' },
    { lat: 54.5432, lon: -3.2624, ele: 95, time: '2026-06-14T09:25:30.000Z' },
    { lat: 54.5465, lon: -3.2691, ele: 94, time: '2026-06-14T09:27:00.000Z' },
  ],
};
