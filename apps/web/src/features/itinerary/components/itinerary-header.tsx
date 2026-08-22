import { useState } from "react";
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
  LayoutGrid,
  Route,
  CalendarDays,
  DollarSign,
} from "lucide-react";

import type { FullItineraryResponse } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareModal } from "@/features/share/components/share-modal";
import { AiSuggestionsModal } from "./ai-suggestions-modal";

interface ItineraryHeaderProps {
  itinerary: FullItineraryResponse;
  activeTab?: "builder" | "timeline" | "calendar" | "budget";
  onOpenAddStop?: () => void;
  onEditTrip?: () => void;
  onOpenAiSuggestions?: () => void;
  onOpenShareModal?: () => void;
}

export function ItineraryHeader({
  itinerary,
  activeTab = "builder",
  onOpenAddStop,
  onEditTrip,
  onOpenAiSuggestions,
  onOpenShareModal,
}: ItineraryHeaderProps) {
  const { trip, durationDays, stops, progress } = itinerary;
  const [isInternalShareOpen, setIsInternalShareOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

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

  const navTabs = [
    {
      id: "builder",
      label: "Builder",
      icon: LayoutGrid,
      path: `/app/trips/${trip.id}/builder`,
    },
    {
      id: "timeline",
      label: "Timeline View",
      icon: Route,
      path: `/app/trips/${trip.id}/timeline`,
    },
    {
      id: "calendar",
      label: "Calendar Grid",
      icon: CalendarDays,
      path: `/app/trips/${trip.id}/calendar`,
    },
    {
      id: "budget",
      label: "Budget & Expenses",
      icon: DollarSign,
      path: `/app/trips/${trip.id}/budget`,
    },
  ] as const;

  const handleShareClick = () => {
    if (onOpenShareModal) {
      onOpenShareModal();
    } else {
      setIsInternalShareOpen(true);
    }
  };

  const handleAiClick = () => {
    if (onOpenAiSuggestions) {
      onOpenAiSuggestions();
    } else {
      setIsAiModalOpen(true);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-[#1D2129] shadow-xl space-y-0">
      {/* Cover Image Backdrop */}
      <div className="relative h-48 sm:h-56 w-full overflow-hidden">
        <img
          src={
            trip.coverImageUrl ||
            "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
          }
          alt={trip.name}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-[#1D2129]/60 to-[#0B0D10]/40" />

        {/* Back Link */}
        <div className="absolute top-4 left-4 z-10">
          <Link
            to="/app/trips"
            className="flex items-center gap-1.5 rounded-full bg-[#0B0D10]/70 px-3 py-1.5 text-xs font-semibold text-[#F7F8FA] backdrop-blur-md hover:bg-[#0B0D10] border border-white/10 transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>My Trips</span>
          </Link>
        </div>

        {/* Top Right Actions */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={handleShareClick}
            className="flex items-center gap-1.5 rounded-full bg-[#0B0D10]/70 px-3.5 py-1.5 text-xs font-semibold text-[#F7F8FA] backdrop-blur-md hover:bg-[#0B0D10] border border-white/10 transition-colors shadow-sm cursor-pointer"
          >
            <Share2 className="size-3.5 text-[#FF6B3D]" />
            <span>Share Trip</span>
          </button>

          {onEditTrip && (
            <button
              type="button"
              onClick={onEditTrip}
              className="flex items-center gap-1.5 rounded-full bg-[#0B0D10]/70 px-3.5 py-1.5 text-xs font-semibold text-[#F7F8FA] backdrop-blur-md hover:bg-[#0B0D10] border border-white/10 transition-colors shadow-sm cursor-pointer"
            >
              <Edit className="size-3.5" />
              <span className="hidden sm:inline">Edit Trip</span>
            </button>
          )}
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
            <span className="rounded-full bg-[#0B0D10]/60 px-2.5 py-0.5 text-xs font-medium text-[#F7F8FA] backdrop-blur-md border border-white/10 flex items-center gap-1">
              <Calendar className="size-3 text-[#FFC87A]" />
              {startDateStr} → {endDateStr}
            </span>
            <span className="rounded-full bg-[#FF6B3D]/80 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-md flex items-center gap-1">
              <Clock className="size-3" />
              {durationDays} Days
            </span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F7F8FA]">
            {trip.name}
          </h1>

          {trip.description && (
            <p className="text-xs sm:text-sm text-[#A1A7B3] line-clamp-1 max-w-3xl">
              {trip.description}
            </p>
          )}
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="bg-[#1D2129] border-t border-white/5 px-4 sm:px-6 pt-3 pb-0 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
                  isActive
                    ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/25"
                    : "text-[#A1A7B3] hover:bg-white/5 hover:text-[#F7F8FA]"
                }`}
              >
                <Icon className="size-3.5 shrink-0" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Action CTAs */}
        <div className="flex items-center gap-2 shrink-0 pb-3 sm:pb-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleAiClick}
            className="text-xs font-semibold h-8 border-white/10 bg-[#13181F]"
          >
            <Bot className="size-3.5 text-[#FFC87A] mr-1" />
            <span className="hidden sm:inline">AI Ideas</span>
          </Button>

          {onOpenAddStop && (
            <Button
              size="sm"
              onClick={onOpenAddStop}
              className="text-xs font-bold shadow-xs h-8"
            >
              <Plus className="size-3.5 mr-1" />
              <span>Add Stop</span>
            </Button>
          )}
        </div>
      </div>

      {/* Header Route & Metrics Bar */}
      <div className="p-4 bg-[#13181F] flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-white/5 text-xs">
        {/* Destination stops route tags */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[#6E7480] uppercase tracking-wider text-[11px]">
            Route:
          </span>
          {stops.length === 0 ? (
            <span className="text-[#A1A7B3] italic text-xs">
              No destination stops added yet. Click &quot;Add Stop&quot; to plan
              your cities.
            </span>
          ) : (
            stops.map((stop, idx) => (
              <span
                key={stop.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/5 bg-[#1D2129] px-2.5 py-1 font-semibold text-[#F7F8FA] shadow-xs"
              >
                <span className="flex size-4 items-center justify-center rounded-full bg-[#FF6B3D]/20 text-[10px] font-extrabold text-[#FF6B3D]">
                  {idx + 1}
                </span>
                <MapPin className="size-3 text-[#FF6B3D]" />
                {stop.city.name}
              </span>
            ))
          )}
        </div>

        {/* Quick summary stats */}
        <div className="flex items-center gap-4 text-[#A1A7B3] self-end md:self-auto shrink-0 font-medium text-xs">
          <span>
            <strong className="text-[#F7F8FA] font-bold">
              {progress.totalStops}
            </strong>{" "}
            Cities
          </span>
          <span>•</span>
          <span>
            <strong className="text-[#FF6B3D] font-bold">
              {progress.totalActivities}
            </strong>{" "}
            Activities
          </span>
          <span>•</span>
          <span>
            <strong className="text-[#FFC87A] font-bold">
              {progress.scheduledDays}
            </strong>
            /{durationDays} Active Days
          </span>
        </div>
      </div>

      {/* Share Modal Dialog */}
      <ShareModal
        isOpen={isInternalShareOpen}
        onClose={() => setIsInternalShareOpen(false)}
        tripId={trip.id}
        tripName={trip.name}
        shareSlug={trip.shareSlug}
        isPublic={trip.visibility === "public" || Boolean(trip.shareSlug)}
      />

      {/* AI Suggestions Modal */}
      <AiSuggestionsModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        tripId={trip.id}
        stops={stops}
      />
    </div>
  );
}
