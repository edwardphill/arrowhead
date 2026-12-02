"use client";

import { useEffect, useState } from "react";
import type * as maplibregl from "maplibre-gl";
import { TERRAIN_SOURCE } from "@/lib/terrain";

const SOURCE_ID = "lidar";
const LAYER_ID = "lidar-hillshade";
const STORAGE_KEY = "arrowhead.terrain";

type Settings = { on: boolean; opacity: number };
const DEFAULTS: Settings = { on: false, opacity: 0.55 };

function loadSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && typeof saved.on === "boolean" && typeof saved.opacity === "number") return saved;
  } catch {
    // Unreadable storage: use the defaults.
  }
  return DEFAULTS;
}

/** The basemap's first label layer, so the hillshade sits over the land but under place names. */
function firstSymbolLayer(map: maplibregl.Map): string | undefined {
  return map.getStyle().layers.find((l) => l.type === "symbol")?.id;
}

/** Adds the LiDAR hillshade source and layer to the map, hidden, if they aren't there yet. */
function ensureLayer(map: maplibregl.Map) {
  if (map.getLayer(LAYER_ID)) return;
  if (!map.getSource(SOURCE_ID)) {
    map.addSource(SOURCE_ID, {
      type: "raster",
      tiles: [TERRAIN_SOURCE.tiles],
      tileSize: 256,
      maxzoom: TERRAIN_SOURCE.maxzoom,
      attribution: TERRAIN_SOURCE.attribution,
    });
  }
  map.addLayer(
    { id: LAYER_ID, type: "raster", source: SOURCE_ID, layout: { visibility: "none" }, paint: { "raster-opacity": DEFAULTS.opacity, "raster-fade-duration": 150 } },
    firstSymbolLayer(map),
  );
}

/** Map overlay that toggles the LiDAR hillshade and sets how strongly it shows. Remembers the choice in the browser. */
export default function TerrainControl({ map }: { map: maplibregl.Map | null }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!map || !loaded) return;
    // The layer is only added once it's first turned on, so nobody downloads tiles they didn't ask for.
    if (!settings.on && !map.getLayer(LAYER_ID)) return;
    ensureLayer(map);
    map.setLayoutProperty(LAYER_ID, "visibility", settings.on ? "visible" : "none");
    map.setPaintProperty(LAYER_ID, "raster-opacity", settings.opacity);
  }, [map, settings, loaded]);

  function update(next: Partial<Settings>) {
    setSettings((s) => {
      const merged = { ...s, ...next };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Private mode or full storage: the choice just won't be remembered.
      }
      return merged;
    });
  }

  return (
    <div className="card absolute bottom-3 left-3 flex flex-col gap-1 !px-3 !py-2 text-sm">
      <label htmlFor="lidar-toggle" className="flex cursor-pointer items-center gap-2 font-semibold">
        <input id="lidar-toggle" type="checkbox" checked={settings.on} onChange={(e) => update({ on: e.target.checked })} />
        LiDAR hillshade
      </label>
      {settings.on && (
        <label htmlFor="lidar-opacity" className="flex items-center gap-2 text-xs text-muted">
          Strength
          <input
            id="lidar-opacity"
            type="range"
            min={0.15}
            max={1}
            step={0.05}
            value={settings.opacity}
            onChange={(e) => update({ opacity: Number(e.target.value) })}
            className="w-24 accent-[var(--accent)]"
          />
        </label>
      )}
      {settings.on && !TERRAIN_SOURCE.custom && <span className="text-xs text-muted">USGS 3DEP elevation</span>}
    </div>
  );
}
