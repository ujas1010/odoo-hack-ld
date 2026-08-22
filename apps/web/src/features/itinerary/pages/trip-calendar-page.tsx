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
        <p className="text-xs text-[#A1A7B3] font-medium">
          Generating itinerary calendar matrix...
        </p>
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#1D2129] p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="size-10 text-rose-400 mx-auto" />
        <h2 className="font-heading text-lg font-bold text-[#F7F8FA]">
          Calendar Not Available
        </h2>
        <p className="text-xs text-[#A1A7B3]">
          Could not load the calendar matrix for this trip.
        </p>
        <Link to={webRoutes.trips}>
          <Button size="sm" variant="secondary">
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#1D2129] border border-white/5 shadow-sm">
        <div>
          <h2 className="font-heading text-lg font-bold tracking-tight text-[#F7F8FA] flex items-center gap-2">
            <Calendar className="size-4.5 text-[#FF6B3D]" />
            <span>Itinerary Calendar Matrix</span>
          </h2>
          <p className="text-xs text-[#A1A7B3]">
            Complete {durationDays}-day schedule matrix with destinations and
            planned events.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-xs font-semibold text-[#A1A7B3]">
            Total Budget:{" "}
            <strong className="text-[#FF6B3D] font-bold">
              {formatINR(budget.total)}
            </strong>
          </span>
          <Link to={`/app/trips/${tripId}/builder`}>
            <Button
              size="sm"
              variant="secondary"
              className="text-xs border-white/10 bg-[#13181F]"
            >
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
            className="flex flex-col justify-between p-4 rounded-2xl border border-white/5 hover:border-[#FF6B3D]/30 transition-all duration-200 space-y-3 min-h-56 bg-[#1D2129] group shadow-md"
          >
            <div className="space-y-2.5">
              {/* Day Badge & Formatted Date */}
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="flex size-6 items-center justify-center rounded-lg bg-[#FF6B3D]/15 text-[#FF6B3D] font-extrabold text-xs group-hover:bg-[#FF6B3D] group-hover:text-white transition-colors">
                  D{day.dayNumber}
                </span>
                <span className="font-heading text-xs font-bold text-[#F7F8FA]">
                  {day.formattedDate}
                </span>
              </div>

              {/* City Stop Tag */}
              {day.stop ? (
                <div className="flex items-center gap-1 text-[11px] font-bold text-[#FF6B38] bg-[#FF6B38]/10 px-2 py-0.5 rounded-lg border border-[#FF6B38]/20">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{day.stop.cityName}</span>
                </div>
              ) : (
                <div className="text-[11px] text-[#A1A7B3] italic px-1">
                  Transit / Open Destination
                </div>
              )}

              {/* Activities for day */}
              {day.activities.length > 0 ? (
                <div className="space-y-1.5 pt-1 max-h-44 overflow-y-auto pr-1">
                  {day.activities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between gap-1.5 rounded-xl bg-[#13181F] px-2.5 py-1.5 text-xs hover:border-[#FF6B3D]/30 border border-transparent transition-colors"
                    >
                      <div className="truncate flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-[#FF6B3D] shrink-0" />
                        <span className="font-medium text-[#F7F8FA] text-[11px] truncate">
                          {act.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-400 shrink-0">
                        {formatINR(act.cost)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center">
                  <Compass className="size-5 text-[#6E7480]/50 mx-auto mb-1" />
                  <p className="text-[11px] text-[#A1A7B3] italic">
                    No activities
                  </p>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-[#A1A7B3]">
              <span className="text-[11px]">
                {day.activities.length} planned
              </span>
              <span className="font-heading font-bold text-[#F7F8FA]">
                {formatINR(day.totalDayCost)}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
