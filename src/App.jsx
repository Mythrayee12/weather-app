import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  WeatherConditionIcon,
  IconSearch,
  IconLocate,
  IconSun,
  IconMoon,
  IconStar,
  IconShare,
  IconSparkles,
  IconThermometer,
  IconDroplet,
  IconWind,
  IconGauge,
  IconEye,
  IconCloud,
  IconLeaf,
  IconRefresh,
  IconChevronDown,
  ForecastSparkline,
  DaylightArc,
} from "./components/WeatherIcons";
import WeatherEffects from "./components/WeatherEffects";
import WeatherMap from "./components/WeatherMap";
import {
  weatherCatMoods,
  getWeatherThemeKey,
  getWeatherBackgroundImage,
  getTempUnitSymbol,
  getWindUnitLabel,
  getVisibilityDisplay,
  getWindDirection,
  formatCityTime,
  formatCityDate,
  formatForecastTime,
  getDaylightStats,
  capitalizeWords,
  buildDailyForecast,
  getAqiMeta,
  getUvMeta,
  getLifestyleAdvice,
  buildShareSummary,
  loadSavedHistory,
  saveHistory,
  loadSavedFavorites,
  saveFavorites,
  loadSavedTheme,
  saveTheme,
  loadSavedUnit,
  saveUnit,
  loadEffectsEnabled,
  saveEffectsEnabled,
} from "./utils/weatherUtils";

const API_KEY = process.env.REACT_APP_API_KEY;
const DEFAULT_CITY = "Chennai";

function makeCityKey(name = "", country = "") {
  return `${name.trim().toLowerCase()},${country.trim().toLowerCase()}`;
}

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [forecastList, setForecastList] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [uvIndex, setUvIndex] = useState(null);
  const [expandedDayKey, setExpandedDayKey] = useState(null);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [toast, setToast] = useState("");

  const [unit, setUnit] = useState(loadSavedUnit);
  const [theme, setTheme] = useState(loadSavedTheme);
  const [effectsEnabled, setEffectsEnabled] = useState(loadEffectsEnabled);
  const [history, setHistory] = useState(loadSavedHistory);
  const [favorites, setFavorites] = useState(loadSavedFavorites);
  const [catFact, setCatFact] = useState("");
  const [factLoading, setFactLoading] = useState(false);
  const [nowUnix, setNowUnix] = useState(() => Math.floor(Date.now() / 1000));

  const hasInitializedRef = useRef(false);
  const lastCoordsRef = useRef(null);
  const lastCityRef = useRef(DEFAULT_CITY);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const skipNextSuggestRef = useRef(false);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Tick live clock gently every 10s
  useEffect(() => {
    const timer = setInterval(() => {
      setNowUnix(Math.floor(Date.now() / 1000));
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Persist preferences
  useEffect(() => {
    saveTheme(theme);
    document.documentElement.classList.toggle("dark", theme === "night");
  }, [theme]);

  useEffect(() => {
    saveUnit(unit);
  }, [unit]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveEffectsEnabled(effectsEnabled);
  }, [effectsEnabled]);

  // Global keyboard shortcuts: '/' focuses search, Escape closes dropdown
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setShowSuggestions(false);
        setActiveSuggestionIndex(-1);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced city autocomplete via OpenWeatherMap Geocoding API
  useEffect(() => {
    if (skipNextSuggestRef.current) {
      skipNextSuggestRef.current = false;
      return undefined;
    }

    const trimmed = query.trim();
    if (!API_KEY || trimmed.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
            trimmed
          )}&limit=5&appid=${API_KEY}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !Array.isArray(data)) return;
        setSuggestions(data);
        setActiveSuggestionIndex(-1);
        if (document.activeElement === searchInputRef.current && data.length > 0) {
          setShowSuggestions(true);
        }
      } catch {
        // Silently ignore autocomplete errors
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const recordHistory = useCallback((cityName) => {
    const cleaned = cityName.trim();
    if (!cleaned) return;
    setHistory((prev) =>
      [
        cleaned,
        ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, 6)
    );
  }, []);

  const syncFavoriteSnapshot = useCallback((weatherData) => {
    const key = makeCityKey(weatherData.name, weatherData.sys?.country);
    setFavorites((prev) =>
      prev.map((fav) =>
        fav.key === key
          ? {
              ...fav,
              temp: Math.round(weatherData.main.temp),
              condition: weatherData.weather?.[0]?.main || "Clear",
              lat: weatherData.coord?.lat ?? fav.lat,
              lon: weatherData.coord?.lon ?? fav.lon,
            }
          : fav
      )
    );
  }, []);

  const fetchCatFact = useCallback(async () => {
    setFactLoading(true);
    try {
      const res = await fetch("https://catfact.ninja/fact");
      if (!res.ok) throw new Error("Failed to fetch cat fact");
      const data = await res.json();
      setCatFact(data.fact || "Cats spend about 70% of their lives sleeping.");
    } catch {
      setCatFact("Cats are mysterious creatures who always know when rain is coming!");
    } finally {
      setFactLoading(false);
    }
  }, []);

  const fetchAirAndUv = useCallback(async (lat, lon) => {
    if (typeof lat !== "number" || typeof lon !== "number") return;

    const airPromise = API_KEY
      ? fetch(
          `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
        )
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            const entry = data?.list?.[0];
            if (entry) {
              setAirQuality({
                aqi: entry.main?.aqi,
                components: entry.components || {},
              });
            } else {
              setAirQuality(null);
            }
          })
          .catch(() => setAirQuality(null))
      : Promise.resolve();

    const uvPromise = fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const uv = data?.current?.uv_index;
        setUvIndex(typeof uv === "number" ? uv : null);
      })
      .catch(() => setUvIndex(null));

    await Promise.all([airPromise, uvPromise]);
  }, []);

  const fetchForecastByCoords = useCallback(async (lat, lon, targetUnit) => {
    if (!API_KEY) return;
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${targetUnit}`
      );
      const data = await res.json();
      if (String(data.cod) !== "200") {
        setForecastList([]);
        return;
      }
      setForecastList(Array.isArray(data.list) ? data.list : []);
    } catch {
      setForecastList([]);
    }
  }, []);

  const hydrateFromWeather = useCallback(
    async (data, targetUnit) => {
      setWeather(data);
      skipNextSuggestRef.current = true;
      setQuery(data.name);
      setShowSuggestions(false);
      if (lastCityRef.current.toLowerCase() !== data.name.toLowerCase()) {
        setExpandedDayKey(null);
      }
      lastCityRef.current = data.name;
      if (data.coord) {
        lastCoordsRef.current = { lat: data.coord.lat, lon: data.coord.lon };
      }
      recordHistory(data.name);
      syncFavoriteSnapshot(data);

      await Promise.all([
        data.coord
          ? fetchForecastByCoords(data.coord.lat, data.coord.lon, targetUnit)
          : Promise.resolve(),
        data.coord ? fetchAirAndUv(data.coord.lat, data.coord.lon) : Promise.resolve(),
      ]);
    },
    [recordHistory, syncFavoriteSnapshot, fetchForecastByCoords, fetchAirAndUv]
  );

  const fetchWeatherByCity = useCallback(
    async (cityName, targetUnit = unit) => {
      const trimmed = cityName.trim();
      if (!trimmed) {
        setError({
          title: "Please enter a city name",
          detail: "Try searching for a city like Chennai, Tokyo, or London.",
        });
        return;
      }

      if (!API_KEY) {
        setError({
          title: "API key not found",
          detail:
            "Move src/.env to .env in the project root, ensure it defines REACT_APP_API_KEY, and restart npm start.",
        });
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            trimmed
          )}&appid=${API_KEY}&units=${targetUnit}`
        );
        const data = await res.json();
        if (Number(data.cod) !== 200) {
          throw new Error(data.message || "Could not find weather for that location.");
        }
        await hydrateFromWeather(data, targetUnit);
      } catch (err) {
        setError({
          title: "Unable to load weather",
          detail: err.message || "Check your connection or city spelling and try again.",
        });
      } finally {
        setLoading(false);
      }
    },
    [unit, hydrateFromWeather]
  );

  const fetchWeatherByCoords = useCallback(
    async (lat, lon, targetUnit = unit) => {
      if (!API_KEY) {
        setError({
          title: "API key not found",
          detail:
            "Move src/.env to .env in the project root, ensure it defines REACT_APP_API_KEY, and restart npm start.",
        });
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${targetUnit}`
        );
        const data = await res.json();
        if (Number(data.cod) !== 200) {
          throw new Error(data.message || "Could not find weather for your location.");
        }
        await hydrateFromWeather(data, targetUnit);
      } catch (err) {
        setError({
          title: "Unable to load local weather",
          detail: err.message || "Falling back to search may help.",
        });
      } finally {
        setLoading(false);
        setLocating(false);
      }
    },
    [unit, hydrateFromWeather]
  );

  const refreshFavoritesWeather = useCallback(
    async (targetUnit) => {
      if (!API_KEY || favorites.length === 0) return;
      try {
        const updates = await Promise.all(
          favorites.map(async (fav) => {
            try {
              const url =
                typeof fav.lat === "number" && typeof fav.lon === "number"
                  ? `https://api.openweathermap.org/data/2.5/weather?lat=${fav.lat}&lon=${fav.lon}&appid=${API_KEY}&units=${targetUnit}`
                  : `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
                      fav.name
                    )}&appid=${API_KEY}&units=${targetUnit}`;
              const res = await fetch(url);
              if (!res.ok) return fav;
              const data = await res.json();
              if (Number(data.cod) !== 200) return fav;
              return {
                ...fav,
                temp: Math.round(data.main.temp),
                condition: data.weather?.[0]?.main || fav.condition,
              };
            } catch {
              return fav;
            }
          })
        );
        setFavorites(updates);
      } catch {
        // Ignore background refresh failures
      }
    },
    [favorites]
  );

  const handleUseMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError({
        title: "Geolocation unavailable",
        detail: "Your browser does not support location detection. Search by city instead.",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeatherByCoords(position.coords.latitude, position.coords.longitude, unit);
      },
      () => {
        setLocating(false);
        setError({
          title: "Location permission denied",
          detail: "Allow location access in your browser or search for a city manually.",
        });
      },
      { timeout: 8000 }
    );
  }, [fetchWeatherByCoords, unit]);

  // Initial load once
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    fetchCatFact();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeatherByCoords(position.coords.latitude, position.coords.longitude, unit);
        },
        () => {
          fetchWeatherByCity(DEFAULT_CITY, unit);
        },
        { timeout: 6000 }
      );
    } else {
      fetchWeatherByCity(DEFAULT_CITY, unit);
    }
  }, [fetchCatFact, fetchWeatherByCity, fetchWeatherByCoords, unit]);

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === unit) return;
    setUnit(nextUnit);
    if (lastCoordsRef.current) {
      fetchWeatherByCoords(
        lastCoordsRef.current.lat,
        lastCoordsRef.current.lon,
        nextUnit
      );
    } else if (weather && lastCityRef.current) {
      fetchWeatherByCity(lastCityRef.current, nextUnit);
    }
    if (favorites.length > 0) {
      refreshFavoritesWeather(nextUnit);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (showSuggestions && activeSuggestionIndex >= 0 && suggestions[activeSuggestionIndex]) {
      const picked = suggestions[activeSuggestionIndex];
      fetchWeatherByCoords(picked.lat, picked.lon, unit);
      return;
    }
    setShowSuggestions(false);
    fetchWeatherByCity(query, unit);
  };

  const handleSearchKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const handleSelectSuggestion = (item) => {
    skipNextSuggestRef.current = true;
    setQuery(item.name);
    setShowSuggestions(false);
    fetchWeatherByCoords(item.lat, item.lon, unit);
  };

  const handleHistoryClick = (cityName) => {
    skipNextSuggestRef.current = true;
    setQuery(cityName);
    setShowSuggestions(false);
    fetchWeatherByCity(cityName, unit);
  };

  const handleToggleFavorite = () => {
    if (!weather) return;
    const key = makeCityKey(weather.name, weather.sys?.country);
    const exists = favorites.some((fav) => fav.key === key);
    if (exists) {
      setFavorites((prev) => prev.filter((fav) => fav.key !== key));
      showToast(`Removed ${weather.name} from favorites`);
    } else {
      const entry = {
        key,
        name: weather.name,
        country: weather.sys?.country || "",
        lat: weather.coord?.lat,
        lon: weather.coord?.lon,
        temp: Math.round(weather.main.temp),
        condition: weather.weather?.[0]?.main || "Clear",
      };
      setFavorites((prev) => [entry, ...prev].slice(0, 8));
      showToast(`Pinned ${weather.name} to favorites`);
    }
  };

  const handleRemoveFavorite = (e, key, name) => {
    e.stopPropagation();
    setFavorites((prev) => prev.filter((fav) => fav.key !== key));
    showToast(`Removed ${name}`);
  };

  const handleShareWeather = async () => {
    if (!weather) return;
    const text = buildShareSummary({
      weather,
      unit,
      rainChance: upcomingMaxRain,
      aqi: airQuality?.aqi ?? null,
      uvIndex,
    });
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Weather in ${weather.name}`,
          text,
        });
        showToast("Shared weather summary!");
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast("Weather summary copied!");
      } else {
        showToast("Copy is unavailable in this browser");
      }
    } catch {
      // Ignore user-cancelled share dialog
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "day" ? "night" : "day"));
  };

  // Derived weather display state
  const conditionMain = weather?.weather?.[0]?.main || "Clear";
  const conditionDescription = capitalizeWords(
    weather?.weather?.[0]?.description || ""
  );
  const weatherThemeKey = weather ? getWeatherThemeKey(conditionMain) : "default";
  const backgroundImageUrl = getWeatherBackgroundImage(
    weatherThemeKey,
    theme === "night"
  );
  const tempUnit = getTempUnitSymbol(unit);
  const windUnit = getWindUnitLabel(unit);
  const cityTimezone = weather?.timezone || 0;
  const catMood = weatherCatMoods[conditionMain] || {
    note: "Quiet sky ahead",
  };
  const daylightStats = weather
    ? getDaylightStats(weather.sys?.sunrise, weather.sys?.sunset, nowUnix)
    : null;
  const isCityNight = weather
    ? nowUnix < weather.sys?.sunrise || nowUnix > weather.sys?.sunset
    : theme === "night";

  const hourlyForecast = useMemo(() => forecastList.slice(0, 5), [forecastList]);
  const dailyForecast = useMemo(
    () => buildDailyForecast(forecastList, cityTimezone),
    [forecastList, cityTimezone]
  );

  const weekTempRange = useMemo(() => {
    if (dailyForecast.length === 0) return { min: 0, max: 1 };
    const min = Math.min(...dailyForecast.map((d) => d.minTemp));
    const max = Math.max(...dailyForecast.map((d) => d.maxTemp));
    return { min, max: Math.max(min + 1, max) };
  }, [dailyForecast]);

  const upcomingMaxRain = useMemo(() => {
    if (hourlyForecast.length === 0) return 0;
    return Math.round(Math.max(...hourlyForecast.map((e) => e.pop || 0)) * 100);
  }, [hourlyForecast]);

  const aqiMeta = getAqiMeta(airQuality?.aqi);
  const uvMeta = getUvMeta(uvIndex);
  const adviceList = useMemo(
    () =>
      getLifestyleAdvice({
        weather,
        unit,
        rainChance: upcomingMaxRain,
        aqi: airQuality?.aqi ?? null,
        uvIndex,
      }),
    [weather, unit, upcomingMaxRain, airQuality, uvIndex]
  );

  const currentFavoriteKey = weather
    ? makeCityKey(weather.name, weather.sys?.country)
    : "";
  const isCurrentFavorite = favorites.some((fav) => fav.key === currentFavoriteKey);

  return (
    <div className="app-shell" data-theme={theme} data-weather={weatherThemeKey}>
      <div
        className="bg-photo-layer"
        style={{ backgroundImage: `url(${backgroundImageUrl})` }}
        aria-hidden="true"
      />
      <div className="bg-scrim-layer" aria-hidden="true" />
      <WeatherEffects weatherKey={weatherThemeKey} enabled={effectsEnabled} />

      <div className="app-container">
        {/* Header Bar */}
        <header className="app-header">
          <div className="brand-group">
            <div className="brand-badge">
              <WeatherConditionIcon
                condition={weather ? conditionMain : "Clear"}
                isNight={theme === "night"}
                size={28}
              />
            </div>
            <div>
              <h1 className="brand-title">Weather App</h1>
              <p className="brand-subtitle">
                {weather
                  ? `${formatCityDate(nowUnix, cityTimezone)} · ${formatCityTime(
                      nowUnix,
                      cityTimezone
                    )} local`
                  : formatCityTime(nowUnix, -new Date().getTimezoneOffset() * 60)}
              </p>
            </div>
          </div>

          <div className="header-controls">
            <div className="unit-toggle" role="group" aria-label="Temperature unit">
              <button
                type="button"
                className={`unit-btn ${unit === "metric" ? "is-active" : ""}`}
                onClick={() => handleUnitChange("metric")}
                aria-pressed={unit === "metric"}
              >
                °C
              </button>
              <button
                type="button"
                className={`unit-btn ${unit === "imperial" ? "is-active" : ""}`}
                onClick={() => handleUnitChange("imperial")}
                aria-pressed={unit === "imperial"}
              >
                °F
              </button>
            </div>

            <button
              type="button"
              onClick={() => setEffectsEnabled((prev) => !prev)}
              className={`icon-toggle-btn ${effectsEnabled ? "is-active" : ""}`}
              aria-label={effectsEnabled ? "Disable weather effects" : "Enable weather effects"}
              aria-pressed={effectsEnabled}
              title={effectsEnabled ? "Ambient rain/snow effects: ON" : "Ambient rain/snow effects: OFF"}
            >
              <IconSparkles size={17} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="icon-toggle-btn"
              aria-label={`Switch to ${theme === "day" ? "night" : "day"} theme`}
              title={`Switch to ${theme === "day" ? "night" : "day"} theme`}
            >
              {theme === "day" ? <IconMoon size={19} /> : <IconSun size={19} />}
            </button>
          </div>
        </header>

        {/* Search & Autocomplete */}
        <section className="search-section" aria-label="Search city weather">
          <div className="search-input-wrap" ref={searchContainerRef}>
            <form className="search-bar" onSubmit={handleSearchSubmit}>
              <span className="search-leading-icon">
                <IconSearch size={18} />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search any city (e.g. Chennai, Tokyo, Paris)..."
                className="search-input"
                role="combobox"
                aria-controls="city-autocomplete-listbox"
                aria-label="Enter city name"
                aria-autocomplete="list"
                aria-expanded={showSuggestions && suggestions.length > 0}
                autoComplete="off"
              />
              {!query && <span className="kbd-hint" aria-hidden="true">/</span>}
              {query && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => {
                    setQuery("");
                    setSuggestions([]);
                    setShowSuggestions(false);
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search input"
                >
                  ×
                </button>
              )}
              <button
                type="button"
                className="locate-btn"
                onClick={handleUseMyLocation}
                disabled={locating}
                aria-label="Use my current location"
                title="Use my current location"
              >
                <IconLocate size={18} />
              </button>
              <button
                type="submit"
                className="search-submit-btn"
                disabled={loading}
              >
                {loading ? "Loading..." : "Search"}
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <ul
                id="city-autocomplete-listbox"
                className="autocomplete-list"
                role="listbox"
                aria-label="City suggestions"
              >
                {suggestions.map((item, idx) => (
                  <li key={`${item.name}-${item.lat}-${item.lon}`} role="option" aria-selected={idx === activeSuggestionIndex}>
                    <button
                      type="button"
                      className={`autocomplete-item ${
                        idx === activeSuggestionIndex ? "is-selected" : ""
                      }`}
                      onClick={() => handleSelectSuggestion(item)}
                    >
                      <span>
                        <span className="autocomplete-primary">{item.name}</span>
                        <span className="autocomplete-secondary">
                          {item.state ? `, ${item.state}` : ""}
                          {item.country ? `, ${item.country}` : ""}
                        </span>
                      </span>
                      <span className="autocomplete-coords">
                        {item.lat.toFixed(1)}°, {item.lon.toFixed(1)}°
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {history.length > 0 && (
            <div className="history-row">
              <span className="history-label">Recent</span>
              {history.map((city) => {
                const isActive =
                  weather && weather.name.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleHistoryClick(city)}
                    className={`history-chip ${isActive ? "is-active" : ""}`}
                  >
                    {city}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setHistory([])}
                className="history-clear"
              >
                Clear
              </button>
            </div>
          )}
        </section>

        {/* Pinned Favorite Cities Strip */}
        {favorites.length > 0 && (
          <section className="favorites-section" aria-label="Pinned favorite cities">
            <div className="favorites-header">
              <span className="history-label">Pinned Cities</span>
              <button
                type="button"
                className="history-clear"
                onClick={() => refreshFavoritesWeather(unit)}
              >
                Refresh all
              </button>
            </div>
            <div className="favorites-strip">
              {favorites.map((fav) => (
                <div
                  key={fav.key}
                  className={`favorite-card ${
                    currentFavoriteKey === fav.key ? "is-active" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="favorite-select-btn"
                    onClick={() =>
                      typeof fav.lat === "number" && typeof fav.lon === "number"
                        ? fetchWeatherByCoords(fav.lat, fav.lon, unit)
                        : fetchWeatherByCity(fav.name, unit)
                    }
                  >
                    <div className="favorite-info">
                      <div className="favorite-name">{fav.name}</div>
                      <div className="favorite-meta">
                        {fav.country ? `${fav.country} · ` : ""}
                        {typeof fav.temp === "number" ? `${fav.temp}${tempUnit}` : "—"}
                      </div>
                    </div>
                    <WeatherConditionIcon condition={fav.condition || "Clear"} size={32} />
                  </button>
                  <button
                    type="button"
                    className="favorite-remove"
                    aria-label={`Unpin ${fav.name}`}
                    onClick={(e) => handleRemoveFavorite(e, fav.key, fav.name)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Error Banner */}
        {error && (
          <div className="error-banner" role="alert">
            <div>
              <p className="error-title">{error.title}</p>
              <p className="error-detail">{error.detail}</p>
            </div>
            <button
              type="button"
              className="search-clear-btn"
              style={{ color: "inherit" }}
              onClick={() => setError(null)}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && !weather && (
          <main className="dashboard-grid" aria-busy="true" aria-label="Loading weather">
            <div className="main-column">
              <div className="skeleton skeleton-hero" />
              <div className="metrics-grid">
                <div className="skeleton skeleton-metric" />
                <div className="skeleton skeleton-metric" />
                <div className="skeleton skeleton-metric" />
                <div className="skeleton skeleton-metric" />
                <div className="skeleton skeleton-metric" />
                <div className="skeleton skeleton-metric" />
              </div>
            </div>
            <div className="side-column">
              <div className="skeleton skeleton-forecast" />
            </div>
          </main>
        )}

        {/* Empty State */}
        {!loading && !weather && (
          <section className="glass-card empty-state">
            <WeatherConditionIcon condition="Clouds" isNight={theme === "night"} size={68} />
            <h2>Check the sky anywhere</h2>
            <p>
              Search for a city above or tap the location icon to see live conditions,
              air quality, UV index, 5-day forecast, live radar, and a daily cat fact.
            </p>
          </section>
        )}

        {/* Main Weather Dashboard */}
        {weather && (
          <>
            {/* Frameless Editorial Hero Directly Over the Sky Photo */}
            <section className="hero-open" aria-label="Current weather summary">
              <div className="hero-left">
                <div className="hero-location-row">
                  <h2 className="city-name">{weather.name}</h2>
                  {weather.sys?.country && (
                    <span className="country-badge">{weather.sys.country}</span>
                  )}
                </div>
                <p className="city-meta">
                  Updated {formatCityTime(weather.dt, cityTimezone)} local time
                </p>

                <div className="hero-temp-row">
                  <WeatherConditionIcon
                    condition={conditionMain}
                    isNight={isCityNight}
                    size={70}
                  />
                  <div className="hero-temp">
                    {Math.round(weather.main.temp)}
                    <span className="hero-unit">{tempUnit}</span>
                  </div>
                  <div className="hero-condition-inline">
                    <p className="condition-title">{conditionDescription}</p>
                    <span className="hero-range-line">
                      H {Math.round(weather.main.temp_max)}° · L{" "}
                      {Math.round(weather.main.temp_min)}°
                    </span>
                  </div>
                </div>
              </div>

              <div className="hero-right">
                <div className="hero-action-row">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`action-pill-btn ${isCurrentFavorite ? "is-pinned" : ""}`}
                    aria-pressed={isCurrentFavorite}
                  >
                    <IconStar size={14} filled={isCurrentFavorite} />
                    <span>{isCurrentFavorite ? "Pinned" : "Pin"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareWeather}
                    className="action-pill-btn"
                  >
                    <IconShare size={14} />
                    <span>Share</span>
                  </button>
                </div>

                <div className="cat-mood-pill" title="Sky note">
                  <span>{catMood.note}</span>
                </div>
              </div>
            </section>

            <main className="dashboard-grid">
              <div className="main-column">
                {/* Atmospheric Metrics Bento Grid */}
                <section className="metrics-grid" aria-label="Detailed weather metrics">
                  <article className="glass-card metric-card">
                    <div className="metric-header">
                      <IconThermometer />
                      <span>Feels Like</span>
                    </div>
                    <div className="metric-value">
                      {Math.round(weather.main.feels_like)}
                      {tempUnit}
                    </div>
                    <div className="metric-sub">
                      {weather.main.feels_like > weather.main.temp
                        ? "Warmer due to humidity"
                        : weather.main.feels_like < weather.main.temp
                        ? "Cooler with the breeze"
                        : "Matches actual temp"}
                    </div>
                  </article>

                  <article className="glass-card metric-card">
                    <div className="metric-header">
                      <IconDroplet />
                      <span>Humidity</span>
                    </div>
                    <div className="metric-value">{weather.main.humidity}%</div>
                    <div className="level-bar" aria-hidden="true">
                      <div
                        className="level-bar-fill"
                        style={{ width: `${Math.min(100, weather.main.humidity)}%` }}
                      />
                    </div>
                  </article>

                  <article className="glass-card metric-card">
                    <div className="metric-header">
                      <IconWind />
                      <span>Wind</span>
                    </div>
                    <div className="metric-value">
                      {weather.wind.speed.toFixed(1)} {windUnit}
                    </div>
                    <div className="metric-sub">
                      Direction: {getWindDirection(weather.wind.deg) || "Calm"}
                      {typeof weather.wind.deg === "number" ? ` (${weather.wind.deg}°)` : ""}
                    </div>
                  </article>

                  <article className="glass-card metric-card">
                    <div className="metric-header">
                      <IconGauge />
                      <span>Pressure</span>
                    </div>
                    <div className="metric-value">{weather.main.pressure} hPa</div>
                    <div className="metric-sub">
                      {weather.main.pressure >= 1018
                        ? "High pressure · Stable"
                        : weather.main.pressure <= 1005
                        ? "Low pressure · Unsettled"
                        : "Normal atmospheric level"}
                    </div>
                  </article>

                  <article className="glass-card metric-card">
                    <div className="metric-header">
                      <IconEye />
                      <span>Visibility</span>
                    </div>
                    <div className="metric-value">
                      {getVisibilityDisplay(weather.visibility, unit)}
                    </div>
                    <div className="metric-sub">
                      {weather.visibility >= 9000
                        ? "Clear view ahead"
                        : weather.visibility >= 4000
                        ? "Moderate visibility"
                        : "Low visibility"}
                    </div>
                  </article>

                  <article className="glass-card metric-card">
                    <div className="metric-header">
                      <IconCloud />
                      <span>Cloud Cover</span>
                    </div>
                    <div className="metric-value">{weather.clouds?.all ?? 0}%</div>
                    <div className="level-bar" aria-hidden="true">
                      <div
                        className="level-bar-fill"
                        style={{ width: `${Math.min(100, weather.clouds?.all ?? 0)}%` }}
                      />
                    </div>
                  </article>
                </section>

                {/* Air Quality & UV Index */}
                <section className="glass-card air-uv-card" aria-label="Air quality and UV index">
                  <div className="card-eyebrow" style={{ marginBottom: 0 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <IconLeaf size={15} /> Air Quality & UV Index
                    </span>
                  </div>

                  <div className="air-uv-grid">
                    <div className="aqi-panel">
                      <div className="aqi-top-row">
                        <span className="aqi-score">
                          {airQuality?.aqi ? `AQI ${airQuality.aqi}/5` : "AQI —"}
                        </span>
                        <span
                          className="status-badge"
                          style={{
                            borderColor: `${aqiMeta.color}55`,
                            color: aqiMeta.color,
                          }}
                        >
                          <span className="status-dot" style={{ backgroundColor: aqiMeta.color }} />
                          {aqiMeta.label}
                        </span>
                      </div>
                      <p className="air-uv-tip">{aqiMeta.tip}</p>
                      <div className="pollutant-grid">
                        <div className="pollutant-chip">
                          <span className="pollutant-label">PM2.5</span>
                          <span className="pollutant-val">
                            {airQuality?.components?.pm2_5?.toFixed(1) ?? "—"}
                          </span>
                        </div>
                        <div className="pollutant-chip">
                          <span className="pollutant-label">PM10</span>
                          <span className="pollutant-val">
                            {airQuality?.components?.pm10?.toFixed(1) ?? "—"}
                          </span>
                        </div>
                        <div className="pollutant-chip">
                          <span className="pollutant-label">O₃</span>
                          <span className="pollutant-val">
                            {airQuality?.components?.o3?.toFixed(0) ?? "—"}
                          </span>
                        </div>
                        <div className="pollutant-chip">
                          <span className="pollutant-label">NO₂</span>
                          <span className="pollutant-val">
                            {airQuality?.components?.no2?.toFixed(1) ?? "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="uv-panel">
                      <div className="aqi-top-row">
                        <span className="aqi-score">
                          {typeof uvIndex === "number" ? `UV ${uvIndex.toFixed(1)}` : "UV —"}
                        </span>
                        <span
                          className="status-badge"
                          style={{
                            borderColor: `${uvMeta.color}55`,
                            color: uvMeta.color,
                          }}
                        >
                          {uvMeta.label}
                        </span>
                      </div>
                      <p className="air-uv-tip">{uvMeta.tip}</p>
                      <div className="uv-meter-track" aria-hidden="true">
                        <div
                          className="uv-meter-thumb"
                          style={{
                            left: `${Math.min(100, Math.max(0, ((uvIndex ?? 0) / 12) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Outfit & Activity Advice */}
                <section className="glass-card advice-card" aria-label="Outfit and activity advice">
                  <div className="card-eyebrow" style={{ marginBottom: 0 }}>
                    <span>Smart Advice for Today</span>
                  </div>
                  <div className="advice-grid">
                    {adviceList.map((tip) => (
                      <article key={tip.title} className="advice-item">
                        <span className="advice-category">{tip.category}</span>
                        <h3 className="advice-title">{tip.title}</h3>
                        <p className="advice-text">{tip.text}</p>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Daylight Arc + Cat Fact */}
                <section className="secondary-grid">
                  <article className="glass-card daylight-card">
                    <div className="card-eyebrow">
                      <span>Daylight Cycle</span>
                      <span className="daylight-duration">
                        {daylightStats?.durationLabel}
                      </span>
                    </div>
                    <DaylightArc
                      progress={daylightStats?.progress ?? 0.5}
                      isDaylight={daylightStats?.isDaylight ?? true}
                    />
                    <div className="daylight-times">
                      <div className="daylight-time-item">
                        <span>Sunrise</span>
                        <strong>
                          {formatCityTime(weather.sys.sunrise, cityTimezone)}
                        </strong>
                      </div>
                      <div className="daylight-time-item right">
                        <span>Sunset</span>
                        <strong>
                          {formatCityTime(weather.sys.sunset, cityTimezone)}
                        </strong>
                      </div>
                    </div>
                  </article>

                  <article className="glass-card cat-fact-card">
                    <div className="card-eyebrow">
                      <span>Cat Fact</span>
                      <button
                        type="button"
                        className="refresh-chip-btn"
                        onClick={fetchCatFact}
                        disabled={factLoading}
                      >
                        <IconRefresh size={13} />
                        <span>{factLoading ? "Loading" : "New Fact"}</span>
                      </button>
                    </div>
                    <p className="cat-fact-text">
                      {catFact || "Fetching a purr-worthy fact for you..."}
                    </p>
                  </article>
                </section>
              </div>

              {/* Right Sidebar: 15-Hour + 5-Day Forecast */}
              <aside className="side-column">
                {hourlyForecast.length > 0 && (
                  <section className="glass-card forecast-card" aria-label="Upcoming forecast">
                    <div className="forecast-header">
                      <h3 className="forecast-title">Next 15 Hours</h3>
                      <span className="forecast-subtitle">3-hour intervals</span>
                    </div>

                    <div className="sparkline-wrapper">
                      <ForecastSparkline items={hourlyForecast} />
                    </div>

                    <div className="forecast-list">
                      {hourlyForecast.map((entry) => {
                        const rainChance = Math.round((entry.pop || 0) * 100);
                        const entryMain = entry.weather?.[0]?.main || "Clear";
                        const entryDesc = capitalizeWords(
                          entry.weather?.[0]?.description || ""
                        );
                        const isEntryNight = entry.sys?.pod === "n";

                        return (
                          <div key={entry.dt} className="forecast-row">
                            <div className="forecast-time">
                              {formatForecastTime(entry.dt, cityTimezone)}
                            </div>
                            <WeatherConditionIcon
                              condition={entryMain}
                              isNight={isEntryNight}
                              size={34}
                            />
                            <div className="forecast-desc-group">
                              <div className="forecast-desc" title={entryDesc}>
                                {entryDesc}
                              </div>
                              {rainChance > 0 && (
                                <div className="forecast-pop">
                                  <IconDroplet size={11} />
                                  <span>{rainChance}% rain</span>
                                </div>
                              )}
                            </div>
                            <div className="forecast-temp">
                              {Math.round(entry.main.temp)}°
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {dailyForecast.length > 0 && (
                  <section className="glass-card daily-forecast-card" aria-label="5-day forecast">
                    <div className="forecast-header" style={{ marginBottom: 4 }}>
                      <h3 className="forecast-title">5-Day Forecast</h3>
                      <span className="forecast-subtitle">Tap day for details</span>
                    </div>

                    <div className="daily-list">
                      {dailyForecast.map((day) => {
                        const span = weekTempRange.max - weekTempRange.min;
                        const leftPct = ((day.minTemp - weekTempRange.min) / span) * 100;
                        const widthPct = Math.max(
                          8,
                          ((day.maxTemp - day.minTemp) / span) * 100
                        );
                        const isOpen = expandedDayKey === day.dayKey;

                        return (
                          <div key={day.dayKey} className="daily-row-wrap">
                            <button
                              type="button"
                              className="daily-row-btn"
                              aria-expanded={isOpen}
                              onClick={() =>
                                setExpandedDayKey((prev) =>
                                  prev === day.dayKey ? null : day.dayKey
                                )
                              }
                            >
                              <span className="daily-day">{day.dayLabel}</span>
                              <WeatherConditionIcon
                                condition={day.condition}
                                isNight={day.isNight}
                                size={28}
                              />
                              <span className="daily-rain">
                                {day.rainChance > 0 ? `${day.rainChance}%` : ""}
                              </span>
                              <div className="daily-range-wrap">
                                <span className="daily-min">{Math.round(day.minTemp)}°</span>
                                <div className="daily-bar-track" aria-hidden="true">
                                  <div
                                    className="daily-bar-fill"
                                    style={{
                                      left: `${leftPct.toFixed(1)}%`,
                                      width: `${widthPct.toFixed(1)}%`,
                                    }}
                                  />
                                </div>
                                <span className="daily-max">{Math.round(day.maxTemp)}°</span>
                              </div>
                              <IconChevronDown size={15} open={isOpen} />
                            </button>

                            {isOpen && (
                              <div className="daily-expand">
                                {day.entries.map((slot) => (
                                  <div key={slot.dt} className="daily-slot">
                                    <span className="daily-slot-time">
                                      {formatForecastTime(slot.dt, cityTimezone)}
                                    </span>
                                    <WeatherConditionIcon
                                      condition={slot.weather?.[0]?.main || "Clear"}
                                      isNight={slot.sys?.pod === "n"}
                                      size={24}
                                    />
                                    <span className="daily-slot-temp">
                                      {Math.round(slot.main.temp)}°
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </aside>
            </main>

            {/* Interactive Live Radar Map */}
            <WeatherMap
              lat={weather.coord?.lat}
              lon={weather.coord?.lon}
              cityName={weather.name}
            />
          </>
        )}

        <footer className="app-footer">
          Made by <strong>Mythrayee</strong>
        </footer>
      </div>

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
