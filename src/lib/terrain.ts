/**
 * The elevation (LiDAR) overlay shown under the find layers.
 *
 * By default it is USGS 3DEP hillshade, which is built from airborne LiDAR across most of
 * the US (1 m where LiDAR has been flown, coarser elsewhere). It's keyless and served by
 * the USGS as images rendered on request for each map tile.
 *
 * To use your own LiDAR instead, publish hillshade tiles (XYZ PNGs, e.g. from
 * `gdaldem hillshade` + `gdal2tiles`, or any tile server) and set at build time:
 *   NEXT_PUBLIC_LIDAR_TILES_URL         tile URL template with {z}/{x}/{y} or {bbox-epsg-3857}
 *   NEXT_PUBLIC_LIDAR_ATTRIBUTION       credit line shown on the map (optional)
 *   NEXT_PUBLIC_LIDAR_MAXZOOM           deepest zoom the tiles exist for (optional, default 18)
 */

export const USGS_3DEP_HILLSHADE_URL =
  "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage" +
  "?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png&f=image" +
  "&renderingRule=" +
  encodeURIComponent(JSON.stringify({ rasterFunction: "Hillshade Gray" }));

export const USGS_3DEP_ATTRIBUTION =
  '<a href="https://www.usgs.gov/3d-elevation-program" target="_blank" rel="noopener">USGS 3DEP</a> LiDAR elevation';

export type TerrainSource = {
  tiles: string;
  attribution: string;
  maxzoom: number;
  /** True when a custom tile URL replaced the USGS default. */
  custom: boolean;
};

type TerrainEnv = {
  NEXT_PUBLIC_LIDAR_TILES_URL?: string;
  NEXT_PUBLIC_LIDAR_ATTRIBUTION?: string;
  NEXT_PUBLIC_LIDAR_MAXZOOM?: string;
};

/** Picks the overlay's tile source from build-time settings, falling back to USGS 3DEP. */
export function terrainSource(env: TerrainEnv): TerrainSource {
  const url = env.NEXT_PUBLIC_LIDAR_TILES_URL?.trim();
  const custom = Boolean(url && /\{z\}|\{bbox-epsg-3857\}|\{quadkey\}/.test(url));
  const maxzoom = Number(env.NEXT_PUBLIC_LIDAR_MAXZOOM);
  return {
    tiles: custom ? url! : USGS_3DEP_HILLSHADE_URL,
    attribution: custom ? env.NEXT_PUBLIC_LIDAR_ATTRIBUTION?.trim() || "LiDAR hillshade" : USGS_3DEP_ATTRIBUTION,
    maxzoom: Number.isInteger(maxzoom) && maxzoom > 0 && maxzoom <= 24 ? maxzoom : 18,
    custom,
  };
}

// Next.js inlines NEXT_PUBLIC_* only when written out in full like this.
export const TERRAIN_SOURCE = terrainSource({
  NEXT_PUBLIC_LIDAR_TILES_URL: process.env.NEXT_PUBLIC_LIDAR_TILES_URL,
  NEXT_PUBLIC_LIDAR_ATTRIBUTION: process.env.NEXT_PUBLIC_LIDAR_ATTRIBUTION,
  NEXT_PUBLIC_LIDAR_MAXZOOM: process.env.NEXT_PUBLIC_LIDAR_MAXZOOM,
});
