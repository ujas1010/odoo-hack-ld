import { useParams, Link } from "react-router-dom";
import { MapPin, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useFullItinerary } from "../hooks/use-itinerary";
import { webRoutes } from "@/config/routes";

export function TripCalendarPage() {
  const { id: tripId } = useParams<{ id: string }>();
  const { data: itinerary, isPending, isError } = useFullItinerary(tripId);

  if (isPending) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-lg mx-auto">
        <h3 className="text-xl font-bold">Could not load calendar view</h3>
        <Link to={webRoutes.trips}>
          <Button variant="outline">Back to Trips</Button>
        </Link>
      </Card>
    );
  }

  const { trip, days } = itinerary;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Link
            to={webRoutes.trips}
            className="hover:text-foreground flex items-center gap-1"
          >
            <ArrowLeft className="size-3.5" /> Back to My Trips
          </Link>
          <span>/</span>
          <span className="text-foreground">{trip.name}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Itinerary Calendar Matrix
            </h2>
            <p className="text-xs text-muted-foreground">
              Day-by-day calendar grid across your entire travel dates.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/app/trips/${trip.id}/builder`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Builder
            </Link>
            <Link
              to={`/app/trips/${trip.id}/timeline`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Timeline View
            </Link>
            <Link
              to={`/app/trips/${trip.id}/calendar`}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              Calendar View
            </Link>
            <Link
              to={`/app/trips/${trip.id}/budget`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Budget
            </Link>
          </div>
        </div>
      </div>

      {/* Calendar Grid Matrix */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {days.map((day) => (
          <Card
            key={day.date}
            className="flex flex-col justify-between p-4 rounded-2xl border border-white/10 hover:border-primary/40 transition-all space-y-3 min-h-48"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-border/40 pb-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary font-extrabold text-xs">
                  D{day.dayNumber}
                </span>
                <span className="text-xs font-bold text-foreground">
                  {day.date.slice(5)}
                </span>
              </div>

              {day.stop && (
                <div className="flex items-center gap-1 text-xs font-semibold text-secondary">
                  <MapPin className="size-3" />
                  <span className="truncate">{day.stop.cityName}</span>
                </div>
              )}

              {/* Activities for day */}
              <div className="space-y-1.5 pt-1">
                {day.activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-1.5 rounded-lg bg-surface-muted/60 px-2 py-1 text-[11px]"
                  >
                    <span className="font-medium text-foreground truncate">
                      {act.name}
                    </span>
                    <span className="text-xs font-bold text-success shrink-0">
                      ${Number(act.cost).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-border/30 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>{day.activities.length} activities</span>
              <span className="font-bold text-foreground">
                ${day.totalDayCost.toLocaleString()}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
