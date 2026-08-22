import { useParams, Link } from "react-router-dom";
import { MapPin, ArrowLeft, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useFullItinerary } from "../hooks/use-itinerary";
import { webRoutes } from "@/config/routes";

export function TripTimelinePage() {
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
        <h3 className="text-xl font-bold">Could not load timeline</h3>
        <Link to={webRoutes.trips}>
          <Button variant="outline">Back to Trips</Button>
        </Link>
      </Card>
    );
  }

  const { trip, days } = itinerary;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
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
              Transit & Activity Timeline
            </h2>
            <p className="text-xs text-muted-foreground">
              Chronological journey roadmap from departure to final return.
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
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              Timeline View
            </Link>
            <Link
              to={`/app/trips/${trip.id}/calendar`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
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

      {/* Timeline Stream */}
      <div className="relative border-l-2 border-primary/30 ml-4 sm:ml-8 pl-6 sm:pl-8 space-y-8 pb-8">
        {days.map((day) => (
          <div key={day.date} className="relative group space-y-4">
            {/* Timeline Node Icon */}
            <div className="absolute left-[-35px] sm:left-[-43px] top-1 flex size-8 sm:size-9 items-center justify-center rounded-full bg-surface border-2 border-primary text-primary font-bold text-xs shadow-md">
              D{day.dayNumber}
            </div>

            {/* Day Header Card */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="font-extrabold text-base text-foreground">
                  {day.formattedDate}
                </h4>
                {day.stop && (
                  <Badge tone="primary" className="text-xs">
                    <MapPin className="size-3 mr-1" />
                    {day.stop.cityName}
                  </Badge>
                )}
              </div>
              <span className="text-xs font-bold text-success">
                Day Cost: ${day.totalDayCost.toLocaleString()}
              </span>
            </div>

            {/* Activities for this day */}
            {day.activities.length > 0 ? (
              <div className="space-y-3">
                {day.activities.map((act) => (
                  <Card
                    key={act.id}
                    className="p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border/60 hover:border-primary/40 transition-all shadow-sm"
                  >
                    <div className="flex items-center gap-3.5">
                      {act.imageUrl ? (
                        <img
                          src={act.imageUrl}
                          alt={act.name}
                          className="size-12 rounded-xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                          <Navigation className="size-5" />
                        </div>
                      )}

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-sm text-foreground">
                            {act.name}
                          </h5>
                          <span className="rounded-md bg-surface-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground uppercase">
                            {act.category}
                          </span>
                        </div>

                        {act.notes && (
                          <p className="text-xs text-muted-foreground italic">
                            "{act.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-xs text-muted-foreground block">
                          {act.startTime || "Scheduled"}
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          ${Number(act.cost).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic pl-2">
                Leisure & transit day. No fixed scheduled activities.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
