import { motion } from "framer-motion";
import { Wind, Droplets, Sun, Eye, Thermometer, Gauge } from "lucide-react";
import { CurrentWeather, AirQuality } from "@workspace/api-client-react";
import { formatTemp, getAqiLabel } from "@/lib/utils";

interface WeatherDetailsGridProps {
  current: CurrentWeather;
  aqi?: AirQuality;
}

function DetailCard({ title, icon: Icon, value, desc, delay }: any) {
  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay }}
      className="glass-panel rounded-3xl p-5 flex flex-col justify-between aspect-square hover:bg-white/5 transition-colors"
    >
      <div className="flex items-center gap-2 text-white/70 font-medium text-sm">
        <Icon className="w-4 h-4" />
        <span className="uppercase tracking-wider">{title}</span>
      </div>
      
      <div className="mt-2">
        <div className="text-3xl font-medium text-white mb-1">{value}</div>
        <div className="text-sm text-white/60 leading-tight">{desc}</div>
      </div>
    </motion.div>
  );
}

export function WeatherDetailsGrid({ current, aqi }: WeatherDetailsGridProps) {
  const aqiInfo = aqi ? getAqiLabel(aqi.aqi) : null;

  return (
    <div className="grid grid-cols-2 gap-4">
      {aqiInfo && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="col-span-2 glass-panel rounded-3xl p-5"
        >
          <div className="flex items-center gap-2 mb-3 text-white/70 font-medium text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
            AIR QUALITY
          </div>
          <div className="flex flex-col gap-1">
            <div className="text-3xl font-medium text-white">
              {aqi.aqi} - <span className={aqiInfo.color}>{aqiInfo.label}</span>
            </div>
            <p className="text-white/60 text-sm mt-1">{aqiInfo.desc}</p>
          </div>
        </motion.div>
      )}

      <DetailCard 
        title="Wind" 
        icon={Wind} 
        value={`${Math.round(current.windSpeed)} ${current.units === 'metric' ? 'km/h' : 'mph'}`}
        desc={`Direction: ${current.windDeg}°`}
        delay={0.45}
      />
      
      <DetailCard 
        title="Feels Like" 
        icon={Thermometer} 
        value={formatTemp(current.feelsLike)}
        desc={current.feelsLike > current.temp ? "Humidity is making it feel warmer." : "Wind is making it feel cooler."}
        delay={0.5}
      />
      
      <DetailCard 
        title="Humidity" 
        icon={Droplets} 
        value={`${current.humidity}%`}
        desc="The dew point is right now."
        delay={0.55}
      />
      
      <DetailCard 
        title="UV Index" 
        icon={Sun} 
        value={current.uvIndex}
        desc={current.uvIndex > 5 ? "Use sun protection." : "Low risk."}
        delay={0.6}
      />
      
      <DetailCard 
        title="Visibility" 
        icon={Eye} 
        value={`${Math.round(current.visibility / 1000)} km`}
        desc={current.visibility < 5000 ? "Visibility is low." : "It's clear right now."}
        delay={0.65}
      />
      
      <DetailCard 
        title="Pressure" 
        icon={Gauge} 
        value={`${current.pressure} hPa`}
        desc="Atmospheric pressure."
        delay={0.7}
      />
    </div>
  );
}
