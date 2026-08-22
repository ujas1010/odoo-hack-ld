import { useState } from "react";
import { Link } from "react-router-dom";
import { webRoutes } from "@/config/routes";
import {
  Calendar,
  ArrowRight,
  Plane,
  RefreshCw,
  Plus,
  Compass,
  Briefcase,
  Bookmark,
  DollarSign,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary";
import { TripFormModal } from "@/features/trips/components/trip-form-modal";
import { useCreateTrip } from "@/features/trips/hooks/use-trips";
import { useAuthStore } from "@/stores/auth-store";
import type { CreateTripInput, TripResponse } from "@template/shared";
import toast from "react-hot-toast";
import { formatINR } from "@/lib/format";

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isPending, isError, error, isFetching, refetch } =
    useDashboardSummary();

  const [isTripModalOpen, setIsTripModalOpen] = useState(false);
  const [prefilledTrip, setPrefilledTrip] = useState<TripResponse | null>(null);

  const createTripMutation = useCreateTrip();

  const handleStartTripWithCity = (city: {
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

  if (isPending) {
    return (
      <section className="flex min-h-96 items-center justify-center">
        <Spinner size="lg" />
      </section>
    );
  }

  if (isError || !data) {
    return (
      <Card className="flex flex-col items-start gap-4 p-8 rounded-2xl border border-white/5 bg-[#1D2129]">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#F7F8FA]">
            Could not load dashboard data
          </h2>
          <p className="mt-1 text-sm text-[#A1A7B3]">
            {(error as { message?: string })?.message ??
              "An error occurred while fetching your workspace snapshot."}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={() => refetch()}>
          <RefreshCw className="size-4 mr-1.5 text-[#FF6B3D]" />
          <span>Retry Connection</span>
        </Button>
      </Card>
    );
  }

  const { stats, recentTrips, popularDestinations } = data;
  const nextTrip =
    recentTrips && recentTrips.length > 0 ? recentTrips[0] : null;

  return (
    <div className="space-y-10 animate-fade-in pb-16 w-full">
      {/* Top Greeting & Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F7F8FA]">
            Welcome back, {user?.name?.split(" ")[0] || "Alex"}! 👋
          </h1>
          <p className="text-sm sm:text-base text-[#A1A7B3] mt-1">
            Here's your travel overview and live itinerary analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh dashboard stats"
            className="border-white/10 bg-[#13181F] text-[#F7F8FA] px-4"
          >
            <RefreshCw
              className={
                isFetching
                  ? "size-4 animate-spin text-[#FF6B3D]"
                  : "size-4 text-[#FF6B3D]"
              }
            />
            <span className="hidden sm:inline ml-1.5 text-sm font-semibold">
              Sync
            </span>
          </Button>

          <Button
            size="md"
            onClick={() => {
              setPrefilledTrip(null);
              setIsTripModalOpen(true);
            }}
            className="font-bold shadow-md shadow-[#FF6B3D]/25 px-5 text-sm sm:text-base"
          >
            <Plus className="size-4.5 mr-1.5" />
            <span>+ New Journey</span>
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Trips */}
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#A1A7B3]">
              Total Trips
            </span>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#FF6B3D]/10 text-[#FF6B3D]">
              <Briefcase className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F7F8FA] tracking-tight">
              {String(stats?.totalTrips ?? 0).padStart(2, "0")}
            </span>
            <p className="text-xs sm:text-sm text-[#FF6B3D] font-semibold mt-1.5">
              {stats?.upcomingTrips ?? 0} upcoming
            </p>
          </div>
        </Card>

        {/* Destinations Saved */}
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#A1A7B3]">
              Destinations Saved
            </span>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#FF6B38]/10 text-[#FF6B38]">
              <Bookmark className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F7F8FA] tracking-tight">
              {String(stats?.savedDestinationsCount ?? 16).padStart(2, "0")}
            </span>
            <p className="text-xs sm:text-sm text-[#A1A7B3] font-medium mt-1.5">
              {popularDestinations?.length ?? 12} in catalog
            </p>
          </div>
        </Card>

        {/* Estimated Budget */}
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#A1A7B3]">
              Estimated Budget
            </span>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#FFC87A]/10 text-[#FFC87A]">
              <DollarSign className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#F7F8FA] tracking-tight">
              {formatINR(stats?.totalBudget ?? 14680)}
            </span>
            <p className="text-xs sm:text-sm text-[#A1A7B3] font-medium mt-1.5">
              Across all trips
            </p>
          </div>
        </Card>

        {/* Explore Status */}
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FFC87A]/30 transition-all duration-200 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#A1A7B3]">
              Explore Status
            </span>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#FFC87A]/15 text-[#FFC87A]">
              <Star className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#FFC87A] tracking-tight">
              Adventurer
            </span>
            <p className="text-xs sm:text-sm text-[#A1A7B3] font-medium mt-1.5">
              Keep exploring!
            </p>
          </div>
        </Card>
      </div>

      {/* Grid: Upcoming Trip Hero Card + Route Overview Visualization */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upcoming Trip Section */}
        <div className="lg:col-span-7 space-y-3.5 flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-[#F7F8FA]">
              Upcoming Trip
            </h3>
            {nextTrip && (
              <Link
                to={`/app/trips/${nextTrip.id}/builder`}
                className="text-xs sm:text-sm font-semibold text-[#FF6B3D] hover:underline flex items-center gap-1"
              >
                <span>View details</span>
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>

          {nextTrip ? (
            <Card className="p-0 border border-white/5 bg-[#1D2129] rounded-2xl overflow-hidden shadow-lg group hover:border-[#FF6B3D]/30 transition-all duration-200 flex-1 flex flex-col justify-between">
              <div className="grid sm:grid-cols-12 h-full">
                {/* Image */}
                <div className="relative min-h-[220px] sm:min-h-full sm:col-span-5 overflow-hidden">
                  <img
                    src={
                      nextTrip.coverImageUrl ||
                      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={nextTrip.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#1D2129]" />
                  <div className="absolute top-3.5 left-3.5">
                    <Badge
                      tone="coral"
                      className="font-bold shadow-md text-xs px-2.5 py-1"
                    >
                      Next Adventure
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#FF6B3D] uppercase tracking-wider">
                      <Calendar className="size-4" />
                      <span>
                        {String(nextTrip.startDate).slice(0, 10)} →{" "}
                        {String(nextTrip.endDate).slice(0, 10)}
                      </span>
                    </div>

                    <h4 className="font-heading text-xl sm:text-2xl font-bold text-[#F7F8FA] line-clamp-1">
                      {nextTrip.name}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#A1A7B3] line-clamp-2 leading-relaxed">
                      {`Curated multi-stop journey across ${nextTrip.stopsCount} world cities.`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[#A1A7B3]">
                      <span>{nextTrip.stopsCount} Cities</span>
                      <span>•</span>
                      <span>{nextTrip.activitiesCount} Activities</span>
                    </div>

                    <Link to={`/app/trips/${nextTrip.id}/builder`}>
                      <Button
                        size="sm"
                        className="h-9 px-4 text-xs sm:text-sm font-bold"
                      >
                        <span>View Details</span>
                        <ArrowRight className="size-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-10 text-center space-y-4 rounded-2xl border-dashed border-white/10 bg-[#1D2129] flex-1 flex flex-col items-center justify-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-[#FF6B3D]/10 text-[#FF6B3D]">
                <Plane className="size-7" />
              </div>
              <div>
                <h4 className="font-heading text-lg font-bold text-[#F7F8FA]">
                  No upcoming trips yet
                </h4>
                <p className="text-xs sm:text-sm text-[#A1A7B3] mt-1">
                  Plan your first journey and schedule curated stops.
                </p>
              </div>
              <Button
                size="md"
                onClick={() => {
                  setPrefilledTrip(null);
                  setIsTripModalOpen(true);
                }}
                className="font-bold text-xs sm:text-sm"
              >
                <Plus className="size-4 mr-1.5" /> Create Trip
              </Button>
            </Card>
          )}
        </div>

        {/* Route Overview Section */}
        <div className="lg:col-span-5 space-y-3.5 flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-[#F7F8FA]">
              Your Route Overview
            </h3>
            <span className="text-xs sm:text-sm text-[#A1A7B3] font-medium">
              Live Track
            </span>
          </div>

          <Card className="p-6 sm:p-7 border border-white/5 bg-[#1D2129] rounded-2xl flex-1 min-h-[260px] flex flex-col justify-between relative overflow-hidden shadow-lg">
            {/* Ambient Map Grid Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#FF6B3D_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="flex items-center justify-between text-xs sm:text-sm text-[#A1A7B3] z-10">
              <span className="font-bold text-[#F7F8FA] text-sm sm:text-base">
                Mediterranean Explorer
              </span>
              <span className="text-[#FF6B3D] font-bold">In Progress</span>
            </div>

            {/* SVG Visual Route Line */}
            <div className="relative py-5 z-10">
              <svg className="w-full h-24" viewBox="0 0 360 80" fill="none">
                {/* Dotted path */}
                <path
                  d="M 20 40 Q 90 10, 160 35 T 280 45 T 340 65"
                  stroke="#FF6B3D"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                />

                {/* Glowing Nodes */}
                <circle
                  cx="20"
                  cy="40"
                  r="5"
                  fill="#FF6B3D"
                  className="animate-ping"
                />
                <circle cx="20" cy="40" r="5" fill="#FF6B3D" />

                <circle cx="120" cy="22" r="4.5" fill="#FFC87A" />
                <circle cx="200" cy="40" r="4.5" fill="#FF6B38" />
                <circle cx="280" cy="45" r="5" fill="#FF6B3D" />
                <circle cx="340" cy="65" r="5" fill="#FF6B38" />
              </svg>

              {/* Waypoint Labels */}
              <div className="flex justify-between items-center text-xs font-bold text-[#A1A7B3] -mt-1 px-1">
                <span className="text-[#FF6B3D]">Rome</span>
                <span>Athens</span>
                <span className="text-[#FFC87A]">Santorini</span>
                <span>Crete</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm pt-3 border-t border-white/5 z-10">
              <span className="text-[#A1A7B3] flex items-center gap-1.5">
                <Plane className="size-3.5 text-[#FF6B3D]" /> 4 Waypoints Active
              </span>
              <Link
                to="/app/explore"
                className="font-bold text-[#FF6B3D] hover:underline"
              >
                Expand Route →
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Popular World Destinations Grid */}
      {popularDestinations && popularDestinations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-xl font-bold text-[#F7F8FA]">
                Explore Popular Destinations
              </h3>
              <p className="text-xs sm:text-sm text-[#A1A7B3] mt-0.5">
                Browse top world destinations with curated attractions ready for
                your itinerary.
              </p>
            </div>
            <Link
              to={webRoutes.explore}
              className="text-xs sm:text-sm font-semibold text-[#FF6B3D] hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularDestinations.map((city) => (
              <Card
                key={city.id}
                className="group overflow-hidden rounded-2xl p-0 transition-all hover:-translate-y-1 hover:border-[#FF6B3D]/30 border border-white/5 bg-[#1D2129] shadow-md"
              >
                <div className="relative h-44 sm:h-48 w-full overflow-hidden">
                  <img
                    src={
                      city.imageUrl ||
                      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80"
                    }
                    alt={city.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-transparent to-transparent" />
                  {city.popularity && (
                    <div className="absolute top-3 right-3">
                      <span className="rounded-full bg-[#0B0D10]/80 px-2.5 py-1 text-xs font-bold text-[#FFC87A] backdrop-blur-md border border-white/10">
                        {city.popularity}% Popular
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 text-white">
                    <p className="font-heading text-base sm:text-lg font-bold leading-tight">
                      {city.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#A1A7B3]">
                      {city.country}
                    </p>
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between bg-[#1D2129]">
                  <span className="text-xs sm:text-sm font-medium text-[#A1A7B3] flex items-center gap-1.5">
                    <Compass className="size-3.5 text-[#FF6B3D]" /> Curated Hub
                  </span>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStartTripWithCity(city)}
                    className="h-8 px-3 text-xs sm:text-sm font-bold text-[#FF6B3D] hover:bg-[#FF6B3D]/10"
                  >
                    Plan Trip +
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recent Trips List Section */}
      {recentTrips && recentTrips.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl font-bold text-[#F7F8FA]">
              My Travel Collection
            </h3>
            <Link
              to={webRoutes.trips}
              className="text-xs sm:text-sm font-semibold text-[#FF6B3D] hover:underline flex items-center gap-1"
            >
              <span>
                View all trips ({stats?.totalTrips ?? recentTrips.length})
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {recentTrips.map((trip) => (
              <Card
                key={trip.id}
                className="p-5 sm:p-6 flex items-center justify-between gap-4 rounded-2xl border border-white/5 bg-[#1D2129] hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={
                      trip.coverImageUrl ||
                      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={trip.name}
                    className="size-16 sm:size-18 rounded-xl object-cover shrink-0 border border-white/10"
                  />
                  <div className="min-w-0 space-y-1">
                    <h4 className="font-heading font-bold text-[#F7F8FA] text-base sm:text-lg truncate">
                      {trip.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#A1A7B3] truncate">
                      {String(trip.startDate).slice(0, 10)} • {trip.stopsCount}{" "}
                      stops • {trip.activitiesCount} activities
                    </p>
                    <p className="text-xs font-semibold text-[#FF6B3D] capitalize">
                      {trip.visibility}
                    </p>
                  </div>
                </div>

                <Link to={`/app/trips/${trip.id}/builder`} className="shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-xs sm:text-sm font-bold border-white/10 bg-[#13181F] px-4 h-9"
                  >
                    Builder
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      )}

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
