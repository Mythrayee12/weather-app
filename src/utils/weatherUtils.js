// Pure weather formatting, theming, analytics, and storage helper utilities

const STORAGE_KEY_HISTORY = "weather_app_recent_cities";
const STORAGE_KEY_FAVORITES = "weather_app_favorite_cities";
const STORAGE_KEY_THEME = "weather_app_theme";
const STORAGE_KEY_UNIT = "weather_app_unit";
const STORAGE_KEY_EFFECTS = "weather_app_effects_enabled";

// Subtle editorial mood notes per OpenWeatherMap condition (no emojis)
export const weatherCatMoods = {
  Clear: { note: "Sunny purr weather" },
  Clouds: { note: "Cozy cloud watching" },
  Rain: { note: "Window-watching rain" },
  Drizzle: { note: "Light misty whiskers" },
  Thunderstorm: { note: "Hiding under the blanket" },
  Snow: { note: "Cold paws alert" },
  Mist: { note: "Mysterious mist vibes" },
  Smoke: { note: "Stay indoors today" },
  Haze: { note: "Soft hazy afternoon" },
  Dust: { note: "Grumpy dusty wind" },
  Fog: { note: "Stealth mode engaged" },
  Sand: { note: "Breezy sand outside" },
  Ash: { note: "Best to stay inside" },
  Squall: { note: "Hold onto your hat" },
  Tornado: { note: "Seek shelter immediately" },
};

export function getWeatherThemeKey(conditionMain = "") {
  const key = conditionMain.toLowerCase();
  if (key === "clear") return "clear";
  if (key === "clouds") return "clouds";
  if (key === "rain" || key === "drizzle") return "rain";
  if (key === "thunderstorm" || key === "squall" || key === "tornado") return "storm";
  if (key === "snow") return "snow";
  if (["mist", "fog", "haze", "smoke", "dust", "sand", "ash"].includes(key)) {
    return "mist";
  }
  return "default";
}

export function getWeatherBackgroundImage(weatherKey = "default", isNight = false) {
  const base = process.env.PUBLIC_URL || "";
  if (weatherKey === "clear" && isNight) return `${base}/images/clear-night.jpg`;
  if (weatherKey === "clear") return `${base}/images/clear-day.jpg`;
  if (weatherKey === "clouds") return `${base}/images/clouds.jpg`;
  if (weatherKey === "rain") return `${base}/images/rain.jpg`;
  if (weatherKey === "storm") return `${base}/images/storm.jpg`;
  if (weatherKey === "snow") return `${base}/images/snow.jpg`;
  if (weatherKey === "mist") return `${base}/images/mist.jpg`;
  return isNight ? `${base}/images/clear-night.jpg` : `${base}/images/clear-day.jpg`;
}

export function getTempUnitSymbol(unit) {
  return unit === "imperial" ? "°F" : "°C";
}

export function getWindUnitLabel(unit) {
  return unit === "imperial" ? "mph" : "m/s";
}

export function getVisibilityDisplay(visibilityMeters, unit) {
  if (typeof visibilityMeters !== "number") return "—";
  if (unit === "imperial") {
    return `${(visibilityMeters / 1609.34).toFixed(1)} mi`;
  }
  return `${(visibilityMeters / 1000).toFixed(1)} km`;
}

export function getWindDirection(deg) {
  if (typeof deg !== "number") return "";
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return directions[index];
}

export function formatCityTime(unixSeconds, timezoneOffsetSeconds = 0, options = {}) {
  const shiftedMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const date = new Date(shiftedMs);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    ...options,
  });
}

export function formatCityDate(unixSeconds, timezoneOffsetSeconds = 0) {
  const shiftedMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const date = new Date(shiftedMs);
  return date.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatForecastTime(unixSeconds, timezoneOffsetSeconds = 0) {
  const shiftedMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const date = new Date(shiftedMs);
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export function getCityDayKey(unixSeconds, timezoneOffsetSeconds = 0) {
  const shiftedMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  return new Date(shiftedMs).toISOString().slice(0, 10);
}

export function getDaylightStats(sunriseUnix, sunsetUnix, nowUnix) {
  if (!sunriseUnix || !sunsetUnix || sunsetUnix <= sunriseUnix) {
    return { progress: 0.5, durationLabel: "—", isDaylight: true };
  }
  const totalSeconds = sunsetUnix - sunriseUnix;
  const elapsedSeconds = nowUnix - sunriseUnix;
  const progress = Math.min(1, Math.max(0, elapsedSeconds / totalSeconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);
  return {
    progress,
    durationLabel: `${hours}h ${minutes}m`,
    isDaylight: nowUnix >= sunriseUnix && nowUnix <= sunsetUnix,
  };
}

export function capitalizeWords(text = "") {
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Groups OpenWeatherMap 3-hour forecast entries into up to 5 daily summaries
 * with min/max temps, max rain chance, dominant condition, and hourly items.
 */
export function buildDailyForecast(list = [], timezoneOffsetSeconds = 0) {
  if (!Array.isArray(list) || list.length === 0) return [];

  const groups = new Map();
  const todayKey = getCityDayKey(Math.floor(Date.now() / 1000), timezoneOffsetSeconds);

  list.forEach((entry) => {
    const dayKey = getCityDayKey(entry.dt, timezoneOffsetSeconds);
    if (!groups.has(dayKey)) {
      groups.set(dayKey, []);
    }
    groups.get(dayKey).push(entry);
  });

  const days = [];
  for (const [dayKey, entries] of groups.entries()) {
    const minTemp = Math.min(...entries.map((e) => e.main.temp_min ?? e.main.temp));
    const maxTemp = Math.max(...entries.map((e) => e.main.temp_max ?? e.main.temp));
    const maxPop = Math.max(...entries.map((e) => e.pop || 0));

    // Pick midday / daytime entry as representative condition when available
    const middayEntry =
      entries.find((e) => e.sys?.pod === "d" && (e.dt_txt || "").includes("12:00")) ||
      entries.find((e) => e.sys?.pod === "d") ||
      entries[Math.floor(entries.length / 2)];

    const dateObj = new Date(`${dayKey}T12:00:00Z`);
    const dayLabel =
      dayKey === todayKey
        ? "Today"
        : dateObj.toLocaleDateString([], { weekday: "short", timeZone: "UTC" });
    const fullDateLabel = dateObj.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

    days.push({
      dayKey,
      dayLabel,
      fullDateLabel,
      minTemp,
      maxTemp,
      rainChance: Math.round(maxPop * 100),
      condition: middayEntry?.weather?.[0]?.main || "Clear",
      description: capitalizeWords(middayEntry?.weather?.[0]?.description || ""),
      isNight: middayEntry?.sys?.pod === "n",
      entries,
    });
  }

  return days.slice(0, 5);
}

/**
 * Maps OpenWeatherMap Air Quality Index (1-5) to muted atmospheric labels & advice.
 */
export function getAqiMeta(aqi) {
  switch (aqi) {
    case 1:
      return {
        label: "Good",
        level: "good",
        color: "#86efac",
        tip: "Clean air — ideal for outdoor workouts and open windows.",
      };
    case 2:
      return {
        label: "Fair",
        level: "fair",
        color: "#cbd5e1",
        tip: "Air quality is acceptable for most people today.",
      };
    case 3:
      return {
        label: "Moderate",
        level: "moderate",
        color: "#e2c896",
        tip: "Sensitive groups should consider limiting prolonged outdoor exertion.",
      };
    case 4:
      return {
        label: "Poor",
        level: "poor",
        color: "#d9a98d",
        tip: "Reduce intense outdoor exercise; keep windows closed if dusty.",
      };
    case 5:
      return {
        label: "Very Poor",
        level: "very-poor",
        color: "#d69e9e",
        tip: "Avoid prolonged outdoor activity and wear a mask outside.",
      };
    default:
      return {
        label: "Unavailable",
        level: "unknown",
        color: "#94a3b8",
        tip: "Air quality data is currently unavailable for this location.",
      };
  }
}

/**
 * Maps UV Index numeric value to muted atmospheric risk label & sun safety tip.
 */
export function getUvMeta(uv) {
  if (typeof uv !== "number" || Number.isNaN(uv)) {
    return { label: "—", color: "#94a3b8", tip: "UV reading unavailable." };
  }
  if (uv < 3) {
    return { label: "Low", color: "#cbd5e1", tip: "Minimal sun protection needed." };
  }
  if (uv < 6) {
    return { label: "Moderate", color: "#e2c896", tip: "Sunglasses and SPF 30+ recommended midday." };
  }
  if (uv < 8) {
    return { label: "High", color: "#d9a98d", tip: "Seek shade between 11 AM and 3 PM." };
  }
  if (uv < 11) {
    return { label: "Very High", color: "#d69e9e", tip: "Use SPF 50+, hat, and limit direct sun." };
  }
  return { label: "Extreme", color: "#c4b5fd", tip: "Stay indoors or fully shaded during peak hours." };
}

/**
 * Generates contextual outfit, weather-prep, and activity recommendations.
 */
export function getLifestyleAdvice({ weather, unit, rainChance = 0, aqi = null, uvIndex = null }) {
  if (!weather) return [];
  const tempC =
    unit === "imperial"
      ? ((weather.main.feels_like - 32) * 5) / 9
      : weather.main.feels_like;
  const windMs =
    unit === "imperial" ? weather.wind.speed * 0.44704 : weather.wind.speed;
  const humidity = weather.main.humidity;
  const condition = (weather.weather?.[0]?.main || "").toLowerCase();

  const tips = [];

  // 1. Outfit advice
  if (tempC >= 30) {
    tips.push({
      category: "Clothing",
      title: "Light & Breathable",
      text: "Loose cotton or linen clothes plus plenty of water will help beat the heat.",
    });
  } else if (tempC >= 22) {
    tips.push({
      category: "Clothing",
      title: "Comfortable Layers",
      text: "T-shirt weather — bring a light layer if you'll be out past sunset.",
    });
  } else if (tempC >= 14) {
    tips.push({
      category: "Clothing",
      title: "Light Jacket",
      text: "Crisp air outside. A hoodie, denim jacket, or overshirt feels just right.",
    });
  } else if (tempC >= 5) {
    tips.push({
      category: "Clothing",
      title: "Warm Outerwear",
      text: "Layer up with a sweater or warm coat before heading out.",
    });
  } else {
    tips.push({
      category: "Clothing",
      title: "Bundle Up",
      text: "Chilly temperatures — wear an insulated coat, scarf, and gloves.",
    });
  }

  // 2. Rain / Wind / Humidity prep
  if (condition.includes("thunder")) {
    tips.push({
      category: "Weather",
      title: "Storm Precaution",
      text: "Plan indoor activities for now and avoid open areas until lightning clears.",
    });
  } else if (condition.includes("rain") || condition.includes("drizzle") || rainChance >= 45) {
    tips.push({
      category: "Weather",
      title: "Carry an Umbrella",
      text: `Up to ${Math.max(rainChance, condition.includes("rain") ? 70 : 0)}% chance of rain ahead — waterproof shoes help too.`,
    });
  } else if (windMs >= 9) {
    tips.push({
      category: "Weather",
      title: "Breezy Conditions",
      text: "Gusty winds outside — secure loose accessories or opt for a windbreaker.",
    });
  } else if (typeof aqi === "number" && aqi >= 4) {
    tips.push({
      category: "Activity",
      title: "Prefer Indoors",
      text: "Air quality is poor outside — keep strenuous walks or runs brief or indoors.",
    });
  } else if (humidity >= 80 && tempC >= 24) {
    tips.push({
      category: "Comfort",
      title: "High Humidity",
      text: "Feels muggy outside. Pace outdoor workouts and stay hydrated.",
    });
  } else {
    tips.push({
      category: "Activity",
      title: "Nice Outdoors",
      text: "Balanced conditions for a walk, run, or coffee outside.",
    });
  }

  // 3. Sun / Air health tip
  if (typeof aqi === "number" && aqi >= 4) {
    tips.push({
      category: "Air",
      title: "Mind the Air Quality",
      text: `AQI is ${getAqiMeta(aqi).label} — shorten intense outdoor exercise today.`,
    });
  } else if (typeof uvIndex === "number" && uvIndex >= 6) {
    tips.push({
      category: "Sun",
      title: `High UV (${uvIndex.toFixed(1)})`,
      text: "Apply SPF 30+ sunscreen and wear sunglasses if stepping into direct sun.",
    });
  } else if (condition.includes("snow")) {
    tips.push({
      category: "Safety",
      title: "Watch Your Step",
      text: "Slippery surfaces are likely — wear boots with good traction.",
    });
  } else {
    tips.push({
      category: "Outlook",
      title: "Easy Day Ahead",
      text: "No major UV or air-quality warnings detected right now.",
    });
  }

  return tips;
}

/**
 * Formats a concise, shareable weather snapshot text.
 */
export function buildShareSummary({ weather, unit, rainChance = 0, aqi = null, uvIndex = null }) {
  if (!weather) return "";
  const unitSym = getTempUnitSymbol(unit);
  const windUnit = getWindUnitLabel(unit);
  const desc = capitalizeWords(weather.weather?.[0]?.description || "");
  const parts = [
    `Weather in ${weather.name}${weather.sys?.country ? `, ${weather.sys.country}` : ""}`,
    `${Math.round(weather.main.temp)}${unitSym} (${desc}) · Feels like ${Math.round(weather.main.feels_like)}${unitSym}`,
    `Humidity: ${weather.main.humidity}% · Wind: ${weather.wind.speed.toFixed(1)} ${windUnit}`,
  ];
  if (rainChance > 0) parts.push(`Rain chance (next 15h): ${rainChance}%`);
  if (typeof aqi === "number") parts.push(`AQI: ${aqi}/5 (${getAqiMeta(aqi).label})`);
  if (typeof uvIndex === "number") parts.push(`UV Index: ${uvIndex.toFixed(1)} (${getUvMeta(uvIndex).label})`);
  return parts.join("\n");
}

// Storage helpers
function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function loadSavedHistory() {
  const parsed = readJsonStorage(STORAGE_KEY_HISTORY, []);
  return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
}

export function saveHistory(cities) {
  writeJsonStorage(STORAGE_KEY_HISTORY, cities.slice(0, 6));
}

export function loadSavedFavorites() {
  const parsed = readJsonStorage(STORAGE_KEY_FAVORITES, []);
  return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
}

export function saveFavorites(cities) {
  writeJsonStorage(STORAGE_KEY_FAVORITES, cities.slice(0, 8));
}

export function loadSavedTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY_THEME);
    if (value === "day" || value === "night") return value;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "night";
    }
    return "day";
  } catch {
    return "day";
  }
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY_THEME, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedUnit() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY_UNIT);
    return value === "imperial" ? "imperial" : "metric";
  } catch {
    return "metric";
  }
}

export function saveUnit(unit) {
  try {
    window.localStorage.setItem(STORAGE_KEY_UNIT, unit);
  } catch {
    // Ignore storage errors
  }
}

export function loadEffectsEnabled() {
  const stored = readJsonStorage(STORAGE_KEY_EFFECTS, true);
  return typeof stored === "boolean" ? stored : true;
}

export function saveEffectsEnabled(enabled) {
  writeJsonStorage(STORAGE_KEY_EFFECTS, Boolean(enabled));
}
