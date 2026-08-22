import { MapPin, Plus, ArrowUpDown } from "lucide-react";
import type { FullItineraryResponse } from "@template/shared";
import { Button } from "@/components/ui/button";
import { StopItem } from "./stop-item";

type ItineraryStop = FullItineraryResponse["stops"][number];

interface StopListProps {
  stops: ItineraryStop[];
  selectedStopId: string | null;
  onSelectStop: (stopId: string | null) => void;
  onOpenAddStop: () => void;
  onEditStopDates: (stop: ItineraryStop) => void;
  onDeleteStop: (stopId: string) => void;
  onReorderStops: (items: { id: string; order: number }[]) => void;
  onAddActivityToStop: (stop: ItineraryStop) => void;
}

export function StopList({
  stops,
  selectedStopId,
  onSelectStop,
  onOpenAddStop,
  onEditStopDates,
  onDeleteStop,
  onReorderStops,
  onAddActivityToStop,
}: StopListProps) {
  const handleMove = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === stops.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const newStops = [...stops];
    const itemA = newStops[index]!;
    const itemB = newStops[targetIndex]!;

    newStops[index] = itemB;
    newStops[targetIndex] = itemA;

    const payload = newStops.map((s, idx) => ({
      id: s.id,
      order: idx + 1,
    }));

    onReorderStops(payload);
  };

  return (
    <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-5 border border-white/20 shadow-xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/20 text-primary">
            <MapPin className="size-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <span>Multi-City Stops</span>
              <span className="rounded-full bg-primary/20 text-primary text-[10px] font-extrabold px-2 py-0.5">
                {stops.length}
              </span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Reorder travel sequence or manage destination stays
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={onOpenAddStop}
          className="text-xs font-semibold shadow-md shadow-primary/25"
        >
          <Plus className="size-3.5 mr-1" />
          <span>Add Stop</span>
        </Button>
      </div>

      {/* Stop Items */}
      {stops.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/70 p-8 text-center space-y-3 bg-surface-muted/10">
          <MapPin className="size-10 text-muted-foreground/40 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-foreground">
              No destination stops added yet
            </p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Your itinerary starts with adding cities. Search global
              destinations and choose dates to plan day-by-day.
            </p>
          </div>
          <Button
            size="sm"
            onClick={onOpenAddStop}
            className="shadow-lg shadow-primary/25 text-xs font-semibold"
          >
            <Plus className="size-3.5 mr-1" />
            Add First Destination
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {stops.map((stop, idx) => (
            <StopItem
              key={stop.id}
              stop={stop}
              index={idx}
              totalStops={stops.length}
              isSelected={selectedStopId === stop.id}
              onSelect={() =>
                onSelectStop(selectedStopId === stop.id ? null : stop.id)
              }
              onMoveUp={() => handleMove(idx, "up")}
              onMoveDown={() => handleMove(idx, "down")}
              onEditDates={() => onEditStopDates(stop)}
              onDelete={() => onDeleteStop(stop.id)}
              onAddActivity={() => onAddActivityToStop(stop)}
            />
          ))}

          {stops.length > 1 && (
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 justify-center pt-1 italic">
              <ArrowUpDown className="size-3 text-primary-light" />
              Use up / down buttons to reorder city route sequence
            </p>
          )}
        </div>
      )}
    </div>
  );
}
