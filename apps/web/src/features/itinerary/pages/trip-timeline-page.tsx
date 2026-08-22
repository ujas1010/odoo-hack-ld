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
        <p className="text-xs text-[#A1A7B3] font-medium">
          Assembling transit timeline...
        </p>
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1D2129] p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="size-10 text-rose-400 mx-auto" />
        <h2 className="font-heading text-lg font-bold text-[#F7F8FA]">
          Timeline Not Available
        </h2>
        <p className="text-xs text-[#A1A7B3]">
          Could not load the travel timeline for this trip.
        </p>
        <Link to={webRoutes.trips}>
          <Button size="sm" variant="secondary">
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
        return <Utensils className="size-4 text-[#FFC87A]" />;
      case "culture":
      case "history":
      case "museum":
        return <Landmark className="size-4 text-[#FF6B38]" />;
      case "shopping":
        return <ShoppingBag className="size-4 text-[#FF6B3D]" />;
      case "adventure":
      case "nature":
        return <Compass className="size-4 text-emerald-400" />;
      case "entertainment":
      case "nightlife":
        return <Sparkles className="size-4 text-[#FFC87A]" />;
      default:
        return <Navigation className="size-4 text-[#FF6B3D]" />;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-fade-in">
      {/* Header with Nav Tabs */}
      <ItineraryHeader itinerary={itinerary} activeTab="timeline" />

      {/* Timeline Stream Summary Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#1D2129] border border-white/5 shadow-sm">
        <div>
          <h2 className="font-heading text-lg font-bold tracking-tight text-[#F7F8FA] flex items-center gap-2">
            <span>Chronological Journey Stream</span>
          </h2>
          <p className="text-xs text-[#A1A7B3]">
            Day-by-day transit, city transfers, and planned itinerary schedule.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="text-right">
            <span className="text-[11px] text-[#A1A7B3] block">
              Tracked Activities Cost
            </span>
            <span className="font-heading text-base font-bold text-[#FF6B3D]">
              {formatINR(budget.plannedActivitiesCost)}
            </span>
          </div>
        </div>
      </div>

      {/* Vertical Timeline List */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-[#FF6B3D]/20">
        {days.map((day) => (
          <div key={day.date} className="relative space-y-3">
            {/* Timeline Dot Node */}
            <div className="absolute -left-6 sm:-left-8 top-1.5 flex size-6 sm:size-8 items-center justify-center rounded-full bg-[#1D2129] border-2 border-[#FF6B3D] text-[#FF6B3D] font-extrabold text-[10px] sm:text-xs shadow-md">
              {day.dayNumber}
            </div>

            {/* Day Header Card */}
            <Card className="p-4 sm:p-5 rounded-2xl space-y-4 border border-white/5 bg-[#1D2129] shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-heading font-bold text-sm sm:text-base text-[#F7F8FA]">
                    Day {day.dayNumber} — {day.formattedDate}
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
                  {day.activities.length} activities
                </span>
              </div>

              {/* Activities for the day */}
              {day.activities.length > 0 ? (
                <div className="space-y-2">
                  {day.activities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#13181F] p-3 border border-white/5 hover:border-[#FF6B3D]/30 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#1D2129] border border-white/5 shrink-0">
                          {getCategoryIcon(act.category)}
                        </div>
                        <div>
                          <h4 className="font-heading font-bold text-xs sm:text-sm text-[#F7F8FA]">
                            {act.name}
                          </h4>
                          <p className="text-[11px] text-[#A1A7B3] capitalize">
                            {act.category} {act.notes ? `• "${act.notes}"` : ""}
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
                        <span className="text-xs font-bold text-[#FF6B3D]">
                          {formatINR(act.cost)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#A1A7B3] italic py-1">
                  Open exploration or transit day. No fixed schedule items.
                </p>
              )}
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
