import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTemp(temp: number): string {
  return `${Math.round(temp)}°`;
}

export function getAqiLabel(aqi: number): { label: string; color: string; desc: string } {
  switch (aqi) {
    case 1: return { label: "Good", color: "text-green-400", desc: "Air quality is considered satisfactory." };
    case 2: return { label: "Fair", color: "text-yellow-400", desc: "Air quality is acceptable." };
    case 3: return { label: "Moderate", color: "text-orange-400", desc: "Members of sensitive groups may experience health effects." };
    case 4: return { label: "Poor", color: "text-red-400", desc: "Everyone may begin to experience health effects." };
    case 5: return { label: "Very Poor", color: "text-purple-400", desc: "Health warnings of emergency conditions." };
    default: return { label: "Unknown", color: "text-gray-400", desc: "Air quality data is unavailable." };
  }
}
