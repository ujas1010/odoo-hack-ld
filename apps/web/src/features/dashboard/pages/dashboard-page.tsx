import { Link } from "react-router-dom";
import {
  Briefcase,
  Bookmark,
  DollarSign,
  Compass,
  Plus,
  ArrowRight,
  Plane,
  Calendar,
  RefreshCw,
  MapPin,
  TrendingUp,
  Clock,
  Sparkles,
  Navigation,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary";
import { useAuthStore } from "@/stores/auth-store";
import { TripFormModal } from "@/features/trips/components/trip-form-modal";
import { useState } from "react";
import { useCreateTrip } from "@/features/trips/hooks/use-trips";
import type {
  CreateTripInput,
  TripResponse,
  DashboardPopularCity,
  DashboardRecentTrip,
} from "@template/shared";
import toast from "react-hot-toast";
import { costTier } from "@/lib/format";

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data, isPending, isError, error, refetch, isFetching } =
    useDashboardSummary();

  // Quick Plan Trip modal state
  const [isTripModalOpen, setIsTripModalOpen] = useState(false);
  const [prefilledTrip, setPrefilledTrip] = useState<TripResponse | null>(null);
  const createTripMutation = useCreateTrip();

  const handleStartTripWithDestination = (city: {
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
      name: `Expedition to ${city.name}`,
      description: `Curated journey exploring ${city.name}, ${city.country}.`,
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
          <h2 className="font-heading text-xl font-bold text-foreground dark:text-[#F7F8FA]">
            Could not load dashboard data
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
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
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground dark:text-[#F7F8FA]">
            Welcome back, {user?.name?.split(" ")[0] || "Alex"}! 👋
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1 font-medium">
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
            className="border border-white/10 bg-[#1D2129] text-[#F7F8FA] px-4"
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
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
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
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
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
              {String(stats?.savedDestinationsCount ?? 0).padStart(2, "0")}
            </span>
            <p className="text-xs sm:text-sm text-[#A1A7B3] font-medium mt-1.5">
              In your wishlist
            </p>
          </div>
        </Card>

        {/* Estimated Budget */}
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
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
              ₹{(stats?.totalBudget ?? 0).toLocaleString("en-IN")}
            </span>
            <p className="text-xs sm:text-sm text-[#A1A7B3] font-medium mt-1.5">
              Across all trips
            </p>
          </div>
        </Card>

        {/* Explore Status */}
        <Card className="p-6 sm:p-7 flex flex-col justify-between border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl relative overflow-hidden group hover:border-[#FF6B3D]/30 transition-all duration-200 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#A1A7B3]">
              Explore Status
            </span>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#FFC87A]/15 text-[#FFC87A]">
              <Compass className="size-5" />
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
            <h3 className="font-heading text-lg sm:text-xl font-bold text-foreground dark:text-[#F7F8FA]">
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
            <Card className="p-0 border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl overflow-hidden shadow-xl group hover:border-[#FF6B3D]/30 transition-all duration-200 flex-1 flex flex-col justify-between">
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
                      className="font-bold shadow-md text-xs px-3 py-1"
                    >
                      Next Adventure
                    </Badge>
                  </div>
                </div>

                {/* Rich Content Panel */}
                <div className="p-6 sm:col-span-7 flex flex-col justify-between space-y-4">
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
                      {`Curated multi-stop journey across ${nextTrip.stopsCount} world cities with confirmed bookings and planned activities.`}
                    </p>

                    {/* Route Waypoints Bar */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#13181F] border border-white/10 px-2.5 py-1 text-xs font-semibold text-[#F7F8FA]">
                        <MapPin className="size-3 text-[#FF6B3D]" />
                        {nextTrip.stopsCount > 0
                          ? `${nextTrip.stopsCount} City Stops`
                          : "Multi-City Route"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#13181F] border border-white/10 px-2.5 py-1 text-xs font-semibold text-[#FFC87A]">
                        <Clock className="size-3 text-[#FFC87A]" />
                        {nextTrip.activitiesCount} Scheduled
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#13181F] border border-white/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                        <Sparkles className="size-3 text-emerald-400" />
                        AI Optimized
                      </span>
                    </div>
                  </div>

                  {/* Card Footer with Details and Builder Button */}
                  <div className="flex items-center justify-between pt-4 border-t border-white/5 gap-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#A1A7B3]">
                      <span>{nextTrip.stopsCount} Cities</span>
                      <span>•</span>
                      <span>{nextTrip.activitiesCount} Activities</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link to={`/app/trips/${nextTrip.id}/timeline`}>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-9.5 px-3.5 text-xs sm:text-sm font-semibold border-white/15 bg-[#13181F] text-[#F7F8FA]"
                        >
                          Timeline
                        </Button>
                      </Link>
                      <Link to={`/app/trips/${nextTrip.id}/builder`}>
                        <Button
                          size="sm"
                          className="h-9.5 px-4 text-xs sm:text-sm font-bold shadow-md shadow-[#FF6B3D]/30"
                        >
                          <span>Open Builder</span>
                          <ArrowRight className="size-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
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
            <h3 className="font-heading text-lg sm:text-xl font-bold text-foreground dark:text-[#F7F8FA]">
              Your Route Overview
            </h3>
            <span className="text-xs sm:text-sm text-[#FF6B3D] font-bold flex items-center gap-1">
              <span className="size-2 rounded-full bg-emerald-400 animate-ping" />{" "}
              Live Track
            </span>
          </div>

          <Card className="p-6 sm:p-7 border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl flex-1 min-h-[280px] flex flex-col justify-between relative overflow-hidden shadow-xl">
            {/* Header info */}
            <div className="flex items-center justify-between z-10">
              <div>
                <span className="text-xs text-[#A1A7B3] uppercase tracking-wider font-semibold">
                  Active Expedition
                </span>
                <p className="font-heading text-base sm:text-lg font-bold text-[#F7F8FA]">
                  {nextTrip?.name ?? "Mediterranean Explorer"}
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                In Progress
              </span>
            </div>

            {/* Custom Interactive SVG Route Map Graph */}
            <div className="relative my-4 flex-1 flex flex-col justify-center min-h-[140px]">
              <svg
                viewBox="0 0 400 130"
                className="w-full h-28 overflow-visible"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient
                    id="sunsetRouteGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#FF6B3D" />
                    <stop offset="50%" stopColor="#FFC87A" />
                    <stop offset="100%" stopColor="#FF6B38" />
                  </linearGradient>
                  <filter
                    id="routeGlow"
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="140%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite
                      in="SourceGraphic"
                      in2="blur"
                      operator="over"
                    />
                  </filter>
                </defs>

                {/* Background dashed path */}
                <path
                  d="M 30 75 Q 120 20 200 55 T 370 70"
                  stroke="url(#sunsetRouteGrad)"
                  strokeWidth="3.5"
                  strokeDasharray="6 6"
                  filter="url(#routeGlow)"
                />

                {/* Waypoint 1 */}
                <circle
                  cx="30"
                  cy="75"
                  r="6"
                  fill="#FF6B3D"
                  stroke="#13181F"
                  strokeWidth="2"
                />
                <circle
                  cx="30"
                  cy="75"
                  r="9"
                  stroke="#FF6B3D"
                  strokeWidth="1.5"
                  opacity="0.6"
                  className="animate-ping"
                />

                {/* Waypoint 2 */}
                <circle
                  cx="150"
                  cy="35"
                  r="5"
                  fill="#FFC87A"
                  stroke="#13181F"
                  strokeWidth="2"
                />

                {/* Waypoint 3 */}
                <circle
                  cx="260"
                  cy="65"
                  r="5.5"
                  fill="#FF6B38"
                  stroke="#13181F"
                  strokeWidth="2"
                />

                {/* Waypoint 4 */}
                <circle
                  cx="370"
                  cy="70"
                  r="6"
                  fill="#FF6B3D"
                  stroke="#13181F"
                  strokeWidth="2"
                />

                {/* Node labels */}
                <text
                  x="30"
                  y="105"
                  fill="#FF6B3D"
                  fontSize="11"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  Rome
                </text>
                <text
                  x="150"
                  y="105"
                  fill="#A1A7B3"
                  fontSize="11"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  Athens
                </text>
                <text
                  x="260"
                  y="105"
                  fill="#FFC87A"
                  fontSize="11"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  Santorini
                </text>
                <text
                  x="370"
                  y="105"
                  fill="#A1A7B3"
                  fontSize="11"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  Crete
                </text>
              </svg>
            </div>

            {/* Bottom Route Status Bar */}
            <div className="flex items-center justify-between pt-3.5 border-t border-white/5 z-10 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 text-[#A1A7B3] font-semibold">
                <Navigation className="size-4 text-[#FF6B3D]" />
                <span>4 Waypoints Active</span>
              </div>

              {nextTrip ? (
                <Link
                  to={`/app/trips/${nextTrip.id}/timeline`}
                  className="font-bold text-[#FF6B3D] hover:underline flex items-center gap-1"
                >
                  <span>Expand Route</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              ) : (
                <Link
                  to="/app/trips"
                  className="font-bold text-[#FF6B3D] hover:underline flex items-center gap-1"
                >
                  <span>Explore Route</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Explore Popular Destinations Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-foreground dark:text-[#F7F8FA]">
              Explore Popular Destinations
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Browse top world destinations with curated attractions ready for
              your itinerary.
            </p>
          </div>
          <Link
            to="/app/explore"
            className="text-xs sm:text-sm font-bold text-[#FF6B3D] hover:underline flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {/* 4 Destination Cards Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popularDestinations && popularDestinations.length > 0 ? (
            popularDestinations
              .slice(0, 4)
              .map((city: DashboardPopularCity) => (
                <Card
                  key={city.id}
                  className="group p-0 border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl overflow-hidden shadow-md hover:-translate-y-1 hover:border-[#FF6B3D]/30 transition-all duration-200"
                >
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden">
                    <img
                      src={
                        city.imageUrl ||
                        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80"
                      }
                      alt={city.name}
                      className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-black/30 to-transparent" />

                    <div className="absolute top-3 left-3">
                      <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-md border border-white/10">
                        {Math.round((city.popularity ?? 4.5) * 20)}% Popular
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <p className="text-[11px] font-bold text-[#FFC87A] uppercase tracking-wider">
                        {city.country}
                      </p>
                      <h4 className="font-heading text-lg font-bold leading-tight text-[#F7F8FA]">
                        {city.name}
                      </h4>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <p className="text-xs text-[#A1A7B3] line-clamp-2 leading-relaxed">
                      {`Experience the culture, landmarks, and culinary highlights of ${city.name}, ${city.country}.`}
                    </p>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#FF6B3D]">
                        {costTier(4)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartTripWithDestination(city)}
                        className="text-xs font-bold text-[#FF6B3D] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="size-3" />
                        <span>Plan Trip</span>
                      </button>
                    </div>
                  </div>
                </Card>
              ))
          ) : (
            <div className="col-span-4 p-8 text-center text-sm text-[#A1A7B3] rounded-2xl bg-[#1D2129]">
              Loading catalog destinations...
            </div>
          )}
        </div>
      </div>

      {/* Travel Collection: Recent Trips */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-foreground dark:text-[#F7F8FA]">
              Travel Collection
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Your recent travel plans, active itineraries, and saved drafts.
            </p>
          </div>
          <Link
            to="/app/trips"
            className="text-xs sm:text-sm font-bold text-[#FF6B3D] hover:underline flex items-center gap-1"
          >
            <span>All Journeys</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recentTrips && recentTrips.length > 0 ? (
            recentTrips.map((trip: DashboardRecentTrip) => (
              <Card
                key={trip.id}
                className="p-5 sm:p-6 border border-white/10 dark:border-white/5 bg-[#1D2129] rounded-2xl shadow-md hover:-translate-y-1 hover:border-[#FF6B3D]/30 transition-all duration-200 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge tone="primary" className="text-xs font-semibold">
                      {trip.stopsCount} Stops
                    </Badge>
                    <span className="text-xs text-[#A1A7B3] font-medium">
                      {String(trip.startDate).slice(0, 10)}
                    </span>
                  </div>

                  <h4 className="font-heading text-base sm:text-lg font-bold text-[#F7F8FA] line-clamp-1">
                    {trip.name}
                  </h4>

                  <p className="text-xs sm:text-sm text-[#A1A7B3] line-clamp-2">
                    Multi-destination route with planned activities and budget
                    tracking.
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#FFC87A] flex items-center gap-1">
                    <TrendingUp className="size-3.5" />
                    {trip.activitiesCount} Activities
                  </span>

                  <Link
                    to={`/app/trips/${trip.id}/builder`}
                    className="text-xs font-bold text-[#FF6B3D] hover:underline flex items-center gap-1"
                  >
                    <span>Edit Route</span>
                    <ArrowRight className="size-3" />
                  </Link>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-3 p-8 text-center text-sm text-[#A1A7B3] rounded-2xl bg-[#1D2129]">
              No journeys created yet. Click "+ New Journey" above to get
              started!
            </div>
          )}
        </div>
      </div>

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
