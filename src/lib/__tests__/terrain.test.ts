import { describe, expect, it } from "vitest";
import { USGS_3DEP_HILLSHADE_URL, terrainSource } from "../terrain";

describe("terrainSource", () => {
  it("defaults to USGS 3DEP hillshade", () => {
    const s = terrainSource({});
    expect(s.custom).toBe(false);
    expect(s.tiles).toBe(USGS_3DEP_HILLSHADE_URL);
    expect(s.tiles).toContain("{bbox-epsg-3857}");
    expect(decodeURIComponent(s.tiles)).toContain('"rasterFunction":"Hillshade Gray"');
    expect(s.maxzoom).toBe(18);
  });

  it("uses a custom tile URL with its attribution and max zoom", () => {
    const s = terrainSource({
      NEXT_PUBLIC_LIDAR_TILES_URL: "https://tiles.example.com/lidar/{z}/{x}/{y}.png",
      NEXT_PUBLIC_LIDAR_ATTRIBUTION: "My LiDAR",
      NEXT_PUBLIC_LIDAR_MAXZOOM: "17",
    });
    expect(s).toEqual({ tiles: "https://tiles.example.com/lidar/{z}/{x}/{y}.png", attribution: "My LiDAR", maxzoom: 17, custom: true });
  });

  it("ignores a URL that isn't a tile template and a bad max zoom", () => {
    const s = terrainSource({ NEXT_PUBLIC_LIDAR_TILES_URL: "https://example.com/hillshade.png", NEXT_PUBLIC_LIDAR_MAXZOOM: "abc" });
    expect(s.custom).toBe(false);
    expect(s.maxzoom).toBe(18);
  });
});
