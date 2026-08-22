import { MapPin, Plus, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ItineraryDaySchedule } from "@template/shared";

interface DayScheduleCardProps {
  day: ItineraryDaySchedule;
  onOpenAddActivity: (date: string, stopId: string, cityName?: string) => void;
  onDeleteActivity: (stopId: string, plannedActivityId: string) => void;
}

export function DayScheduleCard({
  day,
  onOpenAddActivity,
  onDeleteActivity,
}: DayScheduleCardProps) {
  const hasStop = Boolean(day.stop);

  return (
    <Card className="p-5 rounded-3xl space-y-4 border border-white/10 hover:border-primary/30 transition-all">
      {/* Day Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-extrabold text-sm">
            D{day.dayNumber}
          </div>
          <div>
            <h4 className="font-bold text-foreground text-sm sm:text-base flex items-center gap-2">
              <span>{day.formattedDate}</span>
              {day.stop && (
                <span className="inline-flex items-center gap-1 rounded-md bg-secondary/15 px-2 py-0.5 text-xs font-semibold text-secondary">
                  <MapPin className="size-3" />
                  {day.stop.cityName}
                </span>
              )}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-success">
            Day Total: ${day.totalDayCost.toLocaleString()}
          </span>

          {hasStop && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                onOpenAddActivity(day.date, day.stop!.id, day.stop!.cityName)
              }
              className="h-8 px-2.5 text-xs font-semibold"
            >
              <Plus className="size-3.5 mr-1" />
              <span>Activity</span>
            </Button>
          )}
        </div>
      </div>

      {/* Activities List for this Day */}
      {!hasStop ? (
        <div className="p-4 text-center rounded-2xl bg-surface-muted/30 border border-dashed border-border/60">
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
            <AlertCircle className="size-3.5 text-amber-400" />
            No destination stop assigned for this day yet. Add a city stop in
            the Route section.
          </p>
        </div>
      ) : day.activities.length > 0 ? (
        <div className="space-y-2.5">
          {day.activities.map((act) => (
            <div
              key={act.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border/50 bg-surface-muted/30 p-3 transition-all hover:bg-surface-muted/60"
            >
              <div className="flex items-center gap-3">
                {act.startTime ? (
                  <span className="rounded-lg bg-surface px-2 py-1 text-xs font-bold text-primary shrink-0 shadow-xs">
                    {act.startTime}
                  </span>
                ) : (
                  <span className="rounded-lg bg-surface px-2 py-1 text-xs text-muted-foreground shrink-0">
                    Anytime
                  </span>
                )}

                {act.imageUrl && (
                  <img
                    src={act.imageUrl}
                    alt={act.name}
                    className="size-10 rounded-lg object-cover shrink-0"
                  />
                )}

                <div>
                  <div className="flex items-center gap-2">
                    <h5 className="font-bold text-xs sm:text-sm text-foreground">
                      {act.name}
                    </h5>
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground">
                      • {act.category}
                    </span>
                  </div>

                  {act.notes && (
                    <p className="text-[11px] text-muted-foreground line-clamp-1 italic">
                      "{act.notes}"
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">
                  ${Number(act.cost).toLocaleString()}
                </span>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteActivity(act.stopId, act.id)}
                  className="size-7 p-0 text-danger hover:bg-danger-light/20"
                  title="Remove activity"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-3 text-center rounded-2xl bg-surface-muted/20">
          <p className="text-xs text-muted-foreground">
            No activities scheduled for this day yet. Click "+ Activity" to add
            sightseeing or dining.
          </p>
        </div>
      )}
    </Card>
  );
}
