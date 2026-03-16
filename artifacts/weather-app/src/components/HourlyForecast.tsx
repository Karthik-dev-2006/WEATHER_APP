import { motion } from "framer-motion";
import { format } from "date-fns";
import { HourlyItem } from "@workspace/api-client-react";
import { AnimatedWeatherIcon } from "./AnimatedWeatherIcon";
import { formatTemp } from "@/lib/utils";

interface HourlyForecastProps {
  items: HourlyItem[];
  sunrise: number;
  sunset: number;
}

export function HourlyForecast({ items, sunrise, sunset }: HourlyForecastProps) {
  // Only show next 24 hours
  const displayItems = (items || []).slice(0, 8); // typically 3-hour intervals, 8 items = 24h

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="glass-panel rounded-3xl p-5 w-full"
    >
      <div className="flex items-center gap-2 mb-4 text-white/70 font-medium text-sm border-b border-white/10 pb-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        HOURLY FORECAST
      </div>
      
      <div className="flex overflow-x-auto gap-6 scrollbar-hide snap-x">
        {displayItems.map((item, index) => {
          const date = new Date(item.dt * 1000);
          const isNow = index === 0;
          const isDay = item.dt > sunrise && item.dt < sunset;
          
          return (
            <div key={item.dt} className="flex flex-col items-center gap-3 snap-start min-w-[60px]">
              <span className="text-white/90 font-medium text-sm">
                {isNow ? "Now" : format(date, "h a")}
              </span>
              <AnimatedWeatherIcon 
                condition={item.condition?.main} 
                isDay={isDay}
                className="w-8 h-8"
              />
              <span className="text-white font-semibold text-lg">
                {formatTemp(item.temp)}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
