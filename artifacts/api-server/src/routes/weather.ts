import { Router, type IRouter } from "express";

const router: IRouter = Router();

const API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const UV_URL = "https://api.openweathermap.org/data/3.0";
const AQ_URL = "https://api.openweathermap.org/data/2.5/air_pollution";

async function owmFetch(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenWeatherMap error ${res.status}: ${text}`);
  }
  return res.json() as Promise<any>;
}

async function getCoords(
  lat?: string,
  lon?: string,
  city?: string
): Promise<{ lat: number; lon: number; cityName: string; country: string }> {
  if (lat && lon) {
    const geo = await owmFetch(
      `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
    );
    const place = geo[0] || {};
    return {
      lat: parseFloat(lat),
      lon: parseFloat(lon),
      cityName: place.name || "Unknown",
      country: place.country || "",
    };
  }
  if (city) {
    const geo = await owmFetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
    );
    if (!geo || geo.length === 0) throw new Error("City not found");
    return {
      lat: geo[0].lat,
      lon: geo[0].lon,
      cityName: geo[0].name,
      country: geo[0].country,
    };
  }
  throw new Error("Provide lat/lon or city parameter");
}

router.get("/current", async (req, res) => {
  try {
    if (!API_KEY) {
      res.status(500).json({ error: "OPENWEATHERMAP_API_KEY is not configured" });
      return;
    }
    const { lat, lon, city, units = "metric" } = req.query as Record<string, string>;
    const coords = await getCoords(lat, lon, city);
    const { lat: clat, lon: clon, cityName, country } = coords;

    const current = await owmFetch(
      `${BASE_URL}/weather?lat=${clat}&lon=${clon}&units=${units}&appid=${API_KEY}`
    );

    let uvIndex = 0;
    try {
      const uv = await owmFetch(
        `${UV_URL}/onecall?lat=${clat}&lon=${clon}&exclude=minutely,hourly,daily,alerts&appid=${API_KEY}`
      );
      uvIndex = uv?.current?.uvi ?? 0;
    } catch {
      uvIndex = 0;
    }

    const result = {
      city: cityName,
      country,
      lat: clat,
      lon: clon,
      temp: current.main.temp,
      feelsLike: current.main.feels_like,
      tempMin: current.main.temp_min,
      tempMax: current.main.temp_max,
      humidity: current.main.humidity,
      pressure: current.main.pressure,
      visibility: current.visibility,
      windSpeed: current.wind.speed,
      windDeg: current.wind.deg,
      uvIndex,
      condition: {
        id: current.weather[0].id,
        main: current.weather[0].main,
        description: current.weather[0].description,
        icon: current.weather[0].icon,
      },
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      timezone: current.timezone,
      dt: current.dt,
      units,
    };

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/forecast", async (req, res) => {
  try {
    if (!API_KEY) {
      res.status(500).json({ error: "OPENWEATHERMAP_API_KEY is not configured" });
      return;
    }
    const { lat, lon, city, units = "metric" } = req.query as Record<string, string>;
    const coords = await getCoords(lat, lon, city);
    const { lat: clat, lon: clon, cityName, country } = coords;

    const forecast = await owmFetch(
      `${BASE_URL}/forecast?lat=${clat}&lon=${clon}&units=${units}&cnt=40&appid=${API_KEY}`
    );

    const hourly = forecast.list.slice(0, 24).map((item: any) => ({
      dt: item.dt,
      temp: item.main.temp,
      feelsLike: item.main.feels_like,
      humidity: item.main.humidity,
      windSpeed: item.wind.speed,
      condition: {
        id: item.weather[0].id,
        main: item.weather[0].main,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      },
      pop: item.pop ?? 0,
    }));

    const dailyMap = new Map<string, any>();
    for (const item of forecast.list) {
      const date = new Date(item.dt * 1000);
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
      if (!dailyMap.has(key)) {
        dailyMap.set(key, {
          dt: item.dt,
          tempMin: item.main.temp_min,
          tempMax: item.main.temp_max,
          condition: {
            id: item.weather[0].id,
            main: item.weather[0].main,
            description: item.weather[0].description,
            icon: item.weather[0].icon,
          },
          pop: item.pop ?? 0,
          humidity: item.main.humidity,
          windSpeed: item.wind.speed,
        });
      } else {
        const existing = dailyMap.get(key);
        if (item.main.temp_min < existing.tempMin) existing.tempMin = item.main.temp_min;
        if (item.main.temp_max > existing.tempMax) existing.tempMax = item.main.temp_max;
        if ((item.pop ?? 0) > existing.pop) existing.pop = item.pop ?? 0;
      }
    }

    const daily = Array.from(dailyMap.values()).slice(0, 7);

    res.json({
      city: cityName,
      country,
      hourly,
      daily,
      units,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/air-quality", async (req, res) => {
  try {
    if (!API_KEY) {
      res.status(500).json({ error: "OPENWEATHERMAP_API_KEY is not configured" });
      return;
    }
    const { lat, lon } = req.query as Record<string, string>;
    if (!lat || !lon) {
      res.status(400).json({ error: "lat and lon are required" });
      return;
    }

    const data = await owmFetch(`${AQ_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
    const c = data.list[0].components;

    res.json({
      aqi: data.list[0].main.aqi,
      co: c.co,
      no: c.no,
      no2: c.no2,
      o3: c.o3,
      so2: c.so2,
      pm2_5: c.pm2_5,
      pm10: c.pm10,
      nh3: c.nh3,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
