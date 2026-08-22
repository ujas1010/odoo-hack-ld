import { useState, useMemo } from "react";
import {
  X,
  Search,
  MapPin,
  Calendar,
  Sparkles,
  Info,
  Check,
  Globe2,
} from "lucide-react";
import type { CityResponse } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useCities } from "../hooks/use-cities";
import { CityDetailModal } from "./city-detail-modal";
import toast from "react-hot-toast";
import { costTier } from "@/lib/format";

interface CitySearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tripId?: string;
  tripStartDate?: string;
  tripEndDate?: string;
  existingStopCityIds?: string[];
  onAddStop?: (stop: {
    cityId: string;
    arrivalDate: string;
    departureDate: string;
  }) => Promise<void>;
  isAdding?: boolean;
}

const REGIONS = [
  "All",
  "Europe",
  "Asia",
  "North America",
  "South America",
  "Oceania",
];

export function CitySearchDrawer({
  isOpen,
  onClose,
  tripStartDate,
  tripEndDate,
  existingStopCityIds = [],
  onAddStop,
  isAdding = false,
}: CitySearchDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [selectedCity, setSelectedCity] = useState<CityResponse | null>(null);
  const [detailModalCityId, setDetailModalCityId] = useState<string | null>(
    null,
  );

  // Date selection state for adding to trip
  const [arrivalDate, setArrivalDate] = useState(
    tripStartDate ? String(tripStartDate).slice(0, 10) : "",
  );
  const [departureDate, setDepartureDate] = useState(
    tripStartDate ? String(tripStartDate).slice(0, 10) : "",
  );

  const { data: citiesData, isLoading } = useCities({
    search: searchQuery || undefined,
    region: selectedRegion !== "All" ? selectedRegion : undefined,
    limit: 50,
  });

  const filteredCities = useMemo(() => {
    const cities = citiesData?.cities ?? [];
    return cities.filter((city) => {
      const matchesSearch =
        searchQuery === "" ||
        city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        city.country.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion =
        selectedRegion === "All" ||
        (city.region &&
          city.region.toLowerCase() === selectedRegion.toLowerCase());
      return matchesSearch && matchesRegion;
    });
  }, [citiesData?.cities, searchQuery, selectedRegion]);

  if (!isOpen) return null;

  const handleSelectCity = (city: CityResponse) => {
    setSelectedCity(city);
    // Suggest default arrival / departure dates
    if (tripStartDate && !arrivalDate) {
      setArrivalDate(String(tripStartDate).slice(0, 10));
    }
    if (tripStartDate && !departureDate) {
      const nextDay = new Date(tripStartDate);
      nextDay.setDate(nextDay.getDate() + 3);
      const tripEnd = tripEndDate ? new Date(tripEndDate) : nextDay;
      const finalDate = nextDay > tripEnd ? tripEnd : nextDay;
      setDepartureDate(finalDate.toISOString().split("T")[0] || "");
    }
  };

  const handleConfirmAdd = async () => {
    if (!selectedCity) return;
    if (!arrivalDate || !departureDate) {
      toast.error("Please pick arrival and departure dates.");
      return;
    }
    if (arrivalDate > departureDate) {
      toast.error("Arrival date must be on or before departure date.");
      return;
    }

    if (onAddStop) {
      await onAddStop({
        cityId: selectedCity.id,
        arrivalDate,
        departureDate,
      });
      setSelectedCity(null);
      onClose();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
        <div className="relative flex h-full w-full max-w-lg flex-col bg-surface border-l border-white/20 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-5 border-b border-border/50 flex items-center justify-between bg-surface/90 backdrop-blur-md">
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Globe2 className="size-5 text-primary" />
                <span>Add Destination Stop</span>
              </h2>
              <p className="text-xs text-muted-foreground">
                Discover world cities and schedule arrival & departure dates.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-muted-foreground hover:bg-surface-muted transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Search and Filters */}
          <div className="p-4 space-y-3 border-b border-border/40 bg-surface-muted/20">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search city, country, or landmark..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Region Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedRegion === region
                      ? "bg-primary text-white shadow-md shadow-primary/30"
                      : "bg-white/5 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-white/10"
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* Cities List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                <Spinner />
                <p className="text-xs">Searching global catalog...</p>
              </div>
            ) : filteredCities.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <MapPin className="size-10 text-muted-foreground/50 mx-auto" />
                <p className="text-sm font-semibold text-foreground">
                  No destinations found
                </p>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  Try adjusting your search query or region filter.
                </p>
              </div>
            ) : (
              filteredCities.map((city) => {
                const isSelected = selectedCity?.id === city.id;
                const isAlreadyInTrip = existingStopCityIds.includes(city.id);

                return (
                  <div
                    key={city.id}
                    className={`group relative rounded-2xl border transition-all overflow-hidden p-3 flex gap-3.5 cursor-pointer ${
                      isSelected
                        ? "border-primary bg-primary/10 ring-2 ring-primary/40"
                        : "border-border/50 bg-white/5 dark:bg-black/20 hover:border-primary/40 hover:bg-white/10"
                    }`}
                    onClick={() => handleSelectCity(city)}
                  >
                    {/* Thumbnail */}
                    <div className="relative size-20 rounded-xl overflow-hidden shrink-0">
                      <img
                        src={
                          city.imageUrl ||
                          "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=300&q=80"
                        }
                        alt={city.name}
                        className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-primary/60 flex items-center justify-center text-white">
                          <Check className="size-6 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-sm font-bold text-foreground truncate">
                            {city.name}
                          </h4>
                          {isAlreadyInTrip && (
                            <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full shrink-0">
                              Added
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="size-3 text-primary-light" />
                          {city.country} {city.region ? `• ${city.region}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5">
                          <Badge
                            tone="neutral"
                            className="text-[10px] px-1.5 py-0 font-bold"
                          >
                            {costTier(city.costIndex)}
                          </Badge>
                          <span className="text-[11px] text-amber-500 font-semibold">
                            ★ {(city.popularity ?? 4.5).toFixed(1)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailModalCityId(city.id);
                          }}
                          className="text-xs text-primary hover:underline flex items-center gap-0.5"
                        >
                          <Info className="size-3" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Date Picker & Confirmation Form when a city is selected */}
          {selectedCity && (
            <div className="p-4 border-t border-border/60 bg-surface shadow-lg space-y-3.5 animate-slide-up">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                    {selectedCity.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-foreground">
                      Add {selectedCity.name}, {selectedCity.country}
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      Specify stop stay duration
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCity(null)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Change City
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-3" /> Arrival Date
                  </label>
                  <Input
                    type="date"
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    className="h-9 text-xs"
                    min={
                      tripStartDate
                        ? String(tripStartDate).slice(0, 10)
                        : undefined
                    }
                    max={
                      tripEndDate ? String(tripEndDate).slice(0, 10) : undefined
                    }
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-3" /> Departure Date
                  </label>
                  <Input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="h-9 text-xs"
                    min={
                      arrivalDate ||
                      (tripStartDate
                        ? String(tripStartDate).slice(0, 10)
                        : undefined)
                    }
                    max={
                      tripEndDate ? String(tripEndDate).slice(0, 10) : undefined
                    }
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCity(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleConfirmAdd}
                  disabled={isAdding}
                  className="font-semibold shadow-md shadow-primary/30"
                >
                  <Sparkles className="size-3.5 mr-1" />
                  {isAdding ? "Adding..." : "Add Stop to Trip"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* City Detail Modal */}
      <CityDetailModal
        cityId={detailModalCityId}
        isOpen={Boolean(detailModalCityId)}
        onClose={() => setDetailModalCityId(null)}
        onSelectForTrip={(cityId) => {
          const target = filteredCities.find((c) => c.id === cityId);
          if (target) handleSelectCity(target);
        }}
      />
    </>
  );
}
