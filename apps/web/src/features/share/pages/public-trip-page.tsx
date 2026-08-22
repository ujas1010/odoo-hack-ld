import { useParams, Link } from "react-router-dom";
import {
  Compass,
  Calendar,
  MapPin,
  Sparkles,
  Copy,
  User,
  ArrowRight,
  Clock,
  Navigation,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LogoMark } from "@/components/shared/logo-mark";
import { usePublicTrip, useDuplicatePublicTrip } from "../hooks/use-share";
import { useAuthStore } from "@/stores/auth-store";
import { webRoutes } from "@/config/routes";
import { formatINR } from "@/lib/format";

export function PublicTripPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: publicTrip, isPending, isError } = usePublicTrip(slug);
  const duplicateMutation = useDuplicatePublicTrip();
  const isAuthenticated = useAuthStore(
    (state) => state.status === "authenticated",
  );

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D10] gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-[#A1A7B3] font-medium">
          Loading published itinerary...
        </p>
      </div>
    );
  }

  if (isError || !publicTrip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0D10] p-4">
        <Card className="p-8 text-center space-y-4 max-w-md rounded-2xl border border-white/10 bg-[#1D2129] shadow-2xl">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
            <Compass className="size-6" />
          </div>
          <h2 className="font-heading text-lg font-bold text-[#F7F8FA]">
            Itinerary Not Found
          </h2>
          <p className="text-xs text-[#A1A7B3]">
            This trip might be private, unpublished, or the link has expired.
          </p>
          <Link to={webRoutes.home}>
            <Button
              variant="secondary"
              className="text-xs border-white/10 bg-[#13181F]"
            >
              Explore GlobeTrotter Home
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
    <div className="min-h-screen bg-[#0B0D10] text-[#F7F8FA] selection:bg-[#FF6B3D]/30">
      {/* Top Floating Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/5 bg-[#0B0D10]/80 backdrop-blur-md px-4 py-3 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to={webRoutes.home} className="flex items-center gap-2.5">
            <LogoMark />
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            {!isAuthenticated && (
              <Link to={webRoutes.login}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs font-semibold text-[#A1A7B3] hover:text-[#F7F8FA]"
                >
                  Sign In
                </Button>
              </Link>
            )}

            <Button
              onClick={handleCopyTrip}
              disabled={duplicateMutation.isPending}
              className="font-bold shadow-md shadow-[#FF6B3D]/25 text-xs sm:text-sm"
            >
              <Copy className="size-3.5 mr-1.5" />
              <span>
                {duplicateMutation.isPending
                  ? "Cloning..."
                  : "Copy to My Account"}
              </span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 sm:p-8 space-y-10 pb-20">
        {/* Hero Showcase Banner */}
        <div className="relative overflow-hidden rounded-2xl p-8 sm:p-10 bg-[#1D2129] border border-white/5 text-white shadow-xl">
          <div className="relative z-10 space-y-4 max-w-3xl">
            {/* Owner Creator Pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[#13181F] px-3 py-1 text-xs border border-white/10 text-[#A1A7B3]">
              {owner.photoUrl ? (
                <img
                  src={owner.photoUrl}
                  alt={owner.name}
                  className="size-4.5 rounded-full object-cover"
                />
              ) : (
                <User className="size-3 text-[#FF6B3D]" />
              )}
              <span className="font-semibold text-[#F7F8FA]">
                Curated by {owner.name}
              </span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight leading-tight text-[#F7F8FA]">
              {trip.name}
            </h1>

            {trip.description && (
              <p className="text-xs sm:text-sm text-[#A1A7B3] leading-relaxed font-normal">
                {trip.description}
              </p>
            )}

            {/* Quick Meta Chips */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-semibold">
              <span className="flex items-center gap-1.5 bg-[#13181F] px-3 py-1.5 rounded-xl border border-white/5 text-[#F7F8FA]">
                <Calendar className="size-3 text-[#FFC87A]" />
                {String(trip.startDate).slice(0, 10)} →{" "}
                {String(trip.endDate).slice(0, 10)} ({durationDays} Days)
              </span>
              <span className="flex items-center gap-1.5 bg-[#13181F] px-3 py-1.5 rounded-xl border border-white/5 text-[#F7F8FA]">
                <MapPin className="size-3 text-[#FF6B3D]" />
                {stops.length} Destinations
              </span>
              <span className="flex items-center gap-1.5 bg-[#13181F] px-3 py-1.5 rounded-xl border border-white/5 text-[#F7F8FA]">
                <Sparkles className="size-3 text-[#FFC87A]" />
                {publicTrip.progress.totalActivities} Activities
              </span>
            </div>
          </div>

          {/* Ambient glow */}
          <div className="absolute -right-20 -bottom-20 size-80 rounded-full bg-[#FF6B3D]/15 blur-3xl pointer-events-none" />
        </div>

        {/* Multi-City Stops Overview */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold tracking-tight text-[#F7F8FA]">
              Route & Destinations
            </h2>
            <span className="text-xs font-semibold text-[#A1A7B3]">
              {stops.length} Stops Sequence
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {stops.map((stop, idx) => (
              <Card
                key={stop.id}
                className="overflow-hidden rounded-2xl p-0 group border border-white/5 bg-[#1D2129] shadow-md hover:border-[#FF6B3D]/30 transition-all duration-200"
              >
                <div className="relative h-36 w-full overflow-hidden">
                  <img
                    src={
                      stop.city.imageUrl ||
                      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={stop.city.name}
                    className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-black/30 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 flex size-6 items-center justify-center rounded-full bg-[#FF6B3D] text-white font-black text-xs shadow-md">
                    {idx + 1}
                  </div>
                  <div className="absolute bottom-2.5 left-3 text-white">
                    <p className="font-heading text-sm font-bold leading-tight">
                      {stop.city.name}
                    </p>
                    <p className="text-[11px] text-[#A1A7B3]">
                      {stop.city.country}
                    </p>
                  </div>
                </div>
                <div className="p-3 text-xs text-[#A1A7B3] flex items-center justify-between bg-[#1D2129]">
                  <span>{stop.daysCount} Days Stay</span>
                  <span className="font-bold text-[#F7F8FA]">
                    {stop.activitiesCount} Activities
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Day-by-Day Schedule */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold tracking-tight text-[#F7F8FA]">
              Day-by-Day Itinerary Schedule
            </h2>
            <span className="text-xs font-semibold text-[#A1A7B3]">
              {days.length} Daily Schedules
            </span>
          </div>

          <div className="space-y-3.5">
            {days.map((day) => (
              <Card
                key={day.date}
                className="p-5 rounded-2xl space-y-3.5 border border-white/5 bg-[#1D2129]"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-[#FF6B3D]/15 text-[#FF6B3D] font-black text-xs">
                      D{day.dayNumber}
                    </div>
                    <h3 className="font-heading font-bold text-sm text-[#F7F8FA]">
                      {day.formattedDate}
                    </h3>
                    {day.stop && (
                      <Badge
                        tone="primary"
                        className="text-[10px] font-bold gap-1"
                      >
                        <MapPin className="size-2.5" />
                        {day.stop.cityName}
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-[#A1A7B3]">
                    {day.activities.length} activities planned
                  </span>
                </div>

                {day.activities.length > 0 ? (
                  <div className="space-y-2">
                    {day.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#13181F] p-3 border border-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-[#FF6B3D]/10 text-[#FF6B3D] shrink-0">
                            <Navigation className="size-3.5" />
                          </div>
                          <div>
                            <h4 className="font-heading font-bold text-xs text-[#F7F8FA]">
                              {act.name}
                            </h4>
                            <p className="text-[11px] text-[#A1A7B3] capitalize">
                              {act.category}{" "}
                              {act.notes ? `• "${act.notes}"` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {act.startTime && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-[#A1A7B3]">
                              <Clock className="size-3 text-[#FFC87A]" />
                              {act.startTime}
                            </span>
                          )}
                          <span className="text-xs font-bold text-emerald-400">
                            {formatINR(act.cost)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#A1A7B3] italic pl-1">
                    Leisure exploration & travel day.
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>

        {/* Bottom Copy CTA Card */}
        <Card className="p-8 sm:p-10 rounded-2xl text-center space-y-4 bg-gradient-to-r from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] text-[#0B0D10] shadow-xl border-none">
          <div className="size-11 rounded-xl bg-[#0B0D10]/15 text-[#0B0D10] flex items-center justify-center mx-auto">
            <Sparkles className="size-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B0D10]">
              Ready to embark on this journey?
            </h3>
            <p className="text-xs sm:text-sm text-[#0B0D10]/85 max-w-lg mx-auto font-medium">
              Clone this complete multi-city itinerary into your GlobeTrotter
              account. You can customize every city, add activities, and track
              your budget in real time.
            </p>
          </div>

          <Button
            size="lg"
            onClick={handleCopyTrip}
            disabled={duplicateMutation.isPending}
            className="font-bold shadow-xl bg-[#0B0D10] text-[#F7F8FA] hover:bg-[#13181F] text-xs sm:text-sm px-7 rounded-xl"
          >
            <Copy className="size-3.5 mr-2" />
            <span>
              {duplicateMutation.isPending
                ? "Duplicating Itinerary..."
                : "Clone Itinerary to My Trips"}
            </span>
            <ArrowRight className="size-4 ml-2" />
          </Button>
        </Card>
      </main>
    </div>
  );
}
