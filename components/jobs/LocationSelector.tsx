"use client";
import React, { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Check, X, Search } from "lucide-react";
import { City } from "@/lib/supabase/types";

interface LocationSelectorProps {
  cities: City[];
  defaultValue?: string;
  onSelect?: (city: City | null) => void;
}

export default function LocationSelector({ cities, defaultValue = "", onSelect }: LocationSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionSource, setDetectionSource] = useState<"gps" | "ip" | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Set initial default value if provided
  useEffect(() => {
    if (defaultValue) {
      const defaultId = parseInt(defaultValue);
      const match = cities.find((c) => c.id === defaultId);
      if (match) setSelectedCity(match);
    }
  }, [defaultValue, cities]);

  // Handle outside clicks to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter cities based on search input
  const filteredCities = searchQuery.trim() === ""
    ? cities.slice(0, 10) // Show top 10 cities when input is empty
    : cities.filter((city) =>
        city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        city.state.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 15);

  // Geolocation Auto-Detection
  const detectLocation = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDetecting(true);
    setDetectionSource(null);

    // Helper: Match city name with DB entries
    const matchCityInDb = (cityName: string) => {
      const cleanName = cityName.toLowerCase().replace(/[^a-z]/g, "");
      return cities.find((c) => {
        const dbClean = c.name.toLowerCase().replace(/[^a-z]/g, "");
        return dbClean === cleanName || 
               (dbClean === "bangalore" && cleanName === "bengaluru") ||
               (dbClean === "bengaluru" && cleanName === "bangalore") ||
               (dbClean === "delhi" && cleanName === "delhincr") ||
               (dbClean === "delhincr" && cleanName === "delhi");
      });
    };

    // Try HTML5 GPS Geolocation first
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            setDetectionSource("gps");
            const { latitude, longitude } = position.coords;
            // Reverse geocode using standard open API (Nominatim OpenStreetMap)
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`
            );
            const data = await res.json();
            const cityName = data.address?.city || data.address?.town || data.address?.state_district;
            
            if (cityName) {
              const matched = matchCityInDb(cityName);
              if (matched) {
                setSelectedCity(matched);
                setSearchQuery("");
                setIsOpen(false);
                setIsDetecting(false);
                onSelect?.(matched);
                return;
              }
            }
            // If GPS matching failed, fall back to IP
            await fetchIpLocation();
          } catch (err) {
            console.error("GPS Reverse Geocoding failed, trying IP...", err);
            await fetchIpLocation();
          }
        },
        async (error) => {
          console.warn("GPS access denied or failed, trying IP Geolocation...", error);
          await fetchIpLocation();
        },
        { timeout: 8000 }
      );
    } else {
      await fetchIpLocation();
    }
  };

  // Fallback IP Geolocation
  const fetchIpLocation = async () => {
    try {
      setDetectionSource("ip");
      const res = await fetch("https://ipapi.co/json/");
      if (!res.ok) {
        throw new Error(`HTTP error: ${res.status}`);
      }
      const data = await res.json();
      const cityName = data.city;
      
      if (cityName) {
        const matched = cities.find((c) => {
          const dbClean = c.name.toLowerCase().replace(/[^a-z]/g, "");
          const cleanName = cityName.toLowerCase().replace(/[^a-z]/g, "");
          return dbClean === cleanName || 
                 (dbClean === "bangalore" && cleanName === "bengaluru") ||
                 (dbClean === "bengaluru" && cleanName === "bangalore");
        });

        if (matched) {
          setSelectedCity(matched);
          setSearchQuery("");
          setIsOpen(false);
          setIsDetecting(false);
          onSelect?.(matched);
          return;
        }
      }
      
      // Mismatch fallback
      const fallback = cities.find(c => c.slug === "mumbai") || cities[0] || null;
      setSelectedCity(fallback);
      setIsDetecting(false);
      onSelect?.(fallback);
    } catch (err) {
      console.warn("IP Geolocation bypassed/fallback triggered:", err);
      const fallback = cities.find(c => c.slug === "mumbai") || cities[0] || null;
      setSelectedCity(fallback);
      setIsDetecting(false);
      onSelect?.(fallback);
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) => (prev < filteredCities.length - 1 ? prev + 1 : prev));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) => (prev > -1 ? prev - 1 : prev));
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex === -1 && isDetecting === false) {
          // If no item is selected and user presses enter, try to select first matched
          if (filteredCities.length > 0) {
            handleSelectCity(filteredCities[0]);
          }
        } else if (activeIndex >= 0 && activeIndex < filteredCities.length) {
          handleSelectCity(filteredCities[activeIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  const handleSelectCity = (city: City) => {
    setSelectedCity(city);
    setSearchQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
    setDetectionSource(null);
    onSelect?.(city);
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedCity(null);
    setSearchQuery("");
    setDetectionSource(null);
    onSelect?.(null);
  };

  // Auto scroll active item into view
  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.children[activeIndex + 1] as HTMLElement; // +1 to skip Geolocation option
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [activeIndex]);

  return (
    <div ref={wrapperRef} className="relative w-full text-left" onKeyDown={handleKeyDown}>
      {/* Hidden inputs to capture selected ID and submit with native HTML forms */}
      <input type="hidden" name="city" value={selectedCity?.id || ""} />

      {/* Main Trigger Box */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 cursor-pointer rounded-xl bg-white focus-within:ring-2 focus-within:ring-brand-500/10"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MapPin className="h-4.5 w-4.5 text-gray-400 shrink-0" />
          <div className="flex flex-col min-w-0 text-left">
            {selectedCity ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs font-bold text-gray-800 truncate">
                  {selectedCity.name}
                </span>
                {detectionSource && (
                  <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[8px] font-extrabold px-1 py-0.5 rounded-sm shrink-0 uppercase tracking-wide">
                    📍 Auto
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs font-semibold text-gray-400 truncate">
                All Indian Cities
              </span>
            )}
          </div>
        </div>

        {selectedCity ? (
          <button
            type="button"
            onClick={clearSelection}
            className="p-0.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        ) : (
          <span className="text-[10px] text-gray-400 font-bold shrink-0">Select</span>
        )}
      </div>

      {/* Dropdown Drawer */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-white border border-gray-200 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 max-h-80 flex flex-col">
          {/* Search box inside dropdown */}
          <div className="p-3 border-b border-gray-100 flex items-center gap-2 bg-gray-50/50">
            <Search className="h-4 w-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveIndex(-1);
              }}
              placeholder="Type city name (e.g. Mumbai, Delhi)..."
              className="w-full text-xs font-semibold bg-transparent text-gray-800 placeholder-gray-400 focus:outline-hidden"
              autoFocus
            />
          </div>

          <ul ref={listRef} className="overflow-y-auto divide-y divide-gray-50 flex-1">
            {/* 1. Geolocation Auto-detector item */}
            <li>
              <button
                type="button"
                onClick={detectLocation}
                disabled={isDetecting}
                className="w-full flex items-center gap-2.5 px-4 py-3 text-left hover:bg-brand-50/30 text-brand-600 transition-all font-bold text-xs disabled:opacity-60"
              >
                <Navigation className={`h-3.5 w-3.5 ${isDetecting ? "animate-spin text-brand-500" : "fill-brand-100 animate-pulse"}`} />
                <span>
                  {isDetecting 
                    ? `Auto-detecting via ${detectionSource === "gps" ? "GPS" : "IP"}...` 
                    : "Auto-Detect My Current City"}
                </span>
              </button>
            </li>

            {/* Standard "All of India" option */}
            {searchQuery === "" && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCity(null);
                    setIsOpen(false);
                    onSelect?.(null);
                  }}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-gray-650 hover:bg-gray-50"
                >
                  <span>All Indian Cities (Pan India)</span>
                  {!selectedCity && <Check className="h-3.5 w-3.5 text-brand-600" />}
                </button>
              </li>
            )}

            {/* Dynamic filtered matches */}
            {filteredCities.length > 0 ? (
              filteredCities.map((city, idx) => {
                const isSelected = selectedCity?.id === city.id;
                const isActive = activeIndex === idx;

                return (
                  <li key={city.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectCity(city)}
                      className={`w-full flex items-center justify-between px-4 py-3 text-left transition-all ${
                        isSelected 
                          ? "bg-brand-50/40 text-brand-700 font-bold" 
                          : isActive 
                          ? "bg-gray-50 text-gray-900" 
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-xs font-bold">{city.name}</span>
                        <span className="text-[10px] text-gray-400 font-medium">
                          {city.state}
                        </span>
                      </div>
                      {isSelected && <Check className="h-4 w-4 text-brand-600 shrink-0" />}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="p-4 text-center text-xs text-gray-400 font-medium">
                No matching cities found.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
