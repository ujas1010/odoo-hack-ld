import { useState, useEffect } from "react";
import { X, Image, Calendar } from "lucide-react";
import type { CreateTripInput, TripResponse } from "@template/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

interface TripFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTripInput) => Promise<void>;
  initialData?: TripResponse | null;
  isLoading?: boolean;
}

const coverPresets = [
  {
    label: "European Classic",
    url: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Tokyo Skyline",
    url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Alpine Mountains",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Tropical Paradise",
    url: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Roman Architecture",
    url: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
  },
];

export function TripFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading,
}: TripFormModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState(coverPresets[0]!.url);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || "");
      setStartDate(String(initialData.startDate).slice(0, 10));
      setEndDate(String(initialData.endDate).slice(0, 10));
      setCoverImageUrl(initialData.coverImageUrl || coverPresets[0]!.url);
    } else {
      const today = new Date();
      const future = new Date(today);
      future.setDate(today.getDate() + 10);

      setName("");
      setDescription("");
      setStartDate(today.toISOString().split("T")[0] || "");
      setEndDate(future.toISOString().split("T")[0] || "");
      setCoverImageUrl(coverPresets[0]!.url);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !startDate || !endDate) {
      toast.error("Please fill in trip title and travel dates.");
      return;
    }
    if (startDate > endDate) {
      toast.error("Start date must be before end date.");
      return;
    }

    await onSubmit({
      name,
      description: description || undefined,
      startDate,
      endDate,
      coverImageUrl: coverImageUrl || undefined,
      visibility: "private",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-3xl border border-white/20 bg-surface p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 pb-4">
          <div>
            <h3 className="text-xl font-bold text-foreground">
              {initialData ? "Edit Trip Details" : "Plan a New Journey"}
            </h3>
            <p className="text-xs text-muted-foreground">
              Configure dates, route overview, and cover imagery.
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Trip Title *
            </label>
            <Input
              placeholder="e.g. Summer Mediterranean Escape 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5" /> Start Date *
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5" /> End Date *
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description / Notes
            </label>
            <textarea
              className="w-full rounded-xl border border-white/10 bg-white/5 dark:bg-black/20 p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              rows={3}
              placeholder="Brief summary of your travel vision, companions, or key goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Cover Picture Presets */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Image className="size-3.5" /> Select Cover Photo
            </label>
            <div className="grid grid-cols-5 gap-2">
              {coverPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCoverImageUrl(preset.url)}
                  className={`group relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    coverImageUrl === preset.url
                      ? "border-primary ring-2 ring-primary/30 scale-105"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  title={preset.label}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="font-semibold shadow-lg shadow-primary/25"
            >
              {isLoading
                ? "Saving..."
                : initialData
                  ? "Save Changes"
                  : "Create Journey"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
