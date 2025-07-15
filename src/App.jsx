import React, { useState, useEffect, useCallback } from "react";
// No need to import "./App.css" here if using Tailwind CDN or a global CSS import in index.html/main.js
// However, if you have custom CSS in App.css, keep this import.
// For this example, I'll assume App.css contains only the @tailwind directives and custom styles.
import './App.css';
const API_KEY = "b604e0aac05c7759b893559a81353990"; // Your OpenWeatherMap API Key

const catEmojis = {
  Clear: "�",
  Clouds: "🐱",
  Rain: "🐈",
  Drizzle: "😽",
  Thunderstorm: "🙀",
  Snow: "❄🐾",
  Mist: "😼",
  Smoke: "😿",
  Haze: "😹",
  Dust: "🐱",
  Fog: "🌫",
  Sand: "😾",
  Ash: "🐈‍⬛",
  Squall: "🌪",
  Tornado: "🌪🚨",
};

// New weather emojis for forecast
const weatherEmojis = {
  Clear: "☀️",
  Clouds: "☁️",
  Rain: "🌧️",
  Drizzle: "🌦️",
  Thunderstorm: "⛈️",
  Snow: "❄️",
  Mist: "🌫️",
  Smoke: "💨",
  Haze: " hazy",
  Dust: "🌪️",
  Fog: "🌁",
  Sand: "🏜️",
  Ash: "🌋",
  Squall: "🌬️",
  Tornado: "🌪️",
};

export default function App() {
  // State variables for the weather app
  const [query, setQuery] = useState("chennai"); // City for weather search
  const [weather, setWeather] = useState(null); // Current weather data
  const [unit, setUnit] = useState("metric"); // Temperature unit ('metric' for Celsius, 'imperial' for Fahrenheit)
  const [history, setHistory] = useState([]); // Recent search history
  const [forecast, setForecast] = useState([]); // 5-hour forecast data
  const [locationDetected, setLocationDetected] = useState(false); // Flag to prevent multiple geolocation attempts
  const [time, setTime] = useState(new Date().toLocaleTimeString()); // Current local time
  const [catFact, setCatFact] = useState(""); // A random cat fact
  const [theme, setTheme] = useState("day"); // Current theme ('day' or 'night')

  // Effect to update the current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(timer);
  }, []); // Empty dependency array means this effect runs once on mount

  // Memoized function to fetch 5-hour forecast data
  // This function is wrapped in useCallback to prevent unnecessary re-creations,
  // ensuring it's a stable dependency for other effects/callbacks.
  const fetchForecast = useCallback(
    async (city) => {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${unit}`
        );
        const data = await res.json();
        // OpenWeatherMap forecast API returns "200" as a string for success
        if (data.cod !== "200") throw new Error(data.message);
        // Slice to get only the next 5 forecast entries
        setForecast(data.list.slice(0, 5));
      } catch (error) {
        console.error("Error fetching forecast:", error);
        setForecast([]); // Clear forecast on error
      }
    },
    [unit] // Dependencies: 'unit' because the API call depends on it
  );

  // Memoized function to fetch a random cat fact
  // Wrapped in useCallback with an empty dependency array as it has no external dependencies
  const fetchCatFact = useCallback(async () => {
    try {
      const res = await fetch("https://catfact.ninja/fact");
      const data = await res.json();
      setCatFact(data.fact);
    } catch (error) {
      console.error("Error fetching cat fact:", error);
      setCatFact("Cats are mysterious creatures!"); // Fallback cat fact on error
    }
  }, []); // No dependencies, runs once and memoizes

  // Memoized function to update the search history
  // Wrapped in useCallback as it depends on the 'history' state
  const updateHistory = useCallback(
    (city) => {
      // Add new city to the beginning, filter out duplicates (case-insensitive), and keep only the latest 5
      const updated = [
        city,
        ...history.filter((c) => c.toLowerCase() !== city.toLowerCase()),
      ].slice(0, 5);
      setHistory(updated);
    },
    [history] // Dependencies: 'history' because it reads its current value
  );

  // Memoized function to fetch weather data by city name
  // Depends on 'query', 'unit', and other memoized functions
  const fetchWeather = useCallback(async () => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=${unit}`
      );
      const data = await res.json();
      // OpenWeatherMap current weather API returns 200 as a number for success
      if (data.cod !== 200) throw new Error(data.message);
      setWeather(data);
      updateHistory(query); // Call memoized updateHistory
      fetchForecast(query); // Call memoized fetchForecast
      fetchCatFact(); // Call memoized fetchCatFact
    } catch (err) {
      console.error("Error fetching weather:", err);
      setWeather({ error: err.message }); // Set error state
    }
  }, [query, unit, updateHistory, fetchForecast, fetchCatFact]); // Dependencies for fetchWeather

  // Memoized function to fetch weather data by coordinates
  // Depends on 'unit', and other memoized functions
  const fetchWeatherByCoords = useCallback(
    async (lat, lon) => {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${unit}`
        );
        const data = await res.json();
        if (data.cod !== 200) throw new Error(data.message);
        setWeather(data);
        setQuery(data.name); // Update query with detected city name
        fetchForecast(data.name); // Call memoized fetchForecast
        fetchCatFact(); // Call memoized fetchCatFact
      } catch (err) {
        console.error("Error fetching weather by coords:", err);
        setWeather({ error: err.message });
      }
    },
    [unit, fetchForecast, fetchCatFact] // Dependencies for fetchWeatherByCoords
  );

  // Effect to detect user's location on initial load
  // This effect runs once on mount, or if locationDetected changes
  useEffect(() => {
    // Only attempt geolocation if not already detected
    if (!locationDetected && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          fetchWeatherByCoords(lat, lon); // Call memoized fetchWeatherByCoords
          setLocationDetected(true); // Set flag to true after successful detection
        },
        () => {
          // If geolocation fails or is denied, fall back to default city (Chennai)
          fetchWeather(); // Call memoized fetchWeather
          setLocationDetected(true); // Set flag to true even if geolocation failed
        }
      );
    }
  }, [locationDetected, fetchWeather, fetchWeatherByCoords]); // Dependencies: locationDetected and the memoized fetch functions

  // Function to toggle between day and night themes
  const toggleTheme = () => {
    setTheme((prev) => (prev === "day" ? "night" : "day"));
  };

  // Helper function to format Unix timestamp to local time string
  const formatTime = (unix) => {
    const date = new Date(unix * 1000);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Event handler for input field's key press (Enter key)
  const handleKeyPress = (e) => {
    if (e.key === "Enter") fetchWeather(); // Trigger weather fetch on Enter key
  };

  return (
    // Main container div with dynamic background and text color based on theme
    <div
      className={`min-h-screen transition-theme ${
        theme === "day"
          ? "bg-gradient-to-br from-blue-300 via-blue-200 to-cyan-200 text-black"
          : "bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-black"
      }`}
    >
      <div className="container mx-auto px-4 py-10">
        {/* Application Title */}
        <h1 className="text-center text-6xl font-extrabold text-shadow-lg mb-10 animate-bounce">
          Weather App {/* Updated title */}
        </h1>

        {/* Theme Toggle Button */}
        <div className="flex justify-center items-center gap-4 mb-8">
          <button
            onClick={toggleTheme}
            className={`relative inline-flex h-12 w-24 items-center rounded-full transition-all duration-300 shadow-lg ${
              theme === "day"
                ? "bg-yellow-400 focus:ring-yellow-500" // Day theme colors
                : "bg-indigo-600 focus:ring-indigo-700" // Night theme colors
            } focus:outline-none focus:ring-2 focus:ring-opacity-75`}
            aria-label="Toggle theme"
          >
            <span
              className={`inline-block h-10 w-10 transform rounded-full bg-white shadow-md transition duration-300 ease-in-out flex items-center justify-center text-xl ${
                theme === "day" ? "translate-x-1" : "translate-x-12"
              }`}
            >
              {theme === "day" ? "☀️" : "🌙"}
            </span>
          </button>
        </div>

        {/* Main content area: search, current weather, history, cat fact, forecast */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          {/* Left column: Controls, Current Time, Current Weather, History, Cat Fact */}
          <div className="flex-1">
            {/* Search controls */}
            <div className="controls mb-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter city..."
                className="w-full sm:w-[60%] border-2 border-blue-300 px-6 py-4 rounded-full text-lg shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-400
                           dark:bg-gray-100 dark:text-black dark:border-blue-600 dark:focus:ring-blue-500"
                aria-label="Enter city name"
              />
              <button
                onClick={fetchWeather}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-4 rounded-full text-lg shadow-md hover:from-blue-600 hover:to-indigo-700 transition-colors duration-300
                           dark:from-blue-700 dark:to-indigo-800 dark:hover:from-blue-800 dark:hover:to-indigo-900"
              >
                🔍 Get Weather
              </button>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="rounded-full px-5 py-4 border-2 border-blue-300 text-lg shadow-inner
                           dark:bg-gray-100 dark:text-black dark:border-blue-600 dark:focus:ring-blue-500"
                aria-label="Select temperature unit"
              >
                <option value="metric">°C</option>
                <option value="imperial">°F</option>
              </select>
            </div>

            {/* Current Time Display */}
            <div className="text-center mb-6 text-xl font-semibold">
              🕒 Current Time: {time}
            </div>

            {/* Current Weather Display */}
            {weather && !weather.error && (
              <div className="weather-card mb-6 bg-white/60 dark:bg-gray-200/90 rounded-xl p-6 shadow-xl backdrop-blur-sm dark:text-black">
                <h2 className="text-3xl font-bold mb-4 text-center">
                  {weather.name}, {weather.sys.country}{" "}
                  {catEmojis[weather.weather[0].main] || "🐾"}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-200 to-blue-100 dark:from-cyan-300 dark:to-blue-200 dark:text-black">
                    🌡 Temp: {weather.main.temp}°
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-200 to-blue-100 dark:from-cyan-300 dark:to-blue-200 dark:text-black">
                    💧 Humidity: {weather.main.humidity}%
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-200 to-blue-100 dark:from-cyan-300 dark:to-blue-200 dark:text-black">
                    💨 Wind: {weather.wind.speed} m/s
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-200 to-blue-100 dark:from-cyan-300 dark:to-blue-200 dark:text-black">
                    🤒 Feels Like: {weather.main.feels_like}°
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-200 to-blue-100 dark:from-cyan-300 dark:to-blue-200 dark:text-black">
                    🌅 Sunrise: {formatTime(weather.sys.sunrise)}
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-200 to-blue-100 dark:from-cyan-300 dark:to-blue-200 dark:text-black">
                    🌇 Sunset: {formatTime(weather.sys.sunset)}
                  </div>
                </div>
              </div>
            )}

            {/* Error Message Display */}
            {weather?.error && (
              <div className="bg-red-500 text-white p-4 rounded-xl text-center shadow-md">
                ❌ {weather.error}
              </div>
            )}

            {/* Recent Searches History */}
            {history.length > 0 && (
              <div className="mb-6 bg-white/60 dark:bg-gray-200/90 rounded-xl p-6 shadow-xl backdrop-blur-sm dark:text-black">
                <h3 className="text-xl font-semibold mb-2">📍 Recent Searches</h3>
                <div className="flex gap-2 flex-wrap">
                  {history.map((city, i) => (
                    <button
                      key={i}
                      onClick={() => setQuery(city)}
                      className="bg-blue-300 hover:bg-blue-400 px-4 py-2 rounded-xl shadow-sm transition-colors duration-200
                               dark:bg-blue-200 dark:hover:bg-blue-300 dark:text-black"
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Cat Fact Display */}
            {catFact && (
              <div className="p-4 bg-orange-200 dark:bg-orange-200/90 rounded-xl shadow-md flex flex-col items-center justify-center backdrop-blur-sm dark:text-black">
                <h4 className="text-lg font-semibold mb-2">🐾 Cat Fact</h4>
                <p className="text-center">{catFact}</p>
              </div>
            )}
          </div>

          {/* Right column: 5-Hour Forecast */}
          {forecast.length > 0 && (
            <div className="w-full md:w-[30%] lg:w-[20%]">
              <h3 className="text-xl font-semibold mb-4 text-right dark:text-black">
                🔮 5-Hour Forecast
              </h3>
              <div className="space-y-3">
                {forecast.map((f, i) => (
                  <div
                    key={i}
                    className="weather-card bg-purple-100 dark:bg-purple-200/90 p-3 rounded-xl text-right shadow-md backdrop-blur-sm dark:text-black"
                  >
                    <div className="text-sm font-medium">
                      {new Date(f.dt * 1000).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="text-lg font-bold">{f.main.temp}°</div>
                    <div className="text-sm">
                      {f.weather[0].description}{" "}
                      {weatherEmojis[f.weather[0].main] || "❓"} {/* Changed to weatherEmojis */}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center mt-12 text-sm text-blue-700 dark:text-blue-300">
          Made with ❤️ by Mythrayee {/* Updated footer text */}
        </footer>
      </div>
    </div>
  );
}