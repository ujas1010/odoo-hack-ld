import {
  Clock,
  ChevronUp,
  ChevronDown,
  Edit,
  Trash2,
  AlertTriangle,
  FileText,
} from "lucide-react";
import type { ItineraryDayActivity } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";

interface PlannedActivityCardProps {
  activity: ItineraryDayActivity;
  index: number;
  totalInDay: number;
  hasConflict?: boolean;
  conflictReason?: string;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function PlannedActivityCard({
  activity,
  index,
  totalInDay,
  hasConflict,
  conflictReason,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
}: PlannedActivityCardProps) {
  const getCategoryTone = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "sightseeing":
        return "primary";
      case "food & drink":
        return "warning";
      case "culture":
        return "secondary";
      case "adventure":
        return "danger";
      case "nature":
        return "success";
      default:
        return "neutral";
    }
  };

  return (
    <div
      className={`group relative rounded-2xl border transition-all p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
        hasConflict
          ? "border-amber-500/80 bg-amber-500/10 shadow-lg shadow-amber-500/10"
          : "border-border/50 bg-white/5 dark:bg-black/20 hover:border-primary/40 hover:bg-white/10"
      }`}
    >
      {/* Left side: Time & Reorder & Image */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Reorder Up/Down */}
        <div className="flex flex-col items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            className="flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-20 transition-colors"
            title="Move Activity Up"
          >
            <ChevronUp className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalInDay - 1}
            className="flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-20 transition-colors"
            title="Move Activity Down"
          >
            <ChevronDown className="size-3.5" />
          </button>
        </div>

        {/* Time Badge */}
        <div className="flex flex-col items-center justify-center rounded-xl bg-surface-muted/60 px-2.5 py-1 text-center shrink-0 border border-border/40">
          <Clock className="size-3 text-primary mb-0.5" />
          <span className="text-xs font-bold text-foreground">
            {activity.startTime || "Anytime"}
          </span>
        </div>

        {/* Activity Image */}
        {activity.imageUrl && (
          <div className="relative size-14 rounded-xl overflow-hidden shrink-0 border border-white/10 hidden sm:block">
            <img
              src={activity.imageUrl}
              alt={activity.name}
              className="size-full object-cover"
            />
          </div>
        )}

        {/* Info */}
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-foreground line-clamp-1">
              {activity.name}
            </h4>
            <Badge
              tone={getCategoryTone(activity.category)}
              className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0"
            >
              {activity.category}
            </Badge>

            {hasConflict && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-500 border border-amber-500/40">
                <AlertTriangle className="size-2.5" />
                <span>{conflictReason || "Time Conflict"}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            {activity.durationMinutes && (
              <span>
                Duration: {Math.floor(activity.durationMinutes / 60)}h{" "}
                {activity.durationMinutes % 60 > 0
                  ? `${activity.durationMinutes % 60}m`
                  : ""}
              </span>
            )}
            <span>•</span>
            <span className="font-semibold text-primary">
              Cost: {formatINR(activity.cost)}
            </span>
          </div>

          {activity.notes && (
            <p className="text-[11px] text-muted-foreground line-clamp-1 italic flex items-center gap-1">
              <FileText className="size-2.5 text-muted-foreground/70" />
              {activity.notes}
            </p>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="flex size-7 items-center justify-center rounded-lg bg-surface-muted/60 text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors"
            title="Edit Activity"
          >
            <Edit className="size-3.5 text-primary" />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="flex size-7 items-center justify-center rounded-lg bg-surface-muted/60 text-muted-foreground hover:bg-danger-light/20 hover:text-danger transition-colors"
            title="Delete Activity"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
