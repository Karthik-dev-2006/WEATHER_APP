import { useState } from "react";
import { Search, MapPin, Thermometer } from "lucide-react";
import { motion } from "framer-motion";

interface TopBarProps {
  onSearch: (city: string) => void;
  onLocateMe: () => void;
  units: "metric" | "imperial";
  onToggleUnits: () => void;
  isLocating: boolean;
}

export function TopBar({ onSearch, onLocateMe, units, onToggleUnits, isLocating }: TopBarProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setQuery("");
    }
  };

  return (
    <motion.div 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex items-center gap-3 w-full"
    >
      <form onSubmit={handleSubmit} className="flex-1 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a city..."
          className="w-full glass-panel bg-black/20 hover:bg-black/30 focus:bg-black/40 transition-all duration-300 text-white placeholder:text-white/60 rounded-full py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-white/30"
        />
      </form>
      
      <button
        onClick={onLocateMe}
        disabled={isLocating}
        className="shrink-0 p-3 glass-panel rounded-full hover:bg-white/10 active:scale-95 transition-all text-white disabled:opacity-50"
        title="Use my location"
      >
        <MapPin className={`w-5 h-5 ${isLocating ? 'animate-pulse' : ''}`} />
      </button>

      <button
        onClick={onToggleUnits}
        className="shrink-0 flex items-center justify-center w-12 h-12 glass-panel rounded-full hover:bg-white/10 active:scale-95 transition-all text-white font-medium"
        title="Toggle units"
      >
        °{units === 'metric' ? 'C' : 'F'}
      </button>
    </motion.div>
  );
}
