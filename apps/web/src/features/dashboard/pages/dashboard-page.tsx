import { useState } from "react";
import { Link } from "react-router-dom";
import { webRoutes } from "@/config/routes";
import {
  Calendar,
  ArrowRight,
  Sparkles,
  Plane,
  RefreshCw,
  Plus,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary";
import { TripFormModal } from "@/features/trips/components/trip-form-modal";
import { useCreateTrip } from "@/features/trips/hooks/use-trips";
import type { CreateTripInput, TripResponse } from "@template/shared";
import toast from "react-hot-toast";
import { formatINR } from "@/lib/format";

export function DashboardPage() {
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
      <Card className="flex flex-col items-start gap-4 p-8 rounded-3xl">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Could not load dashboard data
          </h2>
          <p className="mt-1 text-sm text-neutral">
            {(error as { message?: string })?.message ??
              "An error occurred while fetching your workspace snapshot."}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          <RefreshCw className="size-4 mr-1.5" />
          <span>Retry Connection</span>
        </Button>
      </Card>
    );
  }

  const { metrics, stats, recentTrips, popularDestinations } = data;
  const nextTrip =
    recentTrips && recentTrips.length > 0 ? recentTrips[0] : null;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Greeting & Action Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            Travel Dashboard
          </h2>
          <p className="text-sm text-muted-foreground">
            All your multi-city journeys, scheduled activities, and live budget
            analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh dashboard stats"
            className="h-9"
          >
            <RefreshCw
              className={isFetching ? "size-4 animate-spin" : "size-4"}
            />
            <span className="hidden sm:inline ml-1">Sync</span>
          </Button>

          <Button
            size="sm"
            onClick={() => {
              setPrefilledTrip(null);
              setIsTripModalOpen(true);
            }}
            className="font-semibold shadow-md shadow-primary/20 h-9"
          >
            <Plus className="size-4 mr-1" />
            <span>New Journey</span>
          </Button>
        </div>
      </div>

      {/* Featured Upcoming Trip Hero Card */}
      {nextTrip ? (
        <Card className="relative overflow-hidden rounded-3xl p-0 border border-white/20 shadow-2xl">
          <div className="grid lg:grid-cols-12">
            {/* Image Banner */}
            <div className="relative h-64 lg:h-auto lg:col-span-5 overflow-hidden">
              <img
                src={
                  nextTrip.coverImageUrl ||
                  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
                }
                alt={nextTrip.name}
                className="size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-surface/90" />
              <div className="absolute top-4 left-4">
                <Badge tone="primary" className="shadow-lg backdrop-blur-md">
                  <Sparkles className="size-3.5 mr-1 text-amber-300" />
                  Upcoming Journey
                </Badge>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-6 md:p-8 lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
                  <Calendar className="size-4" />
                  <span>
                    {String(nextTrip.startDate).slice(0, 10)} →{" "}
                    {String(nextTrip.endDate).slice(0, 10)}
                  </span>
                </div>

                <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">
                  {nextTrip.name}
                </h3>

                <p className="text-sm text-muted-foreground line-clamp-2">
                  Personalized itinerary with {nextTrip.stopsCount} city stops
                  and {nextTrip.activitiesCount} scheduled activities.
                </p>
              </div>

              {/* Bottom Quick Bar & CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border/40">
                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      Stops Mapped
                    </span>
                    <span className="font-bold text-foreground">
                      {nextTrip.stopsCount} Cities
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      Activities
                    </span>
                    <span className="font-bold text-foreground">
                      {nextTrip.activitiesCount} Scheduled
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      Visibility
                    </span>
                    <span className="font-bold capitalize text-primary">
                      {nextTrip.visibility}
                    </span>
                  </div>
                </div>

                <Link to={`/app/trips/${nextTrip.id}/builder`}>
                  <Button className="font-semibold shadow-lg shadow-primary/25">
                    <span>Open Itinerary</span>
                    <ArrowRight className="size-4 ml-1.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-8 text-center space-y-4 rounded-3xl border-dashed">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Plane className="size-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-xl font-bold">No trips planned yet</h3>
            <p className="text-sm text-muted-foreground">
              Create your first dream adventure and start organizing cities and
              activities.
            </p>
          </div>
          <Button
            onClick={() => {
              setPrefilledTrip(null);
              setIsTripModalOpen(true);
            }}
            className="font-semibold shadow-md shadow-primary/20"
          >
            <Plus className="size-4 mr-1" />
            <span>Create Your First Trip</span>
          </Button>
        </Card>
      )}

      {/* Live Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics && metrics.length > 0 ? (
          metrics.map((metric) => (
            <Card
              key={metric.id}
              className="p-5 flex flex-col justify-between space-y-3 rounded-2xl border border-border/70 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {metric.label}
                </p>
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: `var(--${metric.tone})` }}
                  aria-hidden
                />
              </div>
              <p className="text-3xl font-extrabold tracking-tight text-foreground">
                {metric.value}
              </p>
              <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                <Sparkles className="size-3 text-primary shrink-0 mt-0.5" />
                <span className="line-clamp-2">{metric.trend}</span>
              </p>
            </Card>
          ))
        ) : (
          <>
            <Card className="p-5 space-y-2 rounded-2xl">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Total Trips
              </p>
              <p className="text-3xl font-extrabold text-foreground">
                {stats?.totalTrips ?? 0}
              </p>
            </Card>
            <Card className="p-5 space-y-2 rounded-2xl">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Upcoming Trips
              </p>
              <p className="text-3xl font-extrabold text-foreground">
                {stats?.upcomingTrips ?? 0}
              </p>
            </Card>
            <Card className="p-5 space-y-2 rounded-2xl">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Saved Places
              </p>
              <p className="text-3xl font-extrabold text-foreground">
                {stats?.savedDestinationsCount ?? 0}
              </p>
            </Card>
            <Card className="p-5 space-y-2 rounded-2xl">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Tracked Budget
              </p>
              <p className="text-3xl font-extrabold text-success">
                {formatINR(stats?.totalBudget ?? 0)}
              </p>
            </Card>
          </>
        )}
      </div>

      {/* Popular World Destinations Grid */}
      {popularDestinations && popularDestinations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Explore Popular Destinations
              </h3>
              <p className="text-xs text-muted-foreground">
                Browse top world destinations with curated attractions ready for
                your itinerary.
              </p>
            </div>
            <Link
              to={webRoutes.explore}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularDestinations.map((city) => (
              <Card
                key={city.id}
                className="group overflow-hidden rounded-2xl p-0 transition-all hover:-translate-y-1 hover:shadow-lg border border-border/70"
              >
                <div className="relative h-36 w-full overflow-hidden">
                  <img
                    src={
                      city.imageUrl ||
                      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80"
                    }
                    alt={city.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  {city.popularity && (
                    <div className="absolute top-2.5 right-2.5">
                      <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
                        {city.popularity}% Popular
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-2.5 left-3 text-white">
                    <p className="text-base font-bold leading-tight">
                      {city.name}
                    </p>
                    <p className="text-[11px] text-white/80">{city.country}</p>
                  </div>
                </div>

                <div className="p-3.5 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                    <Compass className="size-3 text-primary" /> Curated Hub
                  </span>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStartTripWithCity(city)}
                    className="h-7 px-2 text-xs font-semibold text-primary hover:bg-primary/10"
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
            <h3 className="text-xl font-bold text-foreground">
              My Travel Collection
            </h3>
            <Link
              to={webRoutes.trips}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>
                View all trips ({stats?.totalTrips ?? recentTrips.length})
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {recentTrips.map((trip) => (
              <Card
                key={trip.id}
                className="p-5 flex items-center justify-between gap-4 rounded-2xl border border-border/70"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={
                      trip.coverImageUrl ||
                      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={trip.name}
                    className="size-14 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-foreground text-sm line-clamp-1">
                      {trip.name}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {String(trip.startDate).slice(0, 10)} • {trip.stopsCount}{" "}
                      stops • {trip.activitiesCount} activities
                    </p>
                    <p className="text-xs font-semibold text-primary capitalize mt-0.5">
                      {trip.visibility}
                    </p>
                  </div>
                </div>

                <Link to={`/app/trips/${trip.id}/builder`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 text-xs font-semibold"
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
