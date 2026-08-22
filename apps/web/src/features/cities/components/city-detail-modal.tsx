import { X, MapPin, DollarSign, Star, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCity } from "../hooks/use-cities";
import { costTier, formatINR } from "@/lib/format";

interface CityDetailModalProps {
  cityId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectForTrip?: (cityId: string) => void;
}

export function CityDetailModal({
  cityId,
  isOpen,
  onClose,
  onSelectForTrip,
}: CityDetailModalProps) {
  const { data: city, isLoading } = useCity(cityId ?? undefined);

  if (!isOpen || !cityId) return null;

  const costLevel = costTier(city?.costIndex);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-[#1D2129] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Banner image */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden shrink-0">
          <img
            src={
              city?.imageUrl ||
              "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
            }
            alt={city?.name || "City Preview"}
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-black/40 to-transparent" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>

          {/* City header info */}
          <div className="absolute bottom-4 left-6 right-6 text-white space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary" className="backdrop-blur-md">
                <MapPin className="size-3 mr-1" />
                {city?.country}
              </Badge>
              {city?.region && (
                <span className="rounded-full bg-[#0B0D10]/70 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-md border border-white/10">
                  {city.region}
                </span>
              )}
              <span className="rounded-full bg-[#FFC87A]/20 border border-[#FFC87A]/30 px-2.5 py-0.5 text-xs font-semibold text-[#FFC87A] flex items-center gap-1 backdrop-blur-md">
                <Star className="size-3 fill-[#FFC87A]" />
                {(city?.popularity ?? 0).toFixed(1)}/5
              </span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F7F8FA]">
              {city?.name}
            </h2>
          </div>
        </div>

        {/* Modal content body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#A1A7B3]">
              <Spinner />
              <p className="text-xs font-medium">
                Loading destination highlights...
              </p>
            </div>
          ) : city ? (
            <>
              {/* Description */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                  About Destination
                </h3>
                <p className="text-xs sm:text-sm text-[#F7F8FA] leading-relaxed">
                  {city.description ||
                    `${city.name} is a vibrant destination in ${city.country}, known for its iconic landmarks, cultural heritage, and memorable experiences.`}
                </p>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/5 bg-[#13181F] p-3.5 space-y-1">
                  <span className="text-xs text-[#A1A7B3] flex items-center gap-1">
                    <DollarSign className="size-3.5 text-[#FF6B3D]" /> Cost
                    Index
                  </span>
                  <p className="font-heading text-base font-bold text-[#F7F8FA]">
                    {costLevel}{" "}
                    <span className="text-xs font-normal text-[#6E7480]">
                      ({city.costIndex ?? 3}/5)
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-white/5 bg-[#13181F] p-3.5 space-y-1">
                  <span className="text-xs text-[#A1A7B3] flex items-center gap-1">
                    <Star className="size-3.5 text-[#FFC87A] fill-[#FFC87A]" />{" "}
                    Rating
                  </span>
                  <p className="font-heading text-base font-bold text-[#F7F8FA]">
                    {(city.popularity ?? 4.5).toFixed(1)} / 5.0
                  </p>
                </div>
                <div className="rounded-xl border border-white/5 bg-[#13181F] p-3.5 space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-xs text-[#A1A7B3] flex items-center gap-1">
                    <Sparkles className="size-3.5 text-[#FF6B38]" /> Activities
                  </span>
                  <p className="font-heading text-base font-bold text-[#F7F8FA]">
                    {city.activities?.length ?? city._count?.activities ?? 0}{" "}
                    Curated
                  </p>
                </div>
              </div>

              {/* Popular Activities List */}
              {city.activities && city.activities.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3] flex items-center justify-between">
                    <span>Curated Experiences in {city.name}</span>
                    <span className="text-xs text-[#FF6B3D] lowercase font-normal">
                      {city.activities.length} available
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {city.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex gap-3 rounded-xl border border-white/5 bg-[#13181F] p-3 transition-all hover:border-[#FF6B3D]/30"
                      >
                        {act.imageUrl && (
                          <img
                            src={act.imageUrl}
                            alt={act.name}
                            className="size-14 rounded-lg object-cover shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <Badge
                            tone="coral"
                            className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0"
                          >
                            {act.category}
                          </Badge>
                          <h4 className="font-heading text-xs font-bold text-[#F7F8FA] line-clamp-1">
                            {act.name}
                          </h4>
                          <div className="flex items-center justify-between text-xs text-[#A1A7B3] pt-0.5">
                            {act.durationMinutes && (
                              <span className="flex items-center gap-1 text-[11px]">
                                <Clock className="size-3 text-[#FFC87A]" />
                                {Math.floor(act.durationMinutes / 60)}h{" "}
                                {act.durationMinutes % 60 > 0
                                  ? `${act.durationMinutes % 60}m`
                                  : ""}
                              </span>
                            )}
                            <span className="font-bold text-[#FF6B3D] text-[11px]">
                              {formatINR(act.estimatedCost)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/5 bg-[#13181F] flex items-center justify-end gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="border-white/10 bg-[#1D2129] text-xs"
          >
            Close
          </Button>
          {onSelectForTrip && city && (
            <Button
              size="sm"
              onClick={() => {
                onSelectForTrip(city.id);
                onClose();
              }}
              className="shadow-xs font-bold text-xs"
            >
              <Sparkles className="size-3.5 mr-1" />
              Add to Itinerary
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
