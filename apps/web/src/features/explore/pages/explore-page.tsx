import { useState, useMemo } from "react";
import {
  Search,
  MapPin,
  Compass,
  Plus,
  Bookmark,
  DollarSign,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  useCities,
  useSavedDestinations,
  useToggleSavedDestination,
} from "@/features/cities/hooks/use-cities";
import { CityDetailModal } from "@/features/cities/components/city-detail-modal";
import { TripFormModal } from "@/features/trips/components/trip-form-modal";
import { useCreateTrip } from "@/features/trips/hooks/use-trips";
import type { CreateTripInput, TripResponse } from "@template/shared";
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

  // Quick Plan Trip modal state
  const [isTripModalOpen, setIsTripModalOpen] = useState(false);
  const [prefilledTrip, setPrefilledTrip] = useState<TripResponse | null>(null);

  const { data: citiesData, isLoading } = useCities({
    search: searchQuery || undefined,
    region: selectedRegion !== "All" ? selectedRegion : undefined,
    limit: 60,
  });

  const { data: savedDestinations = [] } = useSavedDestinations();
  const toggleSavedMutation = useToggleSavedDestination();
  const createTripMutation = useCreateTrip();

  const filteredCities = useMemo(() => {
    let cities = citiesData?.cities ? [...citiesData.cities] : [];

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      cities = cities.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          (c.region && c.region.toLowerCase().includes(q)),
      );
    }

    // Filter by region
    if (selectedRegion !== "All") {
      cities = cities.filter(
        (c) =>
          c.region && c.region.toLowerCase() === selectedRegion.toLowerCase(),
      );
    }

    // Sort
    cities.sort((a, b) => {
      if (sortBy === "popularity") {
        return (b.popularity ?? 0) - (a.popularity ?? 0);
      }
      if (sortBy === "costIndex") {
        return (a.costIndex ?? 0) - (b.costIndex ?? 0);
      }
      return a.name.localeCompare(b.name);
    });

    return cities;
  }, [citiesData, searchQuery, selectedRegion, sortBy]);

  const handleStartTripWithCity = (city: {
    id: string;
    name: string;
    country: string;
    imageUrl?: string | null;
  }) => {
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 7);

    setPrefilledTrip({
      id: "",
      ownerId: "",
      name: `Explore ${city.name} & Beyond`,
      description: `Multi-city discovery starting in ${city.name}, ${city.country}.`,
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

  const handleCreateTripSubmit = async (formData: CreateTripInput) => {
    try {
      await createTripMutation.mutateAsync(formData);
      toast.success("New trip created! Head to Itinerary Builder.");
      setIsTripModalOpen(false);
      setPrefilledTrip(null);
    } catch {
      toast.error("Failed to create trip.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16 w-full">
      {/* Hero Exploration Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#1D2129] p-7 sm:p-9 shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6B3D]/30 bg-[#13181F] px-3.5 py-1 text-xs font-semibold text-[#FF6B3D]">
            <Compass className="size-3.5 text-[#FF6B3D]" />
            <span>Curated Global Destinations</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#F7F8FA] leading-tight">
            Discover Iconic World <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] bg-clip-text text-transparent">
              Cities & Experiences
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#A1A7B3] max-w-2xl leading-relaxed">
            Explore world hubs, browse verified attractions, check cost indices,
            and kickstart your next multi-city journey with zero friction.
          </p>

          {/* Search bar inside hero */}
          <div className="pt-2 max-w-xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4.5 text-[#6E7480]" />
              <Input
                type="text"
                placeholder="Search by city (e.g. Paris, Tokyo, Rome) or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 h-12 text-sm rounded-xl bg-[#13181F] border-white/10 text-[#F7F8FA]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Ambient sunset glow */}
        <div className="absolute -right-20 -bottom-20 size-80 rounded-full bg-[#FF6B3D]/15 blur-3xl pointer-events-none" />
        <div className="absolute right-40 -top-20 size-64 rounded-full bg-[#FFC87A]/10 blur-3xl pointer-events-none" />
      </div>

      {/* Filter and Sorting Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        {/* Region Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {REGION_FILTERS.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedRegion === region
                  ? "bg-gradient-to-r from-[#FF6B3D] to-[#FF6B38] text-white shadow-md shadow-[#FF6B3D]/25 font-bold"
                  : "bg-[#1D2129] border border-white/10 text-[#F7F8FA] hover:border-[#FF6B3D]/40"
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <span className="text-xs sm:text-sm font-semibold text-[#A1A7B3]">
            Sort By:
          </span>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "popularity" | "costIndex" | "name")
            }
            className="rounded-xl border border-white/10 bg-[#1D2129] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#F7F8FA] focus:ring-2 focus:ring-[#FF6B3D]/30 outline-none cursor-pointer"
          >
            <option value="popularity">Most Popular ★</option>
            <option value="costIndex">Cost Index ($ - $$$$)</option>
            <option value="name">Alphabetical (A - Z)</option>
          </select>
        </div>
      </div>

      {/* Destinations Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-[#A1A7B3]">
          <Spinner />
          <p className="text-sm font-medium">
            Discovering world destinations...
          </p>
        </div>
      ) : filteredCities.length === 0 ? (
        <div className="text-center py-20 space-y-4 rounded-2xl border border-white/5 bg-[#1D2129] p-8">
          <MapPin className="size-10 text-[#6E7480] mx-auto" />
          <h3 className="font-heading text-lg font-bold text-[#F7F8FA]">
            No destinations match your criteria
          </h3>
          <p className="text-sm text-[#A1A7B3] max-w-md mx-auto">
            Try resetting your region filter or search term to explore available
            destinations.
          </p>
          <Button
            variant="secondary"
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
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-0 border border-white/5 bg-[#1D2129] shadow-md hover:-translate-y-1 hover:border-[#FF6B3D]/30 transition-all duration-200"
              >
                {/* City Cover Image */}
                <div className="relative h-56 w-full overflow-hidden">
                  <img
                    src={
                      city.imageUrl ||
                      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={city.name}
                    className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-transparent to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <Badge
                      tone="primary"
                      className="backdrop-blur-md font-semibold text-xs px-2.5 py-0.5"
                    >
                      <MapPin className="size-3 mr-1" />
                      {city.country}
                    </Badge>
                    {city.region && (
                      <span className="rounded-full bg-[#0B0D10]/70 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-md border border-white/10">
                        {city.region}
                      </span>
                    )}
                  </div>

                  {/* Bookmark Button */}
                  <button
                    type="button"
                    onClick={() => toggleSavedMutation.mutate(city.id)}
                    className={`absolute top-3.5 right-3.5 flex size-8.5 items-center justify-center rounded-full backdrop-blur-md transition-all cursor-pointer ${
                      isSaved
                        ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/40"
                        : "bg-[#0B0D10]/70 text-white hover:bg-[#0B0D10] border border-white/15"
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
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <h3 className="font-heading text-xl font-bold leading-tight">
                      {city.name}
                    </h3>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <p className="text-xs sm:text-sm text-[#A1A7B3] line-clamp-2 leading-relaxed">
                      {city.description ||
                        `Explore top attractions, cultural sights, and dining in ${city.name}, ${city.country}.`}
                    </p>

                    {/* Meta stats */}
                    <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
                      <span className="flex items-center gap-1.5 font-semibold text-[#F7F8FA]">
                        <DollarSign className="size-3.5 text-[#FF6B3D]" /> Cost:{" "}
                        <span className="text-[#FF6B3D] font-bold">
                          {costLevel}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 font-bold text-[#FFC87A]">
                        <Star className="size-3.5 fill-[#FFC87A]" />
                        {(city.popularity ?? 4.5).toFixed(1)} / 5.0
                      </span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3.5 border-t border-white/5 grid grid-cols-2 gap-2.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedCityForDetail(city.id)}
                      className="w-full text-xs sm:text-sm font-semibold border border-white/15 bg-white/10 text-white hover:bg-white/20 hover:border-white/30 h-9.5"
                    >
                      <span>Explore</span>
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStartTripWithCity(city)}
                      className="w-full text-xs sm:text-sm font-bold shadow-xs h-9.5"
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

      {/* Quick Trip Creation Modal */}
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
