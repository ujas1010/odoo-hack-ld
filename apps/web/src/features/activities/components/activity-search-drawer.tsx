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
      toast.error("Please pick a scheduled date.");
      return;
    }

    // Invariant check: scheduleDate must be between arrival and departure
    if (
      stopArrivalDate &&
      scheduleDate < String(stopArrivalDate).slice(0, 10)
    ) {
      toast.error("Scheduled date cannot be before stop arrival date.");
      return;
    }
    if (
      stopDepartureDate &&
      scheduleDate > String(stopDepartureDate).slice(0, 10)
    ) {
      toast.error("Scheduled date cannot be after stop departure date.");
      return;
    }

    const costNum = costOverride === "" ? undefined : parseFloat(costOverride);

    await onScheduleActivity({
      activityId: selectedActivity.id,
      date: scheduleDate,
      startTime: startTime || null,
      cost: isNaN(costNum as number) ? undefined : costNum,
      notes: notes || null,
    });

    setSelectedActivity(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="relative flex h-full w-full max-w-lg flex-col bg-[#1D2129] border-l border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4.5 border-b border-white/5 flex items-center justify-between bg-[#13181F]">
          <div>
            <h2 className="font-heading text-base font-bold text-[#F7F8FA] flex items-center gap-2">
              <Compass className="size-4.5 text-[#FF6B3D]" />
              <span>
                Schedule Activities {cityName ? `in ${cityName}` : ""}
              </span>
            </h2>
            <p className="text-xs text-[#A1A7B3]">
              Pick from curated attractions or custom sight experiences.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A1A7B3] hover:bg-white/5 hover:text-[#F7F8FA] transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Search & Category Pills */}
        <div className="p-3.5 space-y-2.5 border-b border-white/5 bg-[#13181F]/70">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
            <Input
              placeholder="Search museum, tower, food tour..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 text-xs bg-[#13181F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {categoryPills.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#FF6B3D]/15 text-[#FF6B3D] border border-[#FF6B3D]/30 shadow-xs font-bold"
                    : "bg-[#13181F] border border-white/5 text-[#A1A7B3] hover:text-[#F7F8FA]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Activities List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-[#A1A7B3]">
              <Spinner />
              <p className="text-xs">Loading experiences in {cityName}...</p>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <Compass className="size-8 text-[#6E7480] mx-auto" />
              <p className="text-sm font-semibold text-[#F7F8FA]">
                No activities found
              </p>
              <p className="text-xs text-[#A1A7B3] max-w-xs mx-auto">
                Try a different keyword or select &quot;All&quot; categories.
              </p>
            </div>
          ) : (
            filteredActivities.map((act) => {
              const isSelected = selectedActivity?.id === act.id;

              return (
                <div
                  key={act.id}
                  onClick={() => handleSelectActivity(act)}
                  className={`group rounded-xl border transition-all p-3 flex gap-3 cursor-pointer ${
                    isSelected
                      ? "border-[#FF6B3D] bg-[#FF6B3D]/10 ring-1 ring-[#FF6B3D]/30"
                      : "border-white/5 bg-[#13181F] hover:border-[#FF6B3D]/30"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative size-16 rounded-lg overflow-hidden shrink-0">
                    <img
                      src={
                        act.imageUrl ||
                        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=300&q=80"
                      }
                      alt={act.name}
                      className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-[#FF6B3D]/60 flex items-center justify-center text-white">
                        <Check className="size-5 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="font-heading text-xs font-bold text-[#F7F8FA] truncate">
                          {act.name}
                        </h4>
                        <Badge
                          tone="coral"
                          className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0 shrink-0"
                        >
                          {act.category}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-[#A1A7B3] line-clamp-1 mt-0.5">
                        {act.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-[#A1A7B3]">
                      {act.durationMinutes && (
                        <span className="flex items-center gap-1">
                          <Clock className="size-3 text-[#FFC87A]" />
                          {Math.floor(act.durationMinutes / 60)}h{" "}
                          {act.durationMinutes % 60 > 0
                            ? `${act.durationMinutes % 60}m`
                            : ""}
                        </span>
                      )}
                      <span className="font-bold text-[#FF6B3D]">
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
          <div className="p-4 border-t border-white/5 bg-[#13181F] shadow-xl space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading text-xs font-bold text-[#F7F8FA] line-clamp-1">
                  Schedule: {selectedActivity.name}
                </h4>
                <p className="text-[11px] text-[#A1A7B3]">
                  Set timing, cost, and personal notes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="text-xs text-[#A1A7B3] hover:text-[#F7F8FA] cursor-pointer"
              >
                Change Activity
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Day Date */}
              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-bold text-[#A1A7B3] flex items-center gap-1">
                  <Calendar className="size-3 text-[#FFC87A]" /> Scheduled Date
                  *
                </label>
                <Input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="h-8 text-xs bg-[#1D2129]"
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
                <label className="text-[11px] font-bold text-[#A1A7B3] flex items-center gap-1">
                  <Clock className="size-3 text-[#FFC87A]" /> Time (24h)
                </label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="h-8 text-xs bg-[#1D2129]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Cost override */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#A1A7B3] flex items-center gap-1">
                  <DollarSign className="size-3 text-[#FF6B3D]" /> Cost
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={costOverride}
                  onChange={(e) => setCostOverride(e.target.value)}
                  className="h-8 text-xs font-semibold bg-[#1D2129]"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-bold text-[#A1A7B3]">
                  Notes / Tickets
                </label>
                <Input
                  placeholder="e.g. Booking ref #4492"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-8 text-xs bg-[#1D2129]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedActivity(null)}
                className="text-xs border-white/10 bg-[#1D2129]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleConfirmSchedule}
                disabled={isScheduling}
                className="font-bold shadow-xs text-xs"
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
