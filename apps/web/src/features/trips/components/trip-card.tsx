import { Link } from "react-router-dom";
import {
  Calendar,
  MoreVertical,
  Trash2,
  Copy,
  Edit,
  ArrowRight,
} from "lucide-react";
import type { TripResponse } from "@template/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface TripCardProps {
  trip: TripResponse;
  onEdit: (trip: TripResponse) => void;
  onDelete: (id: string) => void;
  onCopy: (id: string) => void;
}

export function TripCard({ trip, onEdit, onDelete, onCopy }: TripCardProps) {
  const [showMenu, setShowMenu] = useState(false);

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

  const startDateStr = String(trip.startDate).slice(0, 10);
  const endDateStr = String(trip.endDate).slice(0, 10);

  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden rounded-2xl p-0 border border-white/5 bg-[#1D2129] shadow-md transition-all duration-200 hover:-translate-y-1 hover:border-[#FF6B3D]/30">
      {/* Cover Image Banner */}
      <div className="relative h-52 w-full overflow-hidden">
        <img
          src={
            trip.coverImageUrl ||
            "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
          }
          alt={trip.name}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-black/30 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <Badge
            tone={getStatusTone(status)}
            className="capitalize backdrop-blur-md text-xs font-semibold px-2.5 py-0.5"
          >
            {status}
          </Badge>
          {trip.visibility === "public" && (
            <span className="rounded-full bg-emerald-500/80 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-md">
              Published
            </span>
          )}
        </div>

        {/* Menu Dropdown Button */}
        <div className="absolute top-3.5 right-3.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="flex size-8.5 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-colors cursor-pointer"
            >
              <MoreVertical className="size-4" />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 mt-1 w-40 rounded-xl border border-white/10 bg-[#13181F] p-1.5 shadow-2xl z-20"
                onClick={() => setShowMenu(false)}
              >
                <button
                  type="button"
                  onClick={() => onEdit(trip)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#F7F8FA] hover:bg-white/5 transition-colors cursor-pointer font-medium"
                >
                  <Edit className="size-4 text-[#FF6B3D]" />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => onCopy(trip.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#F7F8FA] hover:bg-white/5 transition-colors cursor-pointer font-medium"
                >
                  <Copy className="size-4 text-[#FFC87A]" />
                  Duplicate Trip
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(trip.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer font-medium"
                >
                  <Trash2 className="size-4" />
                  Delete Trip
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom image overlay text */}
        <div className="absolute bottom-3.5 left-4 right-4 text-white">
          <p className="text-xs sm:text-sm font-semibold text-[#FFC87A] flex items-center gap-1.5">
            <Calendar className="size-3.5 text-[#FFC87A]" />
            {startDateStr} → {endDateStr}
          </p>
          <h3 className="font-heading text-lg sm:text-xl font-bold leading-tight mt-1 text-[#F7F8FA] line-clamp-1">
            {trip.name}
          </h3>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div>
          {trip.description && (
            <p className="text-xs sm:text-sm text-[#A1A7B3] line-clamp-2 leading-relaxed">
              {trip.description}
            </p>
          )}
        </div>

        {/* Card Footer */}
        <div className="pt-3.5 border-t border-white/5 space-y-3">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-[#A1A7B3] font-medium">
              <span>{trip._count?.stops ?? 0} Stops</span>
              <span>•</span>
              <span>{trip._count?.plannedItems ?? 0} Activities</span>
            </div>
            <span className="font-bold text-[#FF6B3D] capitalize">
              {trip.visibility}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link to={`/app/trips/${trip.id}/builder`} className="w-full">
              <Button
                size="sm"
                className="w-full text-xs sm:text-sm font-bold shadow-xs h-9"
              >
                <span>Builder</span>
                <ArrowRight className="size-3.5 ml-1" />
              </Button>
            </Link>
            <Link to={`/app/trips/${trip.id}/timeline`} className="w-full">
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs sm:text-sm font-semibold border-white/10 bg-[#13181F] h-9"
              >
                <span>Timeline</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
