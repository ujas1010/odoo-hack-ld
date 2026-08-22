import { Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useAiSuggestions } from "../hooks/use-itinerary";
import type {
  AddPlannedActivityInput,
  FullItineraryResponse,
  AiSuggestedActivityItem,
} from "@template/shared";
import toast from "react-hot-toast";

interface AiSuggestionsPanelProps {
  tripId: string;
  stops: FullItineraryResponse["stops"];
  onAddActivity: (
    stopId: string,
    payload: AddPlannedActivityInput,
  ) => Promise<void>;
}

export function AiSuggestionsPanel({
  tripId,
  stops,
  onAddActivity,
}: AiSuggestionsPanelProps) {
  const {
    data: suggestions,
    isPending,
    refetch,
    isFetching,
  } = useAiSuggestions(tripId);

  if (stops.length === 0) return null;

  const allSuggestions = suggestions || [];

  const handleQuickAdd = async (sug: AiSuggestedActivityItem) => {
    // Find matching stop for the activity's city
    const targetStop =
      stops.find(
        (s) => s.city.name.toLowerCase() === sug.cityName.toLowerCase(),
      ) ||
      stops.find((s) => s.id === sug.stopId) ||
      stops[0];

    if (!targetStop) {
      toast.error("Please add a stop first.");
      return;
    }

    await onAddActivity(targetStop.id, {
      activityId: sug.activityId,
      date: sug.date || targetStop.arrivalDate.slice(0, 10),
      cost: Number(sug.estimatedCost) || 0,
      notes: sug.reason,
    });
  };

  return (
    <Card className="p-6 rounded-3xl space-y-4 border border-secondary/30 bg-gradient-to-br from-secondary/5 via-surface to-surface">
      <div className="flex items-center justify-between border-b border-border/40 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm sm:text-base text-foreground">
              Smart AI Suggestions
            </h4>
            <p className="text-xs text-muted-foreground">
              Curated highlights based on your route destinations.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="text-xs"
        >
          {isFetching ? "Refreshing..." : "Refresh Suggestions"}
        </Button>
      </div>

      {isPending ? (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      ) : allSuggestions.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {allSuggestions.map((sug, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between p-3.5 rounded-2xl border border-border/60 bg-surface space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                    {sug.cityName}
                  </span>
                  <span className="text-xs font-bold text-success">
                    ${Number(sug.estimatedCost).toLocaleString()}
                  </span>
                </div>

                <h5 className="font-bold text-sm text-foreground">
                  {sug.activityName}
                </h5>
                {sug.reason && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {sug.reason}
                  </p>
                )}
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => handleQuickAdd(sug)}
                className="w-full text-xs font-semibold hover:bg-secondary/10 hover:text-secondary"
              >
                <Plus className="size-3.5 mr-1" />
                <span>Add to {sug.cityName}</span>
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-center text-muted-foreground py-3">
          All recommended activities have been added to your route!
        </p>
      )}
    </Card>
  );
}
