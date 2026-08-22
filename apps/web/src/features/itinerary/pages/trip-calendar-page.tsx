import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  ArrowLeft,
  Calendar,
  AlertCircle,
  Plus,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useFullItinerary } from "../hooks/use-itinerary";
import { ItineraryHeader } from "../components/itinerary-header";
import { webRoutes } from "@/config/routes";
import { formatINR } from "@/lib/format";

export function TripCalendarPage() {
  const { id: tripId } = useParams<{ id: string }>();
  const { data: itinerary, isPending, isError } = useFullItinerary(tripId);

  if (isPending) {
    return (
      <div className="flex flex-col min-h-96 items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-muted-foreground font-medium">
          Generating itinerary calendar matrix...
        </p>
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <div className="surface-card rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="size-12 text-danger mx-auto" />
        <h2 className="text-xl font-bold text-foreground">
          Calendar Not Available
        </h2>
        <p className="text-xs text-muted-foreground">
          Could not load the calendar matrix for this trip.
        </p>
        <Link to={webRoutes.trips}>
          <Button size="sm">
            <ArrowLeft className="size-3.5 mr-1.5" /> Return to My Trips
          </Button>
        </Link>
      </div>
    );
  }

  const { days, budget, durationDays } = itinerary;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-fade-in">
      {/* Header with Nav Tabs */}
      <ItineraryHeader itinerary={itinerary} activeTab="calendar" />

      {/* Calendar Matrix Subheader */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-surface border border-border/70 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <Calendar className="size-5 text-primary" />
            <span>Itinerary Calendar Matrix</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Complete {durationDays}-day schedule matrix with destinations and
            planned events.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-xs font-semibold text-muted-foreground">
            Total Budget:{" "}
            <strong className="text-primary font-bold">
              {formatINR(budget.total)}
            </strong>
          </span>
          <Link to={`/app/trips/${tripId}/builder`}>
            <Button size="sm" variant="outline" className="text-xs">
              <Plus className="size-3.5 mr-1" /> Add Events
            </Button>
          </Link>
        </div>
      </div>

      {/* Calendar Grid Matrix */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {days.map((day) => (
          <Card
            key={day.date}
            className="flex flex-col justify-between p-4 rounded-3xl border border-border/70 hover:border-primary/50 hover:shadow-lg transition-all space-y-3 min-h-56 bg-surface group"
          >
            <div className="space-y-2.5">
              {/* Day Badge & Formatted Date */}
              <div className="flex items-center justify-between border-b border-border/40 pb-2.5">
                <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary font-black text-xs group-hover:bg-primary group-hover:text-white transition-colors">
                  D{day.dayNumber}
                </span>
                <span className="text-xs font-extrabold text-foreground">
                  {day.formattedDate}
                </span>
              </div>

              {/* City Stop Tag */}
              {day.stop ? (
                <div className="flex items-center gap-1 text-xs font-bold text-secondary bg-secondary-light/15 px-2.5 py-1 rounded-xl">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{day.stop.cityName}</span>
                </div>
              ) : (
                <div className="text-[11px] text-muted-foreground italic px-1">
                  Transit / Open Destination
                </div>
              )}

              {/* Activities for day */}
              {day.activities.length > 0 ? (
                <div className="space-y-1.5 pt-1 max-h-44 overflow-y-auto pr-1">
                  {day.activities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between gap-1.5 rounded-xl bg-surface-muted/50 px-2.5 py-1.5 text-[11px] hover:bg-surface-muted transition-colors"
                    >
                      <div className="truncate flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-primary shrink-0" />
                        <span className="font-semibold text-foreground truncate">
                          {act.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-black text-success shrink-0">
                        {formatINR(act.cost)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center">
                  <Compass className="size-6 text-muted-foreground/40 mx-auto mb-1" />
                  <p className="text-[11px] text-muted-foreground italic">
                    No activities
                  </p>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            <div className="pt-2.5 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{day.activities.length} planned</span>
              <span className="font-extrabold text-foreground">
                {formatINR(day.totalDayCost)}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
