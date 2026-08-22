import { useState } from "react";
import { X, Search, MapPin, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useCities } from "../hooks/use-itinerary";
import type { CityResponse, AddStopInput } from "@template/shared";
import toast from "react-hot-toast";

interface CitySearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStop: (data: AddStopInput) => Promise<void>;
  tripStartDate: string;
  tripEndDate: string;
  isLoading?: boolean;
}

export function CitySearchDrawer({
  isOpen,
  onClose,
  onAddStop,
  tripStartDate,
  tripEndDate,
  isLoading,
}: CitySearchDrawerProps) {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityResponse | null>(null);
  const [arrivalDate, setArrivalDate] = useState(tripStartDate.slice(0, 10));
  const [departureDate, setDepartureDate] = useState(tripEndDate.slice(0, 10));

  const { data: cities, isPending } = useCities({ search });

  if (!isOpen) return null;

  const handleSelectCity = (city: CityResponse) => {
    setSelectedCity(city);
  };

  const handleConfirmAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCity) {
      toast.error("Please select a destination city.");
      return;
    }
    if (arrivalDate > departureDate) {
      toast.error("Arrival date must be on or before departure date.");
      return;
    }

    await onAddStop({
      cityId: selectedCity.id,
      arrivalDate,
      departureDate,
    });
    setSelectedCity(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md h-full bg-surface border-l border-white/20 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Add Destination Stop
              </h3>
              <p className="text-xs text-muted-foreground">
                Search global cities and set your stay dates.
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

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              placeholder="Search cities (e.g. Paris, Tokyo, Rome)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs"
            />
          </div>

          {/* City Selection Grid */}
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {isPending ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : cities && cities.length > 0 ? (
              cities.map((city) => (
                <div
                  key={city.id}
                  onClick={() => handleSelectCity(city)}
                  className={`group flex items-center justify-between gap-3 rounded-2xl border p-3 cursor-pointer transition-all ${
                    selectedCity?.id === city.id
                      ? "border-primary bg-primary/10 shadow-md ring-2 ring-primary/30"
                      : "border-border bg-surface-muted/40 hover:bg-surface-muted"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        city.imageUrl ||
                        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=200&q=80"
                      }
                      alt={city.name}
                      className="size-12 rounded-xl object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-foreground">
                        {city.name}
                      </h4>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="size-3 text-primary" />{" "}
                        {city.country}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    {city.popularity && (
                      <span className="text-[11px] font-semibold text-amber-400 flex items-center gap-0.5 justify-end">
                        <Star className="size-3 fill-amber-400" />{" "}
                        {city.popularity}%
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground">
                      Cost: {"$".repeat(city.costIndex || 2)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-center text-muted-foreground py-6">
                No cities found. Try a different search term.
              </p>
            )}
          </div>

          {/* Stay Date Configuration Form if City is selected */}
          {selectedCity && (
            <form
              onSubmit={handleConfirmAdd}
              className="space-y-4 pt-4 border-t border-border/50"
            >
              <div className="rounded-xl bg-primary/10 p-3 flex items-center gap-3">
                <MapPin className="size-5 text-primary shrink-0" />
                <div>
                  <p className="text-xs font-bold text-primary">
                    Selected Destination
                  </p>
                  <p className="text-sm font-extrabold text-foreground">
                    {selectedCity.name}, {selectedCity.country}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Arrival Date
                  </label>
                  <Input
                    type="date"
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Departure Date
                  </label>
                  <Input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full font-semibold shadow-lg shadow-primary/25"
              >
                <Plus className="size-4 mr-1" />
                {isLoading ? "Adding Stop..." : "Add to Itinerary Route"}
              </Button>
            </form>
          )}
        </div>

        <div className="pt-4 border-t border-border/50">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full text-xs"
          >
            Close Drawer
          </Button>
        </div>
      </div>
    </div>
  );
}
