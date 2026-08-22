import { useState, useMemo } from "react";
import {
  Calendar,
  MapPin,
  Plus,
  Compass,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import type {
  FullItineraryResponse,
  ItineraryDayActivity,
  ItineraryDaySchedule,
} from "@template/shared";
import { Button } from "@/components/ui/button";
import { PlannedActivityCard } from "./planned-activity-card";
import { formatINR } from "@/lib/format";

type ItineraryStop = FullItineraryResponse["stops"][number];

interface DaySchedulePanelProps {
  days: ItineraryDaySchedule[];
  stops: ItineraryStop[];
  selectedStopId: string | null;
  onOpenActivityDrawer: (dayDate: string, stop: ItineraryStop) => void;
  onEditActivity: (activity: ItineraryDayActivity) => void;
  onDeleteActivity: (stopId: string, plannedActivityId: string) => void;
  onReorderActivities: (
    stopId: string,
    items: { id: string; order: number }[],
  ) => void;
  onOpenAddStop: () => void;
}

// Convert "HH:MM" to minutes from midnight
function timeToMinutes(timeStr: string | null): number | null {
  if (!timeStr) return null;
  const parts = timeStr.split(":");
  if (parts.length !== 2) return null;
  const hours = parseInt(parts[0]!, 10);
  const minutes = parseInt(parts[1]!, 10);
  if (isNaN(hours) || isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

export function DaySchedulePanel({
  days,
  stops,
  selectedStopId,
  onOpenActivityDrawer,
  onEditActivity,
  onDeleteActivity,
  onReorderActivities,
  onOpenAddStop,
}: DaySchedulePanelProps) {
  const [selectedDayFilter, setSelectedDayFilter] = useState<number | "all">(
    "all",
  );

  // Filter days based on stop selection and day filter
  const visibleDays = useMemo(() => {
    return days.filter((day) => {
      const matchesStop =
        !selectedStopId || (day.stop && day.stop.id === selectedStopId);
      const matchesDay =
        selectedDayFilter === "all" || day.dayNumber === selectedDayFilter;
      return matchesStop && matchesDay;
    });
  }, [days, selectedStopId, selectedDayFilter]);

  // Conflict calculation map: dayNumber -> { hasConflict: boolean, conflictingIds: Set<string>, reason: string }
  const conflictMap = useMemo(() => {
    const map = new Map<
      number,
      { hasConflict: boolean; conflictingIds: Set<string>; reason: string }
    >();

    for (const day of days) {
      const conflictingIds = new Set<string>();
      const timeSlots: {
        id: string;
        start: number;
        end: number;
        timeStr: string;
      }[] = [];

      for (const act of day.activities) {
        const startMin = timeToMinutes(act.startTime);
        if (startMin !== null) {
          const duration = act.durationMinutes || 90; // default 1.5h if unspecified
          timeSlots.push({
            id: act.id,
            start: startMin,
            end: startMin + duration,
            timeStr: act.startTime!,
          });
        }
      }

      let reason = "";
      for (let i = 0; i < timeSlots.length; i++) {
        for (let j = i + 1; j < timeSlots.length; j++) {
          const slotA = timeSlots[i]!;
          const slotB = timeSlots[j]!;

          // Check overlap: slotA.start < slotB.end && slotB.start < slotA.end
          if (slotA.start < slotB.end && slotB.start < slotA.end) {
            conflictingIds.add(slotA.id);
            conflictingIds.add(slotB.id);
            if (!reason) {
              if (slotA.start === slotB.start) {
                reason = `Concurrent start at ${slotA.timeStr}`;
              } else {
                reason = `Time overlap around ${slotA.timeStr}`;
              }
            }
          }
        }
      }

      map.set(day.dayNumber, {
        hasConflict: conflictingIds.size > 0,
        conflictingIds,
        reason,
      });
    }

    return map;
  }, [days]);

  const handleMoveActivity = (
    day: ItineraryDaySchedule,
    index: number,
    direction: "up" | "down",
  ) => {
    if (
      !day.stop ||
      (direction === "up" && index === 0) ||
      (direction === "down" && index === day.activities.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const newActs = [...day.activities];
    const actA = newActs[index]!;
    const actB = newActs[targetIndex]!;

    newActs[index] = actB;
    newActs[targetIndex] = actA;

    const payload = newActs.map((a, idx) => ({
      id: a.id,
      order: idx + 1,
    }));

    onReorderActivities(day.stop.id, payload);
  };

  return (
    <div className="space-y-6">
      {/* Top Days Navigation & Filters */}
      <div className="surface-card rounded-3xl p-5 border border-white/20 shadow-xl backdrop-blur-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-secondary" />
            <h3 className="text-sm font-bold text-foreground">
              Day-by-Day Activity Schedule
            </h3>
          </div>

          <span className="text-xs font-semibold text-muted-foreground">
            {days.length} Total Days
          </span>
        </div>

        {/* Day Pills Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none text-xs">
          <button
            type="button"
            onClick={() => setSelectedDayFilter("all")}
            className={`rounded-xl px-3 py-1.5 font-bold transition-all whitespace-nowrap ${
              selectedDayFilter === "all"
                ? "bg-secondary text-white shadow-md shadow-secondary/30"
                : "bg-surface-muted/50 border border-border/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            All Days ({days.length})
          </button>

          {days.map((day) => {
            const conflict = conflictMap.get(day.dayNumber);
            const hasConflict = conflict?.hasConflict;

            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => setSelectedDayFilter(day.dayNumber)}
                className={`relative rounded-xl px-3 py-1.5 font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  selectedDayFilter === day.dayNumber
                    ? "bg-secondary text-white shadow-md shadow-secondary/30"
                    : "bg-surface-muted/50 border border-border/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>Day {day.dayNumber}</span>
                {day.stop && (
                  <span className="text-[10px] opacity-75">
                    ({day.stop.cityName})
                  </span>
                )}
                {hasConflict && (
                  <span className="size-2 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Days List */}
      {stops.length === 0 ? (
        <div className="surface-card rounded-3xl p-10 text-center space-y-4 border border-dashed border-border/70">
          <Compass className="size-12 text-muted-foreground/40 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground">
              Add a City Stop to Build Your Day Schedule
            </h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Once you add destination cities to your trip, days will
              automatically populate with schedule slots and activity
              recommendations.
            </p>
          </div>
          <Button
            size="sm"
            onClick={onOpenAddStop}
            className="shadow-lg shadow-primary/25 text-xs font-semibold"
          >
            <Plus className="size-3.5 mr-1" />
            Add Destination Stop
          </Button>
        </div>
      ) : visibleDays.length === 0 ? (
        <div className="surface-card rounded-3xl p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-foreground">
            No days match current filter
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDayFilter("all")}
          >
            Show All Days
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleDays.map((day) => {
            const conflict = conflictMap.get(day.dayNumber);
            const currentStop = stops.find((s) => s.id === day.stop?.id);

            return (
              <div
                key={day.dayNumber}
                className="surface-card rounded-3xl border border-white/20 p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4"
              >
                {/* Day Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-xl bg-secondary/20 text-secondary text-xs font-black px-2.5 py-1">
                        DAY {day.dayNumber}
                      </span>
                      <h4 className="text-base font-bold text-foreground">
                        {day.formattedDate || day.date}
                      </h4>
                    </div>

                    {day.stop ? (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                        <MapPin className="size-3 text-primary" />
                        <span>
                          {day.stop.cityName}, {day.stop.country}
                        </span>
                        {day.isFirstDayOfStop && (
                          <span className="rounded-full bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.2">
                            Arrival Day
                          </span>
                        )}
                        {day.isLastDayOfStop && (
                          <span className="rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold px-2 py-0.2">
                            Departure Day
                          </span>
                        )}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">
                        Transit / Unassigned City
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Day Cost Total */}
                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                        Day Total
                      </span>
                      <p className="text-sm font-black text-foreground">
                        {formatINR(day.totalDayCost)}
                      </p>
                    </div>

                    {/* Add Activity Button for this day */}
                    {currentStop && (
                      <Button
                        size="sm"
                        onClick={() =>
                          onOpenActivityDrawer(day.date, currentStop)
                        }
                        className="text-xs font-semibold shadow-md shadow-secondary/25 bg-secondary hover:bg-secondary-dark text-white h-8"
                      >
                        <Plus className="size-3.5 mr-1" />
                        <span>Add Activity</span>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Inline Conflict Warning Alert if any */}
                {conflict?.hasConflict && (
                  <div className="rounded-2xl border border-amber-500/50 bg-amber-500/10 p-3 flex items-start gap-2.5 text-amber-500 animate-slide-down">
                    <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold">
                        Schedule Overlap Warning: {conflict.reason}
                      </p>
                      <p className="text-amber-500/80">
                        Two or more activities have conflicting or overlapping
                        schedules. You can edit their start times or reorder
                        them.
                      </p>
                    </div>
                  </div>
                )}

                {/* Planned Activities List */}
                {day.activities.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/60 p-6 text-center space-y-2.5 bg-surface-muted/10">
                    <p className="text-xs font-semibold text-foreground">
                      No activities planned for Day {day.dayNumber}
                    </p>
                    <p className="text-[11px] text-muted-foreground max-w-xs mx-auto">
                      {day.stop
                        ? `Explore museums, culinary gems, and walking tours in ${day.stop.cityName}.`
                        : "Plan your transit or free discovery time."}
                    </p>
                    {currentStop && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onOpenActivityDrawer(day.date, currentStop)
                        }
                        className="text-xs font-semibold h-7"
                      >
                        <Sparkles className="size-3 text-secondary mr-1" />
                        Browse {currentStop.city.name} Activities
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {day.activities.map((act, idx) => (
                      <PlannedActivityCard
                        key={act.id}
                        activity={act}
                        index={idx}
                        totalInDay={day.activities.length}
                        hasConflict={conflict?.conflictingIds.has(act.id)}
                        conflictReason={conflict?.reason}
                        onMoveUp={() => handleMoveActivity(day, idx, "up")}
                        onMoveDown={() => handleMoveActivity(day, idx, "down")}
                        onEdit={() => onEditActivity(act)}
                        onDelete={() => onDeleteActivity(act.stopId, act.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
