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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-[#1D2129] p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3.5">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#F7F8FA]">
              {initialData ? "Edit Trip Details" : "Plan a New Journey"}
            </h3>
            <p className="text-xs text-[#A1A7B3]">
              Configure dates, route overview, and cover imagery.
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
              Trip Title *
            </label>
            <Input
              placeholder="e.g. Summer Mediterranean Escape 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3] flex items-center gap-1">
                <Calendar className="size-3 text-[#FFC87A]" /> Start Date *
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3] flex items-center gap-1">
                <Calendar className="size-3 text-[#FFC87A]" /> End Date *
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
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
              Description / Notes
            </label>
            <textarea
              className="w-full rounded-xl border border-white/10 bg-[#13181F] p-3 text-xs sm:text-sm text-[#F7F8FA] placeholder:text-[#6E7480] focus:border-[#FF6B3D] focus:ring-2 focus:ring-[#FF6B3D]/20 focus:outline-none"
              rows={3}
              placeholder="Brief summary of your travel vision, companions, or key goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Cover Picture Presets */}
          <div className="space-y-2 pt-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3] flex items-center gap-1">
              <Image className="size-3 text-[#FF6B3D]" /> Select Cover Photo
            </label>
            <div className="grid grid-cols-5 gap-2">
              {coverPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCoverImageUrl(preset.url)}
                  className={`group relative h-15 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    coverImageUrl === preset.url
                      ? "border-[#FF6B3D] ring-2 ring-[#FF6B3D]/30 scale-105"
                      : "border-transparent opacity-65 hover:opacity-100"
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
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
              className="border-white/10 bg-[#13181F] text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isLoading}
              className="font-bold shadow-xs text-xs"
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
