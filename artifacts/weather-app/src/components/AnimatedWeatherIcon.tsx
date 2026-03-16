import { 
  Sun, Moon, Cloud, CloudRain, CloudSnow, 
  CloudLightning, CloudDrizzle, CloudFog 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedWeatherIconProps {
  condition: string;
  isDay?: boolean;
  className?: string;
}

export function AnimatedWeatherIcon({ condition, isDay = true, className }: AnimatedWeatherIconProps) {
  const main = condition.toLowerCase();

  if (main.includes("clear")) {
    return isDay ? (
      <Sun className={cn("text-yellow-400 animate-pulse-soft fill-yellow-400/50", className)} strokeWidth={1.5} />
    ) : (
      <Moon className={cn("text-blue-200 animate-float fill-blue-200/50", className)} strokeWidth={1.5} />
    );
  }

  if (main.includes("cloud")) {
    return (
      <Cloud className={cn("text-white/90 animate-drift fill-white/30", className)} strokeWidth={1.5} />
    );
  }

  if (main.includes("rain")) {
    return (
      <div className={cn("relative flex items-center justify-center", className)}>
        <CloudRain className="text-blue-300 animate-float absolute fill-blue-300/30" strokeWidth={1.5} />
      </div>
    );
  }

  if (main.includes("drizzle")) {
    return (
      <CloudDrizzle className={cn("text-blue-200 animate-drift", className)} strokeWidth={1.5} />
    );
  }

  if (main.includes("thunder") || main.includes("storm")) {
    return (
      <CloudLightning className={cn("text-indigo-300 animate-pulse", className)} strokeWidth={1.5} />
    );
  }

  if (main.includes("snow")) {
    return (
      <CloudSnow className={cn("text-white animate-float", className)} strokeWidth={1.5} />
    );
  }

  if (main.includes("mist") || main.includes("fog") || main.includes("haze")) {
    return (
      <CloudFog className={cn("text-gray-300 animate-drift", className)} strokeWidth={1.5} />
    );
  }

  // Default
  return <Sun className={cn("text-yellow-400 animate-pulse-soft", className)} strokeWidth={1.5} />
}
