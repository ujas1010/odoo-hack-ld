import {
  MapPin,
  Calendar,
  ChevronUp,
  ChevronDown,
  Trash2,
  Edit,
  Plus,
  Compass,
} from "lucide-react";
import type { FullItineraryResponse } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { costTier } from "@/lib/format";

type ItineraryStop = FullItineraryResponse["stops"][number];

interface StopItemProps {
  stop: ItineraryStop;
  index: number;
  totalStops: number;
  isSelected?: boolean;
  onSelect?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onEditDates?: () => void;
  onDelete?: () => void;
  onAddActivity?: () => void;
}

export function StopItem({
  stop,
  index,
  totalStops,
  isSelected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onEditDates,
  onDelete,
  onAddActivity,
}: StopItemProps) {
  const arrivalStr = String(stop.arrivalDate).slice(0, 10);
  const departureStr = String(stop.departureDate).slice(0, 10);

  return (
    <div
      onClick={onSelect}
      className={`group relative rounded-2xl border transition-all p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer ${
        isSelected
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/10 ring-2 ring-primary/30"
          : "border-border/60 bg-surface-card hover:border-primary/40 hover:bg-white/10"
      }`}
    >
      {/* Left info & image */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Reorder Buttons & Number */}
        <div
          className="flex flex-col items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            className="flex size-6 items-center justify-center rounded-lg bg-surface-muted/60 text-muted-foreground hover:bg-primary hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Move Stop Up"
          >
            <ChevronUp className="size-3.5" />
          </button>

          <span className="flex size-7 items-center justify-center rounded-xl bg-primary/20 text-xs font-black text-primary">
            #{index + 1}
          </span>

          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalStops - 1}
            className="flex size-6 items-center justify-center rounded-lg bg-surface-muted/60 text-muted-foreground hover:bg-primary hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Move Stop Down"
          >
            <ChevronDown className="size-3.5" />
          </button>
        </div>

        {/* City Thumbnail */}
        <div className="relative size-16 sm:size-20 rounded-2xl overflow-hidden shrink-0 border border-white/20">
          <img
            src={
              stop.city.imageUrl ||
              "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80"
            }
            alt={stop.city.name}
            className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Details */}
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-bold text-foreground truncate">
              {stop.city.name}
            </h4>
            <Badge
              tone="primary"
              className="text-[10px] px-1.5 py-0 font-semibold"
            >
              <MapPin className="size-2.5 mr-0.5" />
              {stop.city.country}
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="size-3 text-primary-light" />
            <span>
              {arrivalStr} → {departureStr}
            </span>
            <span className="font-semibold text-foreground">
              ({stop.daysCount} {stop.daysCount === 1 ? "day" : "days"})
            </span>
          </p>

          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-0.5">
            <span className="flex items-center gap-1 font-semibold text-secondary">
              <Compass className="size-3" />
              {stop.activitiesCount}{" "}
              {stop.activitiesCount === 1 ? "Activity" : "Activities"}
            </span>
            <span>•</span>
            <span>Cost: {costTier(stop.city.costIndex)}</span>
          </div>
        </div>
      </div>

      {/* Right Action buttons */}
      <div
        className="flex items-center gap-2 self-end sm:self-center shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {onAddActivity && (
          <Button
            size="sm"
            variant="outline"
            onClick={onAddActivity}
            className="text-xs font-semibold h-8"
          >
            <Plus className="size-3.5 mr-1 text-secondary" />
            <span>Add Activity</span>
          </Button>
        )}

        {onEditDates && (
          <button
            type="button"
            onClick={onEditDates}
            className="flex size-8 items-center justify-center rounded-xl bg-surface-muted/60 text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors"
            title="Edit Stop Dates"
          >
            <Edit className="size-3.5 text-primary" />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="flex size-8 items-center justify-center rounded-xl bg-surface-muted/60 text-muted-foreground hover:bg-danger-light/20 hover:text-danger transition-colors"
            title="Delete Stop"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
