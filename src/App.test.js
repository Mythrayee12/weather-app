import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";
import {
  buildDailyForecast,
  getAqiMeta,
  getUvMeta,
  getWindDirection,
  getLifestyleAdvice,
  getVisibilityDisplay,
} from "./utils/weatherUtils";

describe("Weather App UI", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    window.localStorage.clear();
    global.fetch = jest.fn((url) => {
      const target = String(url);
      if (target.includes("catfact.ninja")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ fact: "Cats purr at 25 to 150 Hertz." }),
        });
      }
      if (target.includes("/data/2.5/weather")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              cod: 200,
              name: "Chennai",
              sys: { country: "IN", sunrise: 1735000000, sunset: 1735043200 },
              coord: { lat: 13.08, lon: 80.27 },
              timezone: 19800,
              dt: 1735020000,
              main: {
                temp: 29,
                feels_like: 32,
                temp_min: 26,
                temp_max: 31,
                humidity: 70,
                pressure: 1012,
              },
              wind: { speed: 4.2, deg: 120 },
              visibility: 10000,
              clouds: { all: 40 },
              weather: [{ main: "Clouds", description: "scattered clouds" }],
            }),
        });
      }
      if (target.includes("/data/2.5/forecast")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ cod: "200", list: [] }),
        });
      }
      if (target.includes("/data/2.5/air_pollution")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              list: [{ main: { aqi: 2 }, components: { pm2_5: 12.3, pm10: 24.5, o3: 48, no2: 9.2 } }],
            }),
        });
      }
      if (target.includes("open-meteo.com")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ current: { uv_index: 5.4 } }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test("renders main heading and controls", async () => {
    render(<App />);
    expect(screen.getByText(/Weather App/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "°C" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "°F" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Switch to/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /weather effects/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Cats purr at 25 to 150 Hertz/i)).toBeInTheDocument();
    });
  });

  test("toggles day and night theme", async () => {
    render(<App />);
    const toggle = screen.getByRole("button", { name: /Switch to/i });
    const initialLabel = toggle.getAttribute("aria-label");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-label")).not.toBe(initialLabel);

    await waitFor(() => {
      expect(screen.getByText(/Cats purr at 25 to 150 Hertz/i)).toBeInTheDocument();
    });
  });
});

describe("weatherUtils", () => {
  test("computes wind direction abbreviations accurately", () => {
    expect(getWindDirection(0)).toBe("N");
    expect(getWindDirection(90)).toBe("E");
    expect(getWindDirection(180)).toBe("S");
    expect(getWindDirection(225)).toBe("SW");
    expect(getWindDirection(359)).toBe("N");
  });

  test("formats visibility for metric and imperial units", () => {
    expect(getVisibilityDisplay(10000, "metric")).toBe("10.0 km");
    expect(getVisibilityDisplay(1609.34, "imperial")).toBe("1.0 mi");
  });

  test("maps AQI and UV metadata properly", () => {
    expect(getAqiMeta(1).label).toBe("Good");
    expect(getAqiMeta(4).label).toBe("Poor");
    expect(getUvMeta(2).label).toBe("Low");
    expect(getUvMeta(8.5).label).toBe("Very High");
  });

  test("groups 3-hour forecast entries into daily summaries", () => {
    const sampleList = [
      {
        dt: 1735027200,
        dt_txt: "2024-12-24 08:00:00",
        main: { temp: 26, temp_min: 25, temp_max: 27 },
        weather: [{ main: "Clouds", description: "scattered clouds" }],
        pop: 0.2,
        sys: { pod: "d" },
      },
      {
        dt: 1735041600,
        dt_txt: "2024-12-24 12:00:00",
        main: { temp: 30, temp_min: 29, temp_max: 31 },
        weather: [{ main: "Rain", description: "light rain" }],
        pop: 0.65,
        sys: { pod: "d" },
      },
      {
        dt: 1735128000,
        dt_txt: "2024-12-25 12:00:00",
        main: { temp: 28, temp_min: 26, temp_max: 29 },
        weather: [{ main: "Clear", description: "clear sky" }],
        pop: 0,
        sys: { pod: "d" },
      },
    ];

    const days = buildDailyForecast(sampleList, 0);
    expect(days).toHaveLength(2);
    expect(days[0].minTemp).toBe(25);
    expect(days[0].maxTemp).toBe(31);
    expect(days[0].rainChance).toBe(65);
    expect(days[0].entries).toHaveLength(2);
  });

  test("generates contextual outfit and safety advice", () => {
    const weather = {
      main: { feels_like: 33, humidity: 82 },
      wind: { speed: 4 },
      weather: [{ main: "Rain" }],
    };
    const advice = getLifestyleAdvice({
      weather,
      unit: "metric",
      rainChance: 70,
      aqi: 4,
      uvIndex: 7,
    });
    expect(advice).toHaveLength(3);
    expect(advice[1].title).toMatch(/Umbrella/i);
    expect(advice[2].title).toMatch(/Air Quality/i);
  });
});
