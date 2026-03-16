import { useMemo } from "react";
import { motion } from "framer-motion";

interface WeatherBackgroundProps {
  conditionCode?: string;
  isDay?: boolean;
}

export function WeatherBackground({ conditionCode = "Clear", isDay = true }: WeatherBackgroundProps) {
  const gradient = useMemo(() => {
    const mainCondition = conditionCode.toLowerCase();
    
    if (mainCondition.includes("clear")) {
      return isDay 
        ? "from-[#2980B9] to-[#6DD5FA]" 
        : "from-[#081221] via-[#102441] to-[#1C3A60]";
    }
    if (mainCondition.includes("cloud")) {
      return isDay
        ? "from-[#757F9A] to-[#D7DDE8]"
        : "from-[#2b323c] to-[#4b5563]";
    }
    if (mainCondition.includes("rain") || mainCondition.includes("drizzle")) {
      return "from-[#1a2a3a] to-[#3a5a7a]";
    }
    if (mainCondition.includes("storm") || mainCondition.includes("thunder")) {
      return "from-[#0f172a] via-[#1e1b4b] to-[#312e81]";
    }
    if (mainCondition.includes("snow")) {
      return isDay
        ? "from-[#E0EAFC] to-[#CFDEF3]"
        : "from-[#1e293b] to-[#334155]";
    }
    if (mainCondition.includes("mist") || mainCondition.includes("fog") || mainCondition.includes("haze")) {
      return "from-[#8e9eab] to-[#eef2f3]";
    }
    
    // Default fallback
    return "from-[#2980B9] to-[#6DD5FA]";
  }, [conditionCode, isDay]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
      className={`fixed inset-0 z-0 bg-gradient-to-b ${gradient} transition-colors duration-1000 ease-in-out`}
    >
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" />
    </motion.div>
  );
}
