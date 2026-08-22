import { useState } from "react";
import {
  Sparkles,
  Bot,
  Clock,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl border border-white/10 bg-[#1D2129] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header Banner */}
        <div className="p-6 bg-[#13181F] border-b border-white/5 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B3D]/15 border border-[#FF6B3D]/30 px-3 py-0.5 text-xs font-bold text-[#FF6B3D]">
              <Bot className="size-3.5" />
              <span>AI Itinerary Generator</span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#F7F8FA]">
              Smart Activity Recommendations
            </h2>
            <p className="text-xs text-[#A1A7B3]">
              Curate and schedule personalized activities across your{" "}
              {stops.length} destination stops.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A1A7B3] hover:bg-white/5 hover:text-[#F7F8FA] cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Configuration Form */}
          <div className="space-y-4 rounded-xl bg-[#13181F] p-4 sm:p-5 border border-white/5">
            {/* Travel Pace */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                1. Select Travel Pace
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {PACE_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPace(p.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      pace === p.id
                        ? "border-[#FF6B3D] bg-[#FF6B3D]/10 shadow-xs"
                        : "border-white/5 bg-[#1D2129] hover:bg-[#1D2129]/80"
                    }`}
                  >
                    <span className="text-lg">{p.emoji}</span>
                    <p className="font-heading font-bold text-xs text-[#F7F8FA] mt-1">
                      {p.label}
                    </p>
                    <p className="text-[11px] text-[#A1A7B3]">{p.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Interests */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                2. Select Interests & Experiences
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_TAGS.map((t) => {
                  const Icon = t.icon;
                  const isSelected = selectedInterests.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleInterest(t.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#FF6B3D] text-white shadow-xs"
                          : "bg-[#1D2129] border border-white/5 text-[#A1A7B3] hover:text-[#F7F8FA]"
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
                className="font-bold shadow-xs text-xs"
              >
                {generateMutation.isPending ? (
                  <>
                    <Spinner size="sm" className="mr-1.5" />
                    <span>Analyzing Route & Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-3.5 mr-1 text-[#0B0D10]" />
                    <span>Generate Recommendations</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Generated Suggestions Output */}
          {suggestions.length > 0 && (
            <div className="space-y-3.5 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-bold text-sm text-[#F7F8FA]">
                    Generated Suggestions ({suggestions.length})
                  </h3>
                  <p className="text-[11px] text-[#A1A7B3]">
                    Review and add activities into your daily itinerary
                    schedule.
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleApplyAll}
                  disabled={
                    isApplyingAll || appliedIds.size === suggestions.length
                  }
                  className="font-semibold text-xs border-white/10 bg-[#13181F]"
                >
                  <CheckCheck className="size-3.5 mr-1 text-[#FF6B3D]" />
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
                      className={`p-3.5 rounded-xl border transition-all space-y-2.5 flex flex-col justify-between ${
                        isAdded
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-white/5 bg-[#13181F] hover:border-[#FF6B3D]/30"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            tone="coral"
                            className="text-[10px] uppercase font-bold px-1.5 py-0"
                          >
                            {item.cityName} • {item.category}
                          </Badge>
                          <span className="text-[11px] font-semibold text-[#A1A7B3]">
                            {item.date}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-heading font-bold text-xs text-[#F7F8FA]">
                            {item.activityName}
                          </h4>
                          {item.reason && (
                            <p className="text-[11px] text-[#A1A7B3] line-clamp-2 mt-0.5 italic">
                              &quot;{item.reason}&quot;
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 text-xs">
                          <span className="flex items-center gap-1 text-[#A1A7B3] text-[11px]">
                            <Clock className="size-3 text-[#FFC87A]" />
                            {item.startTime}
                          </span>
                          <span className="font-bold text-[#FF6B3D] text-[11px]">
                            ${item.estimatedCost}
                          </span>
                        </div>

                        <Button
                          size="sm"
                          variant={isAdded ? "secondary" : "primary"}
                          onClick={() => handleApplySingle(item)}
                          disabled={isAdded || addActivityMutation.isPending}
                          className="h-7 px-2.5 text-xs font-semibold"
                        >
                          {isAdded ? (
                            <>
                              <Check className="size-3 mr-1 text-emerald-400" />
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
        <div className="p-3.5 border-t border-white/5 bg-[#13181F] flex items-center justify-end gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="border-white/10 bg-[#1D2129] text-xs"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
