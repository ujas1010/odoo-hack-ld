import { useState } from "react";
import {
  Sparkles,
  Bot,
  Clock,
  DollarSign,
  Plus,
  Check,
  CheckCheck,
  Compass,
  Utensils,
  Landmark,
  ShoppingBag,
  Moon,
  Camera,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  useGenerateAiSuggestions,
  useAddPlannedActivity,
} from "../hooks/use-itinerary";
import type {
  AiSuggestedActivityItem,
  FullItineraryResponse,
} from "@template/shared";
import toast from "react-hot-toast";

interface AiSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
  stops: FullItineraryResponse["stops"];
}

const PACE_OPTIONS = [
  { id: "relaxed", label: "Relaxed", desc: "1-2 activities/day", emoji: "☕" },
  {
    id: "moderate",
    label: "Moderate",
    desc: "2-3 activities/day",
    emoji: "🚶",
  },
  { id: "fast", label: "Packed", desc: "3-4 activities/day", emoji: "⚡" },
] as const;

const INTEREST_TAGS = [
  { id: "Culture", label: "Culture & History", icon: Landmark },
  { id: "Food", label: "Food & Culinary", icon: Utensils },
  { id: "Adventure", label: "Nature & Outdoors", icon: Compass },
  { id: "Sightseeing", label: "Iconic Landmarks", icon: Camera },
  { id: "Nightlife", label: "Entertainment", icon: Moon },
  { id: "Shopping", label: "Shopping", icon: ShoppingBag },
];

export function AiSuggestionsModal({
  isOpen,
  onClose,
  tripId,
  stops,
}: AiSuggestionsModalProps) {
  const [pace, setPace] = useState<"relaxed" | "moderate" | "fast">("moderate");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    "Culture",
    "Food",
    "Sightseeing",
  ]);
  const [suggestions, setSuggestions] = useState<AiSuggestedActivityItem[]>([]);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [isApplyingAll, setIsApplyingAll] = useState(false);

  const generateMutation = useGenerateAiSuggestions(tripId);
  const addActivityMutation = useAddPlannedActivity(tripId);

  if (!isOpen) return null;

  const toggleInterest = (tag: string) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleGenerate = async () => {
    try {
      const res = await generateMutation.mutateAsync({
        pace: pace === "fast" ? "packed" : pace,
        interests: selectedInterests,
      });
      if (res.suggestions && Array.isArray(res.suggestions)) {
        setSuggestions(res.suggestions as AiSuggestedActivityItem[]);
        setAppliedIds(new Set());
      }
    } catch {
      // Error handled in hook toast
    }
  };

  const handleApplySingle = async (item: AiSuggestedActivityItem) => {
    try {
      await addActivityMutation.mutateAsync({
        stopId: item.stopId,
        payload: {
          activityId: item.activityId,
          date: item.date,
          startTime: item.startTime || "10:00",
          cost: item.estimatedCost,
          notes: item.reason,
        },
      });
      setAppliedIds((prev) => new Set(prev).add(item.activityId));
    } catch {
      // Error handled in hook toast
    }
  };

  const handleApplyAll = async () => {
    if (suggestions.length === 0) return;
    setIsApplyingAll(true);
    let successCount = 0;

    for (const item of suggestions) {
      if (appliedIds.has(item.activityId)) continue;
      try {
        await addActivityMutation.mutateAsync({
          stopId: item.stopId,
          payload: {
            activityId: item.activityId,
            date: item.date,
            startTime: item.startTime || "10:00",
            cost: item.estimatedCost,
            notes: item.reason,
          },
        });
        setAppliedIds((prev) => new Set(prev).add(item.activityId));
        successCount++;
      } catch {
        // Continue applying remaining
      }
    }

    setIsApplyingAll(false);
    toast.success(
      `Successfully added ${successCount} activities to your itinerary schedule!`,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl rounded-3xl border border-white/20 bg-surface shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header Banner */}
        <div className="p-6 sm:p-7 bg-gradient-to-r from-primary/30 via-secondary/20 to-primary-light/20 border-b border-border/60 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 border border-primary/30 px-3 py-1 text-xs font-bold text-primary">
              <Bot className="size-3.5" />
              <span>AI Itinerary Generator</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-foreground">
              Smart Activity Recommendations
            </h2>
            <p className="text-xs text-muted-foreground">
              Curate and schedule personalized activities across your{" "}
              {stops.length} destination stops.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full size-8 flex items-center justify-center text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-6 flex-1">
          {/* Configuration Form */}
          <div className="space-y-5 rounded-2xl bg-surface-muted/30 p-4 sm:p-5 border border-border/50">
            {/* Travel Pace */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                1. Select Travel Pace
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {PACE_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPace(p.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      pace === p.id
                        ? "border-primary bg-primary/10 shadow-sm"
                        : "border-border/60 bg-surface hover:bg-surface-muted"
                    }`}
                  >
                    <span className="text-lg">{p.emoji}</span>
                    <p className="font-bold text-xs text-foreground mt-1">
                      {p.label}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {p.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Interests */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                2. Select Interests & Experiences
              </label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_TAGS.map((t) => {
                  const Icon = t.icon;
                  const isSelected = selectedInterests.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleInterest(t.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-primary text-white shadow-xs"
                          : "bg-surface border border-border/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Generate Button CTA */}
            <div className="flex justify-end pt-1">
              <Button
                onClick={handleGenerate}
                disabled={generateMutation.isPending || stops.length === 0}
                className="font-bold shadow-md shadow-primary/20"
              >
                {generateMutation.isPending ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    <span>Analyzing Route & Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4 mr-1.5" />
                    <span>Generate Recommendations</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Generated Suggestions Output */}
          {suggestions.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-foreground">
                    Generated Suggestions ({suggestions.length})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Review and add activities into your daily itinerary
                    schedule.
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleApplyAll}
                  disabled={
                    isApplyingAll || appliedIds.size === suggestions.length
                  }
                  className="font-semibold text-xs"
                >
                  <CheckCheck className="size-3.5 mr-1 text-primary" />
                  <span>
                    {appliedIds.size === suggestions.length
                      ? "All Added"
                      : isApplyingAll
                        ? "Applying..."
                        : "Apply All Suggestions"}
                  </span>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {suggestions.map((item) => {
                  const isAdded = appliedIds.has(item.activityId);
                  return (
                    <Card
                      key={`${item.stopId}-${item.activityId}-${item.date}`}
                      className={`p-4 rounded-2xl border transition-all space-y-3 flex flex-col justify-between ${
                        isAdded
                          ? "border-success/40 bg-success-light/10"
                          : "border-border/60 bg-surface hover:border-primary/40"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            tone="primary"
                            className="text-[10px] uppercase font-bold"
                          >
                            {item.cityName} • {item.category}
                          </Badge>
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            {item.date}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-sm text-foreground">
                            {item.activityName}
                          </h4>
                          {item.reason && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 italic">
                              &quot;{item.reason}&quot;
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-border/40 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="size-3 text-primary" />
                            {item.startTime}
                          </span>
                          <span className="flex items-center gap-0.5 font-bold text-success">
                            <DollarSign className="size-3" />
                            {item.estimatedCost}
                          </span>
                        </div>

                        <Button
                          size="sm"
                          variant={isAdded ? "outline" : "primary"}
                          onClick={() => handleApplySingle(item)}
                          disabled={isAdded || addActivityMutation.isPending}
                          className="h-7 px-2.5 text-xs font-semibold"
                        >
                          {isAdded ? (
                            <>
                              <Check className="size-3 mr-1 text-success" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="size-3 mr-1" />
                              <span>Add</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-border/60 bg-surface flex items-center justify-end gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
