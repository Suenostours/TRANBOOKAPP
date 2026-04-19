/// <reference types="@types/google.maps" />
import { useEffect, useRef, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { MapPin, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const API_KEY = import.meta.env.VITE_FRONTEND_FORGE_API_KEY;
const FORGE_BASE_URL = import.meta.env.VITE_FRONTEND_FORGE_API_URL || "https://forge.butterfly-effect.dev";
const MAPS_PROXY_URL = `${FORGE_BASE_URL}/v1/maps/proxy`;

// Ensure Google Maps script is loaded once
let scriptLoaded = false;
let scriptLoading: Promise<void> | null = null;

function ensureGoogleMaps(): Promise<void> {
  if (scriptLoaded && window.google?.maps) return Promise.resolve();
  if (scriptLoading) return scriptLoading;
  scriptLoading = new Promise((resolve, reject) => {
    if (window.google?.maps) { scriptLoaded = true; resolve(); return; }
    const script = document.createElement("script");
    script.src = `${MAPS_PROXY_URL}/maps/api/js?key=${API_KEY}&v=weekly&libraries=places`;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => { scriptLoaded = true; resolve(); };
    script.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(script);
  });
  return scriptLoading;
}

interface PlacesAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  icon?: boolean;
  restrictToMorocco?: boolean;
  types?: string[];
}

interface Prediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export default function PlacesAutocomplete({
  value,
  onChange,
  placeholder = "Enter a city...",
  className,
  icon = true,
  restrictToMorocco = true,
  types = ["(cities)"],
}: PlacesAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const autocompleteService = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Initialize Google Maps
  useEffect(() => {
    ensureGoogleMaps().then(() => {
      autocompleteService.current = new google.maps.places.AutocompleteService();
      setIsReady(true);
    }).catch(console.error);
  }, []);

  // Sync external value
  useEffect(() => { setInputValue(value); }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchPredictions = useCallback((input: string) => {
    if (!autocompleteService.current || input.length < 2) {
      setPredictions([]);
      setIsOpen(false);
      return;
    }
    setIsLoading(true);
    const request: any = { input, types };
    if (restrictToMorocco) {
      request.componentRestrictions = { country: "ma" };
    }
    autocompleteService.current.getPlacePredictions(request, (results: any, status: any) => {
      setIsLoading(false);
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        setPredictions(results.map((r: any) => ({
          placeId: r.place_id,
          description: r.description,
          mainText: r.structured_formatting.main_text,
          secondaryText: r.structured_formatting.secondary_text || "",
        })));
        setIsOpen(true);
      } else {
        setPredictions([]);
        setIsOpen(false);
      }
    });
  }, [restrictToMorocco, types]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => fetchPredictions(val), 300);
  };

  const handleSelect = (prediction: Prediction) => {
    // Extract just the city name (main text)
    const cityName = prediction.mainText;
    setInputValue(cityName);
    onChange(cityName);
    setPredictions([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    setInputValue("");
    onChange("");
    setPredictions([]);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        {icon && (
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        )}
        <Input
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => { if (predictions.length > 0) setIsOpen(true); }}
          placeholder={placeholder}
          className={cn(icon ? "pl-9" : "", "pr-8", className)}
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
        )}
        {!isLoading && inputValue && (
          <button onClick={handleClear} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && predictions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-border rounded-xl shadow-lg overflow-hidden">
          {predictions.map((p) => (
            <button
              key={p.placeId}
              onClick={() => handleSelect(p)}
              className="w-full flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-left"
            >
              <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">{p.mainText}</p>
                {p.secondaryText && (
                  <p className="text-xs text-muted-foreground">{p.secondaryText}</p>
                )}
              </div>
            </button>
          ))}
          <div className="px-4 py-2 border-t bg-muted/20">
            <p className="text-[10px] text-muted-foreground">Powered by Google Maps</p>
          </div>
        </div>
      )}
    </div>
  );
}
