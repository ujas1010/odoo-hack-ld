import { useState, useMemo } from "react";
import {
  X,
  Search,
  Clock,
  DollarSign,
  Calendar,
  Sparkles,
  Check,
  Compass,
} from "lucide-react";
import type { ActivityResponse } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useActivities, useActivityCategories } from "../hooks/use-activities";
import toast from "react-hot-toast";
import { formatINR } from "@/lib/format";

interface ActivitySearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  stopId: string;
  cityId: string;
  cityName?: string;
  stopArrivalDate?: string;
  stopDepartureDate?: string;
  defaultDate?: string;
  onScheduleActivity: (payload: {
    activityId: string;
    date: string;
    startTime?: string | null;
    cost?: number;
    notes?: string | null;
  }) => Promise<void>;
  isScheduling?: boolean;
}

export function ActivitySearchDrawer({
  isOpen,
  onClose,
  cityId,
  cityName,
  stopArrivalDate,
  stopDepartureDate,
  defaultDate,
  onScheduleActivity,
  isScheduling = false,
}: ActivitySearchDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedActivity, setSelectedActivity] =
    useState<ActivityResponse | null>(null);

  // Form scheduling state
  const [scheduleDate, setScheduleDate] = useState(
    defaultDate ||
      (stopArrivalDate ? String(stopArrivalDate).slice(0, 10) : ""),
  );
  const [startTime, setStartTime] = useState("10:00");
  const [costOverride, setCostOverride] = useState<string>("");
  const [notes, setNotes] = useState("");

  const { data: categories = [] } = useActivityCategories();

  const { data: activitiesData, isLoading } = useActivities({
    cityId: cityId || undefined,
    category: selectedCategory !== "All" ? selectedCategory : undefined,
    search: searchQuery || undefined,
    limit: 60,
  });

  const categoryPills = useMemo(() => {
    return ["All", ...categories];
  }, [categories]);

  const filteredActivities = useMemo(() => {
    const activities = activitiesData?.activities ?? [];
    return activities.filter((act) => {
      const matchesSearch =
        searchQuery === "" ||
        act.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (act.description &&
          act.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCat =
        selectedCategory === "All" ||
        act.category.toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesCat;
    });
  }, [activitiesData?.activities, searchQuery, selectedCategory]);

  if (!isOpen) return null;

  const handleSelectActivity = (act: ActivityResponse) => {
    setSelectedActivity(act);
    setCostOverride(String(act.estimatedCost));
    if (!scheduleDate) {
      setScheduleDate(
        defaultDate ||
          (stopArrivalDate ? String(stopArrivalDate).slice(0, 10) : ""),
      );
    }
  };

  const handleConfirmSchedule = async () => {
    if (!selectedActivity) return;
    if (!scheduleDate) {
      toast.error("Please pick a date for this activity.");
      return;
    }

    const costNum =
      costOverride !== ""
        ? Number(costOverride)
        : Number(selectedActivity.estimatedCost);

    try {
      await onScheduleActivity({
        activityId: selectedActivity.id,
        date: scheduleDate,
        startTime: startTime || null,
        cost: isNaN(costNum) ? Number(selectedActivity.estimatedCost) : costNum,
        notes: notes || null,
      });
      toast.success(`Scheduled ${selectedActivity.name}!`);
      setSelectedActivity(null);
      setNotes("");
      onClose();
    } catch {
      toast.error("Failed to schedule activity.");
    }
  };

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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative flex h-full w-full max-w-lg flex-col bg-surface border-l border-white/20 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-border/50 flex items-center justify-between bg-surface/90 backdrop-blur-md">
          <div>
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Compass className="size-5 text-secondary" />
              <span>Discover & Add Activities</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Explore curated things to do in {cityName || "this destination"}{" "}
              and add to schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-surface-muted transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Search & Category Filter Pills */}
        <div className="p-4 space-y-3 border-b border-border/40 bg-surface-muted/20">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search experiences (e.g. Louvre, Sushi, Hike)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {categoryPills.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap capitalize transition-all ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? "bg-secondary text-white shadow-md shadow-secondary/30"
                    : "bg-white/5 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Activities List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
              <Spinner />
              <p className="text-xs">Finding curated experiences...</p>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <Compass className="size-10 text-muted-foreground/40 mx-auto" />
              <p className="text-sm font-semibold text-foreground">
                No activities found
              </p>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Try selecting a different category or adjusting your search
                keywords.
              </p>
            </div>
          ) : (
            filteredActivities.map((act) => {
              const isSelected = selectedActivity?.id === act.id;

              return (
                <div
                  key={act.id}
                  className={`group relative rounded-2xl border transition-all overflow-hidden p-3 flex gap-3.5 cursor-pointer ${
                    isSelected
                      ? "border-secondary bg-secondary/10 ring-2 ring-secondary/40"
                      : "border-border/50 bg-white/5 dark:bg-black/20 hover:border-secondary/40 hover:bg-white/10"
                  }`}
                  onClick={() => handleSelectActivity(act)}
                >
                  {/* Thumbnail */}
                  <div className="relative size-20 rounded-xl overflow-hidden shrink-0">
                    <img
                      src={
                        act.imageUrl ||
                        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=300&q=80"
                      }
                      alt={act.name}
                      className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-secondary/70 flex items-center justify-center text-white">
                        <Check className="size-6 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={getCategoryTone(act.category)}
                          className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0"
                        >
                          {act.category}
                        </Badge>
                      </div>
                      <h4 className="text-sm font-bold text-foreground line-clamp-1 mt-1">
                        {act.name}
                      </h4>
                      {act.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {act.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      {act.durationMinutes ? (
                        <span className="flex items-center gap-1 text-muted-foreground text-[11px]">
                          <Clock className="size-3" />
                          {Math.floor(act.durationMinutes / 60)}h{" "}
                          {act.durationMinutes % 60 > 0
                            ? `${act.durationMinutes % 60}m`
                            : ""}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="font-bold text-secondary text-xs">
                        {formatINR(act.estimatedCost)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Schedule Form Drawer Footer */}
        {selectedActivity && (
          <div className="p-4 border-t border-border/60 bg-surface shadow-xl space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-foreground line-clamp-1">
                  Schedule: {selectedActivity.name}
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Set timing, cost, and personal notes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Change Activity
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Day Date */}
              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Calendar className="size-3" /> Scheduled Date *
                </label>
                <Input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="h-8 text-xs"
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

              {/* Start Time */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Clock className="size-3" /> Time (24h)
                </label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Cost override */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <DollarSign className="size-3" /> Cost ($)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={costOverride}
                  onChange={(e) => setCostOverride(e.target.value)}
                  className="h-8 text-xs font-semibold"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-semibold text-muted-foreground">
                  Notes / Tickets
                </label>
                <Input
                  placeholder="e.g. Booking ref #4492, book online"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedActivity(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleConfirmSchedule}
                disabled={isScheduling}
                className="font-semibold shadow-md shadow-secondary/30 bg-secondary hover:bg-secondary-dark text-white"
              >
                <Sparkles className="size-3.5 mr-1" />
                {isScheduling ? "Scheduling..." : "Confirm & Schedule"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
