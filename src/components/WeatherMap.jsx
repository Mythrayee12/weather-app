import React, { useState } from "react";
import { IconMap } from "./WeatherIcons";

const MAP_LAYERS = [
  { id: "rain", label: "Rain" },
  { id: "wind", label: "Wind" },
  { id: "temp", label: "Temp" },
  { id: "clouds", label: "Clouds" },
];

/**
 * Interactive weather radar & layer map powered by Windy's public embed.
 * Lazy-expanded on demand so initial page loads stay fast.
 */
export default function WeatherMap({ lat, lon, cityName = "" }) {
  const [expanded, setExpanded] = useState(false);
  const [layer, setLayer] = useState("rain");

  if (typeof lat !== "number" || typeof lon !== "number") return null;

  const embedUrl = `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=default&metricTemp=default&metricWind=default&zoom=7&overlay=${layer}&product=ecmwf&level=surface&lat=${lat.toFixed(
    3
  )}&lon=${lon.toFixed(3)}&detailLat=${lat.toFixed(3)}&detailLon=${lon.toFixed(3)}&marker=true`;

  return (
    <section className="glass-card map-card" aria-label="Interactive weather radar map">
      <div className="map-header">
        <div className="map-title-group">
          <IconMap size={17} />
          <h3 className="section-title">Live Weather Radar</h3>
          {cityName && <span className="map-city-tag">{cityName}</span>}
        </div>

        <div className="map-actions">
          {expanded && (
            <div className="layer-tabs" role="tablist" aria-label="Map weather layer">
              {MAP_LAYERS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={layer === tab.id}
                  className={`layer-tab ${layer === tab.id ? "is-active" : ""}`}
                  onClick={() => setLayer(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className="refresh-chip-btn"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Hide Map" : "Open Radar"}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="map-frame-wrap">
          <iframe
            key={`${lat.toFixed(2)}-${lon.toFixed(2)}-${layer}`}
            title={`Weather radar map for ${cityName}`}
            src={embedUrl}
            className="map-iframe"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </section>
  );
}
