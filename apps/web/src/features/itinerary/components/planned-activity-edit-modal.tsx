import { useState, useEffect } from "react";
import { X, Calendar, Clock, DollarSign, Edit } from "lucide-react";
import type {
  ItineraryDayActivity,
  UpdatePlannedActivityInput,
} from "@template/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

interface PlannedActivityEditModalProps {
  activity: ItineraryDayActivity | null;
  isOpen: boolean;
  onClose: () => void;
  stopArrivalDate?: string;
  stopDepartureDate?: string;
  onSubmit: (
    stopId: string,
    plannedActivityId: string,
    payload: UpdatePlannedActivityInput,
  ) => Promise<void>;
  isLoading?: boolean;
}

export function PlannedActivityEditModal({
  activity,
  isOpen,
  onClose,
  stopArrivalDate,
  stopDepartureDate,
  onSubmit,
  isLoading = false,
}: PlannedActivityEditModalProps) {
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [cost, setCost] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (activity) {
      setDate(String(activity.date).slice(0, 10));
      setStartTime(activity.startTime || "");
      setCost(String(activity.cost));
      setNotes(activity.notes || "");
    }
  }, [activity, isOpen]);

  if (!isOpen || !activity) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      toast.error("Please specify a date.");
      return;
    }

    const costNum = Number(cost);

    await onSubmit(activity.stopId, activity.id, {
      date,
      startTime: startTime || null,
      cost: isNaN(costNum) ? Number(activity.cost) : costNum,
      notes: notes || null,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl border border-white/20 bg-surface p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <Edit className="size-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground line-clamp-1">
                Edit Activity: {activity.name}
              </h3>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                {activity.category}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-surface-muted transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5 text-primary" /> Scheduled Date *
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={
                  stopArrivalDate
                    ? String(stopArrivalDate).slice(0, 10)
                    : undefined
                }
                max={
                  stopDepartureDate
                    ? String(stopDepartureDate).slice(0, 10)
                    : undefined
                }
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Clock className="size-3.5 text-primary" /> Start Time (HH:MM)
              </label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <DollarSign className="size-3.5 text-primary" /> Cost Override ($)
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Notes / Booking References
            </label>
            <textarea
              className="w-full rounded-xl border border-white/10 bg-white/5 dark:bg-black/20 p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Reservation confirmed for 4 people..."
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isLoading}
              className="font-semibold shadow-md shadow-primary/25"
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
