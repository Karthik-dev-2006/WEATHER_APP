import { motion } from "framer-motion";
import { CurrentWeather as CurrentWeatherType } from "@workspace/api-client-react";
import { AnimatedWeatherIcon } from "./AnimatedWeatherIcon";
import { formatTemp } from "@/lib/utils";

interface CurrentWeatherProps {
  data: CurrentWeatherType;
  units: "metric" | "imperial";
}

export function CurrentWeather({ data }: CurrentWeatherProps) {
  const isDay = data.dt > data.sunrise && data.dt < data.sunset;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex flex-col items-center justify-center text-white py-12"
    >
      <h1 className="text-4xl font-medium tracking-tight text-glow mb-2">{data.city}</h1>
      
      <div className="flex flex-col items-center">
        <div className="text-8xl md:text-[10rem] font-thin tracking-tighter leading-none mb-4 text-glow ml-6">
          {formatTemp(data.temp)}
        </div>
        
        <div className="flex items-center gap-3 text-xl font-medium text-white/90 bg-black/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/10">
          {data.condition && (
            <>
              <AnimatedWeatherIcon condition={data.condition.main} isDay={isDay} className="w-8 h-8" />
              <span className="capitalize">{data.condition.description}</span>
            </>
          )}
        </div>
        
        <div className="flex gap-4 mt-4 text-white/80 font-medium">
          <span>H:{formatTemp(data.tempMax)}</span>
          <span>L:{formatTemp(data.tempMin)}</span>
        </div>
      </div>
    </motion.div>
  );
}
