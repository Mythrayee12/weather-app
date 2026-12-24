# Weather App

An editorial, atmospheric weather dashboard built with React, custom full-bleed weather photography, transparent smoked-glass cards, and live meteorological data.

## Highlights

- **Full-Bleed Weather Photography:** Dynamic local background images (`clear-day`, `clear-night`, `clouds`, `rain`, `storm`, `snow`, `mist`) paired with translucent smoked-glass panels and photo-matched muted accents across both day and night modes.
- **Frameless Editorial Typography:** Clean `Instrument Serif` display titles and light-weight `DM Sans` temperature readouts float directly over the open sky, with zero emoji clutter and crisp monochrome SVG iconography.
- **City Search & Autocomplete:** Debounced OpenWeatherMap Geocoding suggestions with keyboard navigation (`/` to focus, `↑`/`↓` to browse, `Enter` to select, `Escape` to close).
- **Geolocation & Pinned Cities:** Automatic location detection on load, a dedicated locate button, recent search chips, and pinned favorite cities persisted in `localStorage` with live temperature snapshots.
- **Next 15 Hours & Sparkline Trend:** 3-hour forecast timeline with rain probabilities and a custom SVG temperature sparkline.
- **5-Day Daily Forecast:** Proportional min/max temperature range bars and expandable 3-hour slot drawers for each day.
- **Air Quality (AQI) & UV Index:** Live AQI (`1–5`) and pollutant readouts (`PM2.5`, `PM10`, `O₃`, `NO₂`) from OpenWeatherMap, plus real-time UV Index from Open-Meteo (free, no key required).
- **Smart Advice & Daylight Cycle:** Context-aware clothing, outdoor activity, and air/sun guidance alongside a semicircular sunrise-to-sunset daylight arc in the city's local timezone.
- **Live Weather Radar Map:** Lazy-loaded interactive Windy embed centered on the active city with `Rain`, `Wind`, `Temp`, and `Clouds` layers.
- **Ambient Effects, Share & Cat Fact:** Optional canvas rain/snow/storm effects (respects `prefers-reduced-motion`), one-click summary copy/share, and a refreshable Cat Fact card.
- **Widescreen & Mobile Responsive:** Scales comfortably from phones (`375px`) up to widescreen monitors (`1920px+`) with balanced margins.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the **project root**:
   ```env
   REACT_APP_API_KEY=your_openweathermap_api_key
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Run tests:
   ```bash
   npm test
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Deployment (Vercel)

1. Push updates to `https://github.com/Mythrayee12/weather-app`.
2. Ensure `REACT_APP_API_KEY` is set under **Project Settings → Environment Variables** in Vercel.
3. Vercel automatically detects Create React App, builds with `npm run build`, and deploys the updated site.

## Project Structure

```text
public/
  images/              # 7 atmospheric weather photographs
  index.html           # Google Fonts (DM Sans + Instrument Serif) & metadata
  manifest.json        # PWA manifest
src/
  components/
    WeatherIcons.jsx   # Custom inline SVG weather/UI icons, sparkline & daylight arc
    WeatherEffects.jsx # Optional rain/snow/storm canvas overlay
    WeatherMap.jsx     # Lazy-loaded Windy radar embed
  utils/
    weatherUtils.js    # Themes, formatting, daily grouping, AQI/UV, advice & storage
  App.jsx              # Main dashboard component
  App.css              # Photographic theme variables, smoked glass & responsive grid
  App.test.js          # Mocked UI & utility tests
```

## Data Sources

- [OpenWeatherMap](https://openweathermap.org/) — Current weather, 5-day/3-hour forecast, Geocoding, and Air Pollution APIs
- [Open-Meteo](https://open-meteo.com/) — Live UV Index API
- [Windy](https://www.windy.com/) — Interactive radar embed
- [Cat Fact API](https://catfact.ninja/) — Random cat facts

---

Made by **Mythrayee**
