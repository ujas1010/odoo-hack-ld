import { Link } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Plus,
  Share2,
  Edit,
  Clock,
  ArrowLeft,
  Bot,
} from "lucide-react";

import type { FullItineraryResponse } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ItineraryHeaderProps {
  itinerary: FullItineraryResponse;
  onOpenAddStop: () => void;
  onEditTrip: () => void;
  onOpenAiSuggestions?: () => void;
  onOpenShareModal?: () => void;
}

export function ItineraryHeader({
  itinerary,
  onOpenAddStop,
  onEditTrip,
  onOpenAiSuggestions,
  onOpenShareModal,
}: ItineraryHeaderProps) {
  const { trip, durationDays, stops, progress } = itinerary;

  const startDateStr = String(trip.startDate).slice(0, 10);
  const endDateStr = String(trip.endDate).slice(0, 10);

  const isUpcoming = new Date(trip.startDate) > new Date();
  const isPast = new Date(trip.endDate) < new Date();
  const status = isUpcoming ? "upcoming" : isPast ? "past" : "ongoing";

  const getStatusTone = (s: string) => {
    switch (s) {
      case "upcoming":
        return "primary";
      case "ongoing":
        return "success";
      default:
        return "neutral";
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-surface shadow-2xl">
      {/* Cover Image Backdrop */}
      <div className="relative h-44 sm:h-56 w-full overflow-hidden">
        <img
          src={
            trip.coverImageUrl ||
            "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
          }
          alt={trip.name}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />

        {/* Back Link */}
        <div className="absolute top-4 left-4 z-10">
          <Link
            to="/app/trips"
            className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/80 transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>My Trips</span>
          </Link>
        </div>

        {/* Top Right Actions */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          {onOpenShareModal && (
            <button
              type="button"
              onClick={onOpenShareModal}
              className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/80 transition-colors"
            >
              <Share2 className="size-3.5" />
              <span className="hidden sm:inline">Share Trip</span>
            </button>
          )}
          <button
            type="button"
            onClick={onEditTrip}
            className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/80 transition-colors"
          >
            <Edit className="size-3.5" />
            <span className="hidden sm:inline">Edit Details</span>
          </button>
        </div>

        {/* Trip Title Overlay */}
        <div className="absolute bottom-4 left-6 right-6 text-white space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              tone={getStatusTone(status)}
              className="capitalize backdrop-blur-md"
            >
              {status}
            </Badge>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-md flex items-center gap-1">
              <Calendar className="size-3" />
              {startDateStr} → {endDateStr}
            </span>
            <span className="rounded-full bg-primary/80 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-md flex items-center gap-1">
              <Clock className="size-3" />
              {durationDays} Days Duration
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight drop-shadow-md">
            {trip.name}
          </h1>
        </div>
      </div>

      {/* Header Bar Controls */}
      <div className="p-4 sm:p-6 bg-surface/95 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-border/50">
        {/* Destination stops tags */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Route:
          </span>
          {stops.length === 0 ? (
            <span className="text-xs text-muted-foreground italic">
              No stops added yet. Click &quot;Add Stop&quot; to begin.
            </span>
          ) : (
            stops.map((stop, idx) => (
              <span
                key={stop.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border/60 bg-surface-muted/40 px-2.5 py-1 text-xs font-semibold text-foreground"
              >
                <span className="flex size-4 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
                  {idx + 1}
                </span>
                <MapPin className="size-3 text-primary" />
                {stop.city.name}
              </span>
            ))
          )}
        </div>

        {/* Action CTAs */}
        <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
          {onOpenAiSuggestions && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenAiSuggestions}
              className="text-xs font-semibold"
            >
              <Bot className="size-3.5 text-secondary mr-1" />
              <span>AI Ideas</span>
            </Button>
          )}

          <Button
            size="sm"
            onClick={onOpenAddStop}
            className="text-xs font-semibold shadow-lg shadow-primary/25"
          >
            <Plus className="size-3.5 mr-1" />
            <span>Add City Stop</span>
          </Button>
        </div>
      </div>

      {/* Progress Metric Bar */}
      <div className="grid grid-cols-3 divide-x divide-border/40 border-t border-border/40 bg-surface-muted/15 text-center text-xs py-2.5 px-4">
        <div>
          <span className="text-muted-foreground">Destinations: </span>
          <span className="font-bold text-foreground">
            {progress.totalStops} Cities
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Activities: </span>
          <span className="font-bold text-primary">
            {progress.totalActivities} Planned
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Schedule: </span>
          <span className="font-bold text-secondary">
            {progress.scheduledDays} / {durationDays} Days Active
          </span>
        </div>
      </div>
    </div>
  );
}
