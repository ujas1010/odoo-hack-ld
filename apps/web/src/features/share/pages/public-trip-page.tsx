import { useParams, Link } from "react-router-dom";
import { Compass, Calendar, MapPin, Sparkles, Copy, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { usePublicTrip, useDuplicatePublicTrip } from "../hooks/use-share";
import { useAuthStore } from "@/stores/auth-store";
import { webRoutes } from "@/config/routes";

export function PublicTripPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: publicTrip, isPending, isError } = usePublicTrip(slug);
  const duplicateMutation = useDuplicatePublicTrip();
  const isAuthenticated = useAuthStore(
    (state) => state.status === "authenticated",
  );

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !publicTrip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="p-8 text-center space-y-4 max-w-md">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
            <Compass className="size-6" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Itinerary Not Found
          </h2>
          <p className="text-xs text-muted-foreground">
            This trip might be private, unpublished, or the link has expired.
          </p>
          <Link to={webRoutes.home}>
            <Button variant="outline" className="text-xs">
              Go to GlobeTrotter Home
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const { trip, owner, stops, days, durationDays } = publicTrip;

  const handleCopyTrip = () => {
    if (!isAuthenticated) {
      window.location.href = webRoutes.login;
      return;
    }
    duplicateMutation.mutate({ tripId: trip.id });
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Top Floating Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/10 bg-surface/80 backdrop-blur-md px-4 py-3 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to={webRoutes.home} className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-secondary text-white shadow-md">
              <Compass className="size-5" />
            </div>
            <span className="font-extrabold text-base tracking-tight">
              GlobeTrotter
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleCopyTrip}
              disabled={duplicateMutation.isPending}
              className="font-semibold shadow-lg shadow-primary/25 text-xs sm:text-sm"
            >
              <Copy className="size-4 mr-1.5" />
              <span>
                {duplicateMutation.isPending
                  ? "Copying..."
                  : "Copy to My Trips"}
              </span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 sm:p-8 space-y-10">
        {/* Hero Showcase Banner */}
        <div className="relative overflow-hidden rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-primary-dark via-primary to-secondary text-white shadow-2xl">
          <div className="relative z-10 space-y-5 max-w-3xl">
            {/* Owner Creator Pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-black/40 backdrop-blur-md px-3.5 py-1.5 text-xs">
              {owner.photoUrl ? (
                <img
                  src={owner.photoUrl}
                  alt={owner.name}
                  className="size-5 rounded-full object-cover"
                />
              ) : (
                <User className="size-3.5 text-primary-light" />
              )}
              <span className="font-semibold">Curated by {owner.name}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {trip.name}
            </h1>

            {trip.description && (
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                {trip.description}
              </p>
            )}

            {/* Quick Meta Chips */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-white/90">
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl">
                <Calendar className="size-3.5" />
                {String(trip.startDate).slice(0, 10)} →{" "}
                {String(trip.endDate).slice(0, 10)} ({durationDays} Days)
              </span>
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl">
                <MapPin className="size-3.5" />
                {stops.length} Cities
              </span>
              <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl">
                <Sparkles className="size-3.5" />
                {publicTrip.progress.totalActivities} Activities
              </span>
            </div>
          </div>
        </div>

        {/* Multi-City Stops Overview */}
        <section className="space-y-4">
          <h3 className="text-2xl font-bold tracking-tight">
            Travel Destinations & Route
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {stops.map((stop, idx) => (
              <Card
                key={stop.id}
                className="overflow-hidden rounded-2xl p-0 group"
              >
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={
                      stop.city.imageUrl ||
                      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={stop.city.name}
                    className="size-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute top-2.5 left-2.5 flex size-6 items-center justify-center rounded-full bg-primary text-white font-bold text-[11px]">
                    {idx + 1}
                  </div>
                  <div className="absolute bottom-2.5 left-3 text-white">
                    <p className="text-sm font-bold">{stop.city.name}</p>
                    <p className="text-[11px] text-white/80">
                      {stop.city.country}
                    </p>
                  </div>
                </div>
                <div className="p-3 text-xs text-muted-foreground flex items-center justify-between">
                  <span>{stop.daysCount} Days Stay</span>
                  <span className="font-semibold text-foreground">
                    {stop.activitiesCount} Activities
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Day-by-Day Schedule */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold tracking-tight">
            Complete Daily Schedule
          </h3>
          <div className="space-y-4">
            {days.map((day) => (
              <Card key={day.date} className="p-5 rounded-3xl space-y-4">
                <div className="flex items-center justify-between border-b border-border/40 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary font-extrabold text-xs">
                      D{day.dayNumber}
                    </div>
                    <h4 className="font-bold text-sm sm:text-base">
                      {day.formattedDate}
                    </h4>
                    {day.stop && (
                      <Badge tone="primary" className="text-xs">
                        <MapPin className="size-3 mr-1" />
                        {day.stop.cityName}
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {day.activities.length} activities
                  </span>
                </div>

                {day.activities.length > 0 ? (
                  <div className="space-y-2">
                    {day.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-surface-muted/30 p-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-primary shrink-0">
                            {act.startTime || "Anytime"}
                          </span>
                          <div>
                            <h5 className="font-bold text-xs sm:text-sm text-foreground">
                              {act.name}
                            </h5>
                            <p className="text-[11px] text-muted-foreground capitalize">
                              {act.category}{" "}
                              {act.notes ? `• "${act.notes}"` : ""}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Leisure exploration day.
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>

        {/* Bottom Copy CTA Card */}
        <Card className="p-8 rounded-3xl text-center space-y-4 bg-gradient-to-tr from-primary/10 via-surface to-secondary/10 border border-primary/20">
          <h3 className="text-2xl font-black">Love this itinerary?</h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            Duplicate this multi-city travel plan into your own GlobeTrotter
            account and customize stops, dates, and budget.
          </p>
          <Button
            size="lg"
            onClick={handleCopyTrip}
            disabled={duplicateMutation.isPending}
            className="font-bold shadow-xl shadow-primary/30"
          >
            <Copy className="size-4 mr-2" />
            <span>
              {duplicateMutation.isPending
                ? "Copying..."
                : "Clone Itinerary to My Trips"}
            </span>
          </Button>
        </Card>
      </main>
    </div>
  );
}
