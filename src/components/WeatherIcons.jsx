import React from "react";

/**
 * Crisp inline SVG weather icon tailored to OpenWeatherMap condition names and day/night.
 */
export function WeatherConditionIcon({
  condition = "Clear",
  isNight = false,
  size = 64,
  className = "",
}) {
  const key = condition.toLowerCase();

  if (key === "clear") {
    if (isNight) {
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className={`weather-svg ${className}`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="moonGrad" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF3C7" />
              <stop offset="1" stopColor="#FCD34D" />
            </linearGradient>
          </defs>
          <path
            d="M42.8 39.2A16.5 16.5 0 0 1 24.8 21.2a16.6 16.6 0 0 1 .9-5.4A17 17 0 1 0 48.2 38.3a16.6 16.6 0 0 1-5.4.9Z"
            fill="url(#moonGrad)"
          />
          <circle cx="44" cy="18" r="2.2" fill="#FEF08A" opacity="0.9" />
          <circle cx="50" cy="26" r="1.4" fill="#FEF08A" opacity="0.7" />
        </svg>
      );
    }
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`weather-svg weather-svg-sun ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sunGrad" cx="50%" cy="40%" r="55%">
            <stop stopColor="#FEF08A" />
            <stop offset="1" stopColor="#F59E0B" />
          </radialGradient>
        </defs>
        <g stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round">
          <line x1="32" y1="7" x2="32" y2="13" />
          <line x1="32" y1="51" x2="32" y2="57" />
          <line x1="7" y1="32" x2="13" y2="32" />
          <line x1="51" y1="32" x2="57" y2="32" />
          <line x1="14.3" y1="14.3" x2="18.6" y2="18.6" />
          <line x1="45.4" y1="45.4" x2="49.7" y2="49.7" />
          <line x1="49.7" y1="14.3" x2="45.4" y2="18.6" />
          <line x1="18.6" y1="45.4" x2="14.3" y2="49.7" />
        </g>
        <circle cx="32" cy="32" r="13.5" fill="url(#sunGrad)" />
      </svg>
    );
  }

  if (key === "clouds") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`weather-svg weather-svg-float ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cloudGrad" x1="12" y1="22" x2="52" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <path
          d="M21 46h25a10 10 0 0 0 1.4-19.9A13.5 13.5 0 0 0 21.8 22a11 11 0 0 0-.8 24Z"
          fill="url(#cloudGrad)"
        />
      </svg>
    );
  }

  if (key === "rain" || key === "drizzle") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`weather-svg weather-svg-float ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rainCloudGrad" x1="12" y1="16" x2="52" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M20 39h26a9.5 9.5 0 0 0 1.3-18.9A13 13 0 0 0 22.5 16 10.5 10.5 0 0 0 20 39Z"
          fill="url(#rainCloudGrad)"
        />
        <g stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round">
          <line x1="22" y1="45" x2="19" y2="53" />
          <line x1="33" y1="45" x2="30" y2="55" />
          <line x1="44" y1="45" x2="41" y2="52" />
        </g>
      </svg>
    );
  }

  if (key === "thunderstorm" || key === "squall" || key === "tornado") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`weather-svg weather-svg-float ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="stormCloudGrad" x1="12" y1="14" x2="52" y2="39" gradientUnits="userSpaceOnUse">
            <stop stopColor="#CBD5E1" />
            <stop offset="1" stopColor="#475569" />
          </linearGradient>
        </defs>
        <path
          d="M20 38h26a9.5 9.5 0 0 0 1.3-18.9A13 13 0 0 0 22.5 15 10.5 10.5 0 0 0 20 38Z"
          fill="url(#stormCloudGrad)"
        />
        <polygon points="34,36 25,49 32,49 29,59 41,44 33,44" fill="#FACC15" />
      </svg>
    );
  }

  if (key === "snow") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`weather-svg weather-svg-float ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="snowCloudGrad" x1="12" y1="16" x2="52" y2="39" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M20 39h26a9.5 9.5 0 0 0 1.3-18.9A13 13 0 0 0 22.5 16 10.5 10.5 0 0 0 20 39Z"
          fill="url(#snowCloudGrad)"
        />
        <g fill="#E0F2FE">
          <circle cx="22" cy="48" r="2.8" />
          <circle cx="32" cy="53" r="2.8" />
          <circle cx="42" cy="48" r="2.8" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`weather-svg ${className}`}
      aria-hidden="true"
    >
      <g stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round">
        <line x1="12" y1="22" x2="48" y2="22" />
        <line x1="16" y1="32" x2="52" y2="32" opacity="0.85" />
        <line x1="12" y1="42" x2="44" y2="42" opacity="0.7" />
      </g>
    </svg>
  );
}

/* Minimal UI Icons */
export function IconSearch({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  );
}

export function IconLocate({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="8" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
    </svg>
  );
}

export function IconSun({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
      <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
      <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
    </svg>
  );
}

export function IconMoon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  );
}

export function IconStar({ size = 17, filled = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function IconShare({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

export function IconSparkles({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
      <path d="M19 3v4" />
      <path d="M21 5h-4" />
    </svg>
  );
}

export function IconThermometer({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0Z" />
    </svg>
  );
}

export function IconDroplet({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0Z" />
    </svg>
  );
}

export function IconWind({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2" />
      <path d="M12.59 19.41A2 2 0 1 0 14 16H2" />
      <path d="M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2" />
    </svg>
  );
}

export function IconGauge({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 14l4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}

export function IconEye({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function IconCloud({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.5 19H7a5 5 0 0 1-.5-9.98A7 7 0 0 1 20 11a4 4 0 0 1-2.5 8Z" />
    </svg>
  );
}

export function IconLeaf({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export function IconMap({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" />
      <line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  );
}

export function IconRefresh({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <polyline points="21 3 21 9 15 9" />
    </svg>
  );
}

export function IconChevronDown({ size = 16, open = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 0.2s ease",
      }}
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function ForecastSparkline({ items = [] }) {
  if (!items || items.length < 2) return null;

  const width = 260;
  const height = 64;
  const padX = 16;
  const padY = 14;
  const temps = items.map((item) => item.main.temp);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const range = Math.max(1, maxTemp - minTemp);

  const points = temps.map((temp, i) => {
    const x = padX + (i / (temps.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (temp - minTemp) / range) * (height - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - 2} L ${points[0].x.toFixed(1)} ${height - 2} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="sparkline-svg"
      role="img"
      aria-label="Upcoming temperature trend chart"
    >
      <defs>
        <linearGradient id="sparkArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sparkArea)" />
      <path
        d={linePath}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="3.5" className="sparkline-dot" />
      ))}
    </svg>
  );
}

export function DaylightArc({ progress = 0.5, isDaylight = true }) {
  const cx = 110;
  const cy = 96;
  const r = 74;
  const clamped = Math.min(1, Math.max(0, progress));
  const angle = Math.PI * (1 - clamped);
  const sunX = cx + r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);
  const semiCircumference = Math.PI * r;
  const elapsedLength = semiCircumference * clamped;

  return (
    <svg viewBox="0 0 220 112" className="daylight-arc-svg" aria-hidden="true">
      <line x1="20" y1={cy} x2="200" y2={cy} stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="3"
        strokeDasharray="5 6"
      />
      {/* Progress arc */}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke={isDaylight ? "rgba(245, 228, 186, 0.9)" : "rgba(203, 213, 225, 0.75)"}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${elapsedLength.toFixed(1)} ${semiCircumference.toFixed(1)}`}
      />
      {/* Sun marker */}
      {isDaylight && (
        <g>
          <circle cx={sunX} cy={sunY} r="11" fill="rgba(245, 228, 186, 0.22)" />
          <circle cx={sunX} cy={sunY} r="5.5" fill="#f8fafc" stroke="rgba(245, 228, 186, 0.9)" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
