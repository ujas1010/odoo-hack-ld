import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  ArrowLeft,
  Navigation,
  Utensils,
  Landmark,
  Compass,
  ShoppingBag,
  Sparkles,
  Clock,
  DollarSign,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useFullItinerary } from "../hooks/use-itinerary";
import { ItineraryHeader } from "../components/itinerary-header";
import { webRoutes } from "@/config/routes";
import { formatINR } from "@/lib/format";

export function TripTimelinePage() {
  const { id: tripId } = useParams<{ id: string }>();
  const { data: itinerary, isPending, isError } = useFullItinerary(tripId);

  if (isPending) {
    return (
      <div className="flex flex-col min-h-96 items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-muted-foreground font-medium">
          Assembling transit timeline...
        </p>
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <div className="surface-card rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="size-12 text-danger mx-auto" />
        <h2 className="text-xl font-bold text-foreground">
          Timeline Not Available
        </h2>
        <p className="text-xs text-muted-foreground">
          Could not load the travel timeline for this trip.
        </p>
        <Link to={webRoutes.trips}>
          <Button size="sm">
            <ArrowLeft className="size-3.5 mr-1.5" /> Return to My Trips
          </Button>
        </Link>
      </div>
    );
  }

  const { days, budget } = itinerary;

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "food":
      case "dining":
      case "culinary":
        return <Utensils className="size-4 text-warning" />;
      case "culture":
      case "history":
      case "museum":
        return <Landmark className="size-4 text-secondary" />;
      case "shopping":
        return <ShoppingBag className="size-4 text-accent" />;
      case "adventure":
      case "nature":
        return <Compass className="size-4 text-success" />;
      case "entertainment":
      case "nightlife":
        return <Sparkles className="size-4 text-primary-light" />;
      default:
        return <Navigation className="size-4 text-primary" />;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-fade-in">
      {/* Header with Nav Tabs */}
      <ItineraryHeader itinerary={itinerary} activeTab="timeline" />

      {/* Timeline Stream Summary Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-surface border border-border/70 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <span>Chronological Journey Stream</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Day-by-day transit, city transfers, and planned itinerary schedule.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="text-right">
            <span className="text-[11px] text-muted-foreground block">
              Activities Total
            </span>
            <span className="text-sm font-extrabold text-foreground">
              {formatINR(budget.byCategory?.activities || 0)}
            </span>
          </div>
          <div className="h-8 w-px bg-border/60" />
          <div className="text-right">
            <span className="text-[11px] text-muted-foreground block">
              Estimated Spend
            </span>
            <span className="text-sm font-extrabold text-primary">
              {formatINR(budget.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Timeline Roadmap */}
      <div className="relative border-l-2 border-primary/25 ml-4 sm:ml-8 pl-6 sm:pl-10 space-y-10">
        {days.map((day) => (
          <div key={day.date} className="relative group space-y-4">
            {/* Timeline Node Icon Badge */}
            <div className="absolute left-[-37px] sm:left-[-53px] top-0 flex size-9 sm:size-10 items-center justify-center rounded-full bg-surface border-2 border-primary text-primary font-black text-xs shadow-lg transition-transform group-hover:scale-110">
              D{day.dayNumber}
            </div>

            {/* Day Header Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-muted/30 p-3.5 rounded-2xl border border-border/50">
              <div className="flex items-center gap-2.5">
                <h3 className="font-extrabold text-sm sm:text-base text-foreground">
                  {day.formattedDate}
                </h3>
                {day.stop && (
                  <Badge
                    tone="primary"
                    className="text-xs font-bold gap-1 shadow-xs"
                  >
                    <MapPin className="size-3" />
                    {day.stop.cityName}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-muted-foreground">
                  {day.activities.length}{" "}
                  {day.activities.length === 1 ? "activity" : "activities"}
                </span>
                <span className="text-xs font-bold text-success bg-success-light/15 px-2.5 py-1 rounded-xl">
                  {formatINR(day.totalDayCost)}
                </span>
              </div>
            </div>

            {/* Activities Sequence */}
            {day.activities.length > 0 ? (
              <div className="space-y-3 pl-1 sm:pl-2">
                {day.activities.map((act) => (
                  <Card
                    key={act.id}
                    className="p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border/60 hover:border-primary/50 hover:shadow-md transition-all bg-surface"
                  >
                    <div className="flex items-start sm:items-center gap-3.5">
                      {act.imageUrl ? (
                        <img
                          src={act.imageUrl}
                          alt={act.name}
                          className="size-14 rounded-2xl object-cover shrink-0 shadow-xs"
                        />
                      ) : (
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shrink-0">
                          {getCategoryIcon(act.category)}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-sm text-foreground">
                            {act.name}
                          </h4>
                          <span className="rounded-lg bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
                            {act.category}
                          </span>
                        </div>

                        {act.notes && (
                          <p className="text-xs text-muted-foreground italic line-clamp-2">
                            &quot;{act.notes}&quot;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 self-stretch sm:self-center border-t sm:border-t-0 border-border/40 pt-2 sm:pt-0">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3.5 text-primary" />
                        <span>{act.startTime || "Flexible Time"}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-black text-foreground flex items-center justify-end">
                          <DollarSign className="size-3.5 text-success inline" />
                          {Number(act.cost).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-dashed border-border/70 text-xs text-muted-foreground italic pl-4 bg-surface-muted/20 flex items-center justify-between">
                <span>
                  Free leisure & transit day. No fixed scheduled activities.
                </span>
                <Link
                  to={`/app/trips/${tripId}/builder`}
                  className="text-xs font-semibold text-primary hover:underline not-italic"
                >
                  + Add activity in Builder
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
