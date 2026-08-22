import { useState, useEffect } from "react";
import { X, Calendar, MapPin } from "lucide-react";
import type { FullItineraryResponse } from "@template/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

type ItineraryStop = FullItineraryResponse["stops"][number];

interface StopEditModalProps {
  stop: ItineraryStop | null;
  tripStartDate: string;
  tripEndDate: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    stopId: string,
    payload: { arrivalDate: string; departureDate: string },
  ) => Promise<void>;
  isLoading?: boolean;
}

export function StopEditModal({
  stop,
  tripStartDate,
  tripEndDate,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: StopEditModalProps) {
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");

  useEffect(() => {
    if (stop) {
      setArrivalDate(String(stop.arrivalDate).slice(0, 10));
      setDepartureDate(String(stop.departureDate).slice(0, 10));
    }
  }, [stop, isOpen]);

  if (!isOpen || !stop) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arrivalDate || !departureDate) {
      toast.error("Please provide both arrival and departure dates.");
      return;
    }
    if (arrivalDate > departureDate) {
      toast.error("Arrival date must be on or before departure date.");
      return;
    }

    await onSubmit(stop.id, {
      arrivalDate,
      departureDate,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-surface p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <MapPin className="size-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                Edit Stop Dates: {stop.city.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {stop.city.country}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-surface-muted transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Calendar className="size-3.5 text-primary" /> Arrival Date *
            </label>
            <Input
              type="date"
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              min={String(tripStartDate).slice(0, 10)}
              max={String(tripEndDate).slice(0, 10)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Calendar className="size-3.5 text-primary" /> Departure Date *
            </label>
            <Input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              min={arrivalDate || String(tripStartDate).slice(0, 10)}
              max={String(tripEndDate).slice(0, 10)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isLoading}
              className="font-semibold shadow-md shadow-primary/25"
            >
              {isLoading ? "Saving..." : "Update Dates"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
