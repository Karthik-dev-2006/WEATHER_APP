import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  useGetCurrentWeather, 
  useGetForecast, 
  useGetAirQuality 
} from "@workspace/api-client-react";

import { useBrowserLocation } from "@/hooks/use-location";
import { WeatherBackground } from "@/components/WeatherBackground";
import { TopBar } from "@/components/TopBar";
import { CurrentWeather } from "@/components/CurrentWeather";
import { HourlyForecast } from "@/components/HourlyForecast";
import { DailyForecast } from "@/components/DailyForecast";
import { WeatherDetailsGrid } from "@/components/WeatherDetailsGrid";

export default function Home() {
  const { locationState, refreshLocation } = useBrowserLocation();
  
  const [queryParams, setQueryParams] = useState<{ lat?: number, lon?: number, city?: string }>({});
  const [units, setUnits] = useState<"metric" | "imperial">("metric");

  // Sync initial location
  useEffect(() => {
    if (locationState.type === 'success') {
      setQueryParams({ lat: locationState.coords.lat, lon: locationState.coords.lon });
    } else if (locationState.type === 'error') {
      // Fallback if denied
      setQueryParams({ city: "London" });
    }
  }, [locationState]);

  const hasParams = !!(queryParams.city || (queryParams.lat && queryParams.lon));

  const { data: current, isLoading: loadingCurrent, error: errorCurrent } = useGetCurrentWeather(
    { ...queryParams, units },
    { query: { enabled: hasParams, retry: 1 } }
  );

  const { data: forecast, isLoading: loadingForecast } = useGetForecast(
    { ...queryParams, units },
    { query: { enabled: hasParams, retry: 1 } }
  );

  // Use actual coordinates from the current weather response for AQI since AQI endpoint strictly requires lat/lon
  const { data: aqi, isLoading: loadingAqi } = useGetAirQuality(
    { lat: current?.lat || 0, lon: current?.lon || 0 },
    { query: { enabled: !!current?.lat && !!current?.lon, retry: 1 } }
  );

  const handleSearch = (city: string) => {
    setQueryParams({ city });
  };

  const handleLocateMe = () => {
    refreshLocation();
  };

  const handleToggleUnits = () => {
    setUnits(prev => prev === "metric" ? "imperial" : "metric");
  };

  const isLoading = (!hasParams && locationState.type === 'loading') || loadingCurrent || loadingForecast;
  const isError = errorCurrent;

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gray-900">
      <WeatherBackground 
        conditionCode={current?.condition?.main} 
        isDay={current ? current.dt > current.sunrise && current.dt < current.sunset : true} 
      />
      
      <div className="relative z-10 h-screen overflow-y-auto scrollbar-hide">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-24 flex flex-col gap-6">
          
          <TopBar 
            onSearch={handleSearch} 
            onLocateMe={handleLocateMe}
            units={units}
            onToggleUnits={handleToggleUnits}
            isLocating={locationState.type === 'loading'}
          />

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-[60vh] text-white"
              >
                <Loader2 className="w-12 h-12 animate-spin mb-4 text-white/60" />
                <p className="text-white/60 font-medium">Fetching weather data...</p>
              </motion.div>
            ) : isError ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="glass-panel rounded-3xl p-8 text-center text-white mt-10"
              >
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-red-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Unable to Fetch Weather</h3>
                {(errorCurrent as any)?.status === 401 || (errorCurrent as any)?.message?.includes('401') ? (
                  <div>
                    <p className="text-white/70 mb-2">Your OpenWeatherMap API key may still be activating.</p>
                    <p className="text-white/50 text-sm">New API keys can take up to 2 hours to become active. Please try again shortly.</p>
                  </div>
                ) : (
                  <p className="text-white/70">We couldn't find weather data for that location. Please try a different city.</p>
                )}
              </motion.div>
            ) : current && forecast ? (
              <motion.div 
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col gap-6"
              >
                <CurrentWeather data={current} units={units} />
                
                <HourlyForecast 
                  items={forecast.hourly} 
                  sunrise={current.sunrise} 
                  sunset={current.sunset} 
                />
                
                <DailyForecast items={forecast.daily} />
                
                <WeatherDetailsGrid current={current} aqi={aqi} />
              </motion.div>
            ) : null}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
