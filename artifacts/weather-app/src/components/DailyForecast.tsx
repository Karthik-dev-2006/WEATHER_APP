import { motion } from "framer-motion";
import { format } from "date-fns";
import { DailyItem } from "@workspace/api-client-react";
import { AnimatedWeatherIcon } from "./AnimatedWeatherIcon";
import { formatTemp } from "@/lib/utils";

interface DailyForecastProps {
  items: DailyItem[];
}

export function DailyForecast({ items }: DailyForecastProps) {
  // Ensure items is defined before processing
  const safeItems = items || [];
  
  // Extract min/max of the whole week to calculate the range bar width
  const absoluteMin = safeItems.length ? Math.min(...safeItems.map(i => i.tempMin)) : 0;
  const absoluteMax = safeItems.length ? Math.max(...safeItems.map(i => i.tempMax)) : 0;
  const range = absoluteMax - absoluteMin || 1;

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="glass-panel rounded-3xl p-5 w-full"
    >
      <div className="flex items-center gap-2 mb-4 text-white/70 font-medium text-sm border-b border-white/10 pb-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        7-DAY FORECAST
      </div>
      
      <div className="flex flex-col gap-4">
        {safeItems.map((item, index) => {
          const date = new Date(item.dt * 1000);
          const isToday = index === 0;
          
          // Calculate gradient bar position
          const leftPercent = ((item.tempMin - absoluteMin) / range) * 100;
          const widthPercent = ((item.tempMax - item.tempMin) / range) * 100;

          return (
            <div key={item.dt} className="flex items-center justify-between group">
              <span className="w-12 text-white/90 font-medium text-lg">
                {isToday ? "Today" : format(date, "EEE")}
              </span>
              
              <div className="flex flex-col items-center w-12">
                <AnimatedWeatherIcon 
                  condition={item.condition?.main} 
                  className="w-8 h-8 group-hover:scale-110 transition-transform" 
                />
                {item.pop > 0.2 && (
                  <span className="text-[10px] text-blue-300 font-bold mt-1">
                    {Math.round(item.pop * 100)}%
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 flex-1 ml-4 max-w-[200px]">
                <span className="text-white/60 font-medium w-8 text-right">
                  {formatTemp(item.tempMin)}
                </span>
                
                <div className="flex-1 h-1.5 bg-black/30 rounded-full relative overflow-hidden">
                  <div 
                    className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 via-green-400 to-orange-400"
                    style={{ 
                      left: `${leftPercent}%`, 
                      width: `${Math.max(widthPercent, 5)}%` // min width 5% for visibility
                    }}
                  />
                </div>
                
                <span className="text-white font-medium w-8 text-left">
                  {formatTemp(item.tempMax)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
