import { useState } from "react";
import { X, Search, Clock, DollarSign, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { useActivities, useActivityCategories } from "../hooks/use-itinerary";
import type {
  ActivityResponse,
  AddPlannedActivityInput,
} from "@template/shared";
import toast from "react-hot-toast";

interface ActivitySearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddActivity: (data: AddPlannedActivityInput) => Promise<void>;
  targetDate: string;
  targetStopId?: string;
  cityName?: string;
  isLoading?: boolean;
}

export function ActivitySearchDrawer({
  isOpen,
  onClose,
  onAddActivity,
  targetDate,
  cityName,
  isLoading,
}: ActivitySearchDrawerProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );
  const [selectedActivity, setSelectedActivity] =
    useState<ActivityResponse | null>(null);
  const [startTime, setStartTime] = useState("10:00");
  const [cost, setCost] = useState<number>(0);
  const [notes, setNotes] = useState("");

  const { data: activities, isPending } = useActivities({
    search,
    category: selectedCategory,
  });
  const { data: categories } = useActivityCategories();

  if (!isOpen) return null;

  const handleSelectActivity = (act: ActivityResponse) => {
    setSelectedActivity(act);
    setCost(Number(act.estimatedCost) || 0);
  };

  const handleConfirmAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) {
      toast.error("Please pick an activity.");
      return;
    }

    await onAddActivity({
      activityId: selectedActivity.id,
      date: targetDate,
      startTime: startTime || undefined,
      cost: Number(cost) || 0,
      notes: notes || undefined,
    });
    setSelectedActivity(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg h-full bg-surface border-l border-white/20 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Schedule Activity
              </h3>
              <p className="text-xs text-muted-foreground">
                Day for {targetDate} {cityName ? `• ${cityName}` : ""}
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

          {/* Category Filter Pills */}
          {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory(undefined)}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  !selectedCategory
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold capitalize transition-all ${
                    selectedCategory === cat
                      ? "bg-primary text-white shadow-sm"
                      : "bg-surface-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              placeholder="Search attractions, food tours, museums..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs"
            />
          </div>

          {/* Activity Cards List */}
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {isPending ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : activities && activities.length > 0 ? (
              activities.map((act) => (
                <div
                  key={act.id}
                  onClick={() => handleSelectActivity(act)}
                  className={`group flex items-center justify-between gap-3 rounded-2xl border p-3 cursor-pointer transition-all ${
                    selectedActivity?.id === act.id
                      ? "border-primary bg-primary/10 shadow-md ring-2 ring-primary/30"
                      : "border-border bg-surface-muted/40 hover:bg-surface-muted"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        act.imageUrl ||
                        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=200&q=80"
                      }
                      alt={act.name}
                      className="size-12 rounded-xl object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-foreground">
                        {act.name}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="capitalize">{act.category}</span>
                        {act.durationMinutes && (
                          <span>• {act.durationMinutes} mins</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-bold text-success">
                      ${Number(act.estimatedCost).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-center text-muted-foreground py-6">
                No activities match your criteria.
              </p>
            )}
          </div>

          {/* Scheduling Configuration Form */}
          {selectedActivity && (
            <form
              onSubmit={handleConfirmAdd}
              className="space-y-3 pt-3 border-t border-border/50"
            >
              <div className="rounded-xl bg-primary/10 p-2.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-primary">
                    Selected Activity
                  </p>
                  <p className="text-sm font-extrabold text-foreground">
                    {selectedActivity.name}
                  </p>
                </div>
                <Badge tone="primary" className="capitalize">
                  {selectedActivity.category}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Clock className="size-3" /> Start Time (HH:MM)
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <DollarSign className="size-3" /> Cost ($)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Custom Notes / Tips
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Pre-booked ticket #123, meet at north gate"
                  className="w-full rounded-xl border border-white/10 bg-white/5 dark:bg-black/20 p-2 text-xs text-foreground"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full font-semibold shadow-lg shadow-primary/25"
              >
                <Plus className="size-4 mr-1" />
                {isLoading ? "Scheduling..." : "Add Activity to Day"}
              </Button>
            </form>
          )}
        </div>

        <div className="pt-4 border-t border-border/50">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full text-xs"
          >
            Close Drawer
          </Button>
        </div>
      </div>
    </div>
  );
}
