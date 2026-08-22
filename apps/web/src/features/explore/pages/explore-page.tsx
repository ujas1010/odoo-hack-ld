import { useState, useMemo } from "react";
import {
  Search,
  MapPin,
  Star,
  Bookmark,
  Compass,
  DollarSign,
  Plus,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  useCities,
  useSavedDestinations,
  useToggleSavedDestination,
} from "../../cities/hooks/use-cities";
import { CityDetailModal } from "../../cities/components/city-detail-modal";
import { TripFormModal } from "../../trips/components/trip-form-modal";
import { useCreateTrip } from "../../trips/hooks/use-trips";
import type {
  CityResponse,
  CreateTripInput,
  TripResponse,
} from "@template/shared";
import toast from "react-hot-toast";
import { costTier } from "@/lib/format";

const REGION_FILTERS = [
  "All",
  "Europe",
  "Asia",
  "North America",
  "South America",
  "Oceania",
];

export function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [sortBy, setSortBy] = useState<"popularity" | "costIndex" | "name">(
    "popularity",
  );
  const [selectedCityForDetail, setSelectedCityForDetail] = useState<
    string | null
  >(null);

  // Instant trip creation from city
  const [isTripModalOpen, setIsTripModalOpen] = useState(false);
  const [prefilledTrip, setPrefilledTrip] = useState<TripResponse | null>(null);

  const { data: citiesData, isLoading } = useCities({
    search: searchQuery || undefined,
    region: selectedRegion !== "All" ? selectedRegion : undefined,
    sortBy,
    limit: 50,
  });

  const { data: savedDestinations = [] } = useSavedDestinations();
  const toggleSavedMutation = useToggleSavedDestination();
  const createTripMutation = useCreateTrip();

  const filteredCities = useMemo(() => {
    const cities = citiesData?.cities ?? [];
    return cities.filter((city) => {
      const matchQuery =
        searchQuery === "" ||
        city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        city.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (city.description &&
          city.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchRegion =
        selectedRegion === "All" ||
        (city.region &&
          city.region.toLowerCase() === selectedRegion.toLowerCase());
      return matchQuery && matchRegion;
    });
  }, [citiesData?.cities, searchQuery, selectedRegion]);

  const handleStartTripWithCity = (city: CityResponse) => {
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 7);

    setPrefilledTrip({
      id: "",
      ownerId: "",
      name: `Journey to ${city.name} & Beyond`,
      description: `Exploring iconic sights and experiences in ${city.name}, ${city.country}.`,
      coverImageUrl: city.imageUrl || null,
      startDate: start.toISOString().split("T")[0]!,
      endDate: end.toISOString().split("T")[0]!,
      visibility: "private",
      shareSlug: null,
      createdAt: start.toISOString(),
      updatedAt: start.toISOString(),
    });

    setIsTripModalOpen(true);
  };

  const handleCreateTripSubmit = async (data: CreateTripInput) => {
    try {
      await createTripMutation.mutateAsync(data);
      toast.success("New trip created! Head to My Trips or Itinerary Builder.");
      setIsTripModalOpen(false);
    } catch {
      toast.error("Failed to create trip.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Exploration Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-r from-primary/30 via-secondary/20 to-primary-light/20 p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-light/30 bg-primary/20 px-3.5 py-1 text-xs font-semibold text-primary backdrop-blur-md dark:text-primary-light">
            <Compass className="size-3.5 animate-spin text-primary-light" />
            <span>Curated Global Destinations</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground leading-tight">
            Discover Iconic World <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-primary via-secondary to-primary-light bg-clip-text text-transparent">
              Cities & Experiences
            </span>
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
            Explore 12+ world hubs, browse 60+ verified activities, check cost
            indices, and kickstart your next multi-city journey with zero
            friction.
          </p>

          {/* Search bar inside hero */}
          <div className="pt-2 max-w-xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by city (e.g. Paris, Tokyo, Kyoto) or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-sm rounded-2xl bg-surface/90 shadow-lg border-white/30 backdrop-blur-md"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-20 -bottom-20 size-96 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="absolute right-40 -top-20 size-80 rounded-full bg-secondary/20 blur-3xl pointer-events-none" />
      </div>

      {/* Filter and Sorting Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        {/* Region Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full scrollbar-none">
          {REGION_FILTERS.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                selectedRegion === region
                  ? "bg-primary text-white shadow-lg shadow-primary/30"
                  : "bg-surface-card border border-border/50 text-muted-foreground hover:text-foreground hover:bg-white/10"
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <span className="text-xs font-semibold text-muted-foreground">
            Sort By:
          </span>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "popularity" | "costIndex" | "name")
            }
            className="rounded-xl border border-border/60 bg-surface px-3 py-1.5 text-xs font-medium text-foreground focus:ring-2 focus:ring-primary/20 outline-none"
          >
            <option value="popularity">Most Popular ★</option>
            <option value="costIndex">Cost Index ($ - $$$$)</option>
            <option value="name">Alphabetical (A - Z)</option>
          </select>
        </div>
      </div>

      {/* Destinations Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
          <Spinner />
          <p className="text-sm font-medium">
            Discovering world destinations...
          </p>
        </div>
      ) : filteredCities.length === 0 ? (
        <div className="text-center py-20 space-y-4 surface-card p-8 rounded-3xl">
          <MapPin className="size-12 text-muted-foreground/40 mx-auto" />
          <h3 className="text-lg font-bold text-foreground">
            No destinations match your criteria
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Try resetting your region filter or search term to explore available
            destinations.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setSelectedRegion("All");
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCities.map((city) => {
            const isSaved = savedDestinations.includes(city.id);
            const costLevel = costTier(city.costIndex);

            return (
              <Card
                key={city.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl p-0 border border-white/20 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300"
              >
                {/* City Cover Image */}
                <div className="relative h-52 w-full overflow-hidden">
                  <img
                    src={
                      city.imageUrl ||
                      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={city.name}
                    className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <Badge tone="primary" className="backdrop-blur-md">
                      <MapPin className="size-3 mr-1" />
                      {city.country}
                    </Badge>
                    {city.region && (
                      <span className="rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
                        {city.region}
                      </span>
                    )}
                  </div>

                  {/* Bookmark Button */}
                  <button
                    type="button"
                    onClick={() => toggleSavedMutation.mutate(city.id)}
                    className={`absolute top-3.5 right-3.5 flex size-9 items-center justify-center rounded-full backdrop-blur-md transition-all ${
                      isSaved
                        ? "bg-rose-500 text-white shadow-lg shadow-rose-500/40"
                        : "bg-black/50 text-white hover:bg-black/80"
                    }`}
                    title={
                      isSaved ? "Remove from bookmarks" : "Save destination"
                    }
                  >
                    <Bookmark
                      className={`size-4 ${isSaved ? "fill-white" : ""}`}
                    />
                  </button>

                  {/* Bottom Image Overlay Text */}
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h3 className="text-xl font-bold leading-tight drop-shadow-md">
                      {city.name}
                    </h3>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {city.description ||
                        `Explore top attractions, cultural sights, and dining in ${city.name}, ${city.country}.`}
                    </p>

                    {/* Meta stats */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="flex items-center gap-1 font-semibold text-foreground">
                        <DollarSign className="size-3.5 text-primary" /> Cost
                        Tier:{" "}
                        <span className="text-primary font-bold">
                          {costLevel}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="size-3.5 fill-amber-500" />
                        {(city.popularity ?? 4.5).toFixed(1)} / 5.0
                      </span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 border-t border-border/40 grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCityForDetail(city.id)}
                      className="w-full text-xs font-semibold"
                    >
                      <span>Explore</span>
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStartTripWithCity(city)}
                      className="w-full text-xs font-semibold shadow-md shadow-primary/25"
                    >
                      <Plus className="size-3.5 mr-1" />
                      <span>Plan Trip</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* City Detail Modal */}
      <CityDetailModal
        cityId={selectedCityForDetail}
        isOpen={Boolean(selectedCityForDetail)}
        onClose={() => setSelectedCityForDetail(null)}
        onSelectForTrip={(cityId) => {
          const target = filteredCities.find((c) => c.id === cityId);
          if (target) handleStartTripWithCity(target);
        }}
      />

      {/* Trip Creation Modal */}
      <TripFormModal
        isOpen={isTripModalOpen}
        onClose={() => {
          setIsTripModalOpen(false);
          setPrefilledTrip(null);
        }}
        onSubmit={handleCreateTripSubmit}
        initialData={prefilledTrip}
        isLoading={createTripMutation.isPending}
      />
    </div>
  );
}
