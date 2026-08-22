import {
  MapPin,
  Calendar,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FullItineraryResponse } from "@template/shared";

interface StopsManagerProps {
  stops: FullItineraryResponse["stops"];
  onOpenAddStop: () => void;
  onDeleteStop: (stopId: string) => void;
  onReorderStops: (stops: { id: string; order: number }[]) => void;
}

export function StopsManager({
  stops,
  onOpenAddStop,
  onDeleteStop,
  onReorderStops,
}: StopsManagerProps) {
  const handleMove = (index: number, direction: "up" | "down") => {
    const newStops = [...stops];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newStops.length) return;

    const temp = newStops[index]!;
    newStops[index] = newStops[targetIndex]!;
    newStops[targetIndex] = temp;

    const payload = newStops.map((s, idx) => ({ id: s.id, order: idx + 1 }));
    onReorderStops(payload);
  };

  return (
    <Card className="p-6 rounded-3xl space-y-5">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">
            Multi-City Route Sequence
          </h3>
          <p className="text-xs text-muted-foreground">
            {stops.length} {stops.length === 1 ? "destination" : "destinations"}{" "}
            mapped in chronological order.
          </p>
        </div>

        <Button
          size="sm"
          onClick={onOpenAddStop}
          className="font-semibold shadow-md shadow-primary/20"
        >
          <Plus className="size-4" />
          <span>Add City</span>
        </Button>
      </div>

      {stops.length > 0 ? (
        <div className="space-y-3">
          {stops.map((stop, index) => (
            <div
              key={stop.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border bg-surface-muted/30 p-4 transition-all hover:bg-surface-muted/50"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-white font-bold text-xs shadow-sm">
                  {index + 1}
                </div>

                <img
                  src={
                    stop.city.imageUrl ||
                    "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=300&q=80"
                  }
                  alt={stop.city.name}
                  className="size-14 rounded-xl object-cover shrink-0"
                />

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-foreground">
                      {stop.city.name}
                    </h4>
                    <span className="text-xs text-muted-foreground">
                      • {stop.city.country}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-primary" />
                    {stop.arrivalDate.slice(0, 10)} →{" "}
                    {stop.departureDate.slice(0, 10)}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <Badge tone="primary" className="text-[10px] px-2 py-0">
                      {stop.daysCount} Days
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {stop.activitiesCount} Scheduled
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 self-end sm:self-center">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={index === 0}
                  onClick={() => handleMove(index, "up")}
                  className="size-8 p-0"
                  title="Move stop earlier"
                >
                  <ArrowUp className="size-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={index === stops.length - 1}
                  onClick={() => handleMove(index, "down")}
                  className="size-8 p-0"
                  title="Move stop later"
                >
                  <ArrowDown className="size-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteStop(stop.id)}
                  className="size-8 p-0 text-danger hover:bg-danger-light/20 ml-2"
                  title="Remove stop"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center space-y-3">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MapPin className="size-6" />
          </div>
          <p className="text-sm font-semibold">No stops added yet</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Add destination cities along your route to organize days and
            schedule activities.
          </p>
          <Button size="sm" onClick={onOpenAddStop}>
            <Plus className="size-4" />
            <span>Add First City</span>
          </Button>
        </div>
      )}
    </Card>
  );
}
