import { X, MapPin, DollarSign, Star, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCity } from "../hooks/use-cities";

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

  const costLevel =
    (city?.costIndex ?? 3) > 4
      ? "$$$$"
      : (city?.costIndex ?? 3) > 3
        ? "$$$"
        : (city?.costIndex ?? 3) > 2
          ? "$$"
          : "$";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/20 bg-surface shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-colors"
          >
            <X className="size-5" />
          </button>

          {/* City header info */}
          <div className="absolute bottom-4 left-6 right-6 text-white space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary" className="backdrop-blur-md">
                <MapPin className="size-3 mr-1" />
                {city?.country}
              </Badge>
              {city?.region && (
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-md">
                  {city.region}
                </span>
              )}
              <span className="rounded-full bg-amber-500/80 px-2.5 py-0.5 text-xs font-semibold text-white flex items-center gap-1 backdrop-blur-md">
                <Star className="size-3 fill-white" />
                Popularity {(city?.popularity ?? 0).toFixed(1)}/5
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {city?.name}
            </h2>
          </div>
        </div>

        {/* Modal content body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
              <Spinner />
              <p className="text-sm font-medium">
                Loading destination highlights...
              </p>
            </div>
          ) : city ? (
            <>
              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  About Destination
                </h3>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  {city.description ||
                    `${city.name} is a vibrant destination in ${city.country}, known for its iconic landmarks, cultural heritage, and memorable experiences.`}
                </p>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-border/60 bg-surface-muted/40 p-3.5 space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <DollarSign className="size-3.5 text-primary" /> Cost Index
                  </span>
                  <p className="text-base font-bold text-foreground">
                    {costLevel}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      ({city.costIndex ?? 3}/5)
                    </span>
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-surface-muted/40 p-3.5 space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star className="size-3.5 text-amber-500 fill-amber-500" />{" "}
                    Rating
                  </span>
                  <p className="text-base font-bold text-foreground">
                    {(city.popularity ?? 4.5).toFixed(1)} / 5.0
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-surface-muted/40 p-3.5 space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Sparkles className="size-3.5 text-secondary" /> Activities
                  </span>
                  <p className="text-base font-bold text-foreground">
                    {city.activities?.length ?? city._count?.activities ?? 0}{" "}
                    Curated
                  </p>
                </div>
              </div>

              {/* Popular Activities List */}
              {city.activities && city.activities.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                    <span>Curated Experiences in {city.name}</span>
                    <span className="text-[11px] text-primary lowercase font-normal">
                      {city.activities.length} available
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {city.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex gap-3 rounded-2xl border border-border/50 bg-white/5 dark:bg-black/20 p-3 transition-all hover:border-primary/40 hover:bg-white/10"
                      >
                        {act.imageUrl && (
                          <img
                            src={act.imageUrl}
                            alt={act.name}
                            className="size-16 rounded-xl object-cover shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0 space-y-1">
                          <Badge
                            tone="secondary"
                            className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0"
                          >
                            {act.category}
                          </Badge>
                          <h4 className="text-xs font-bold text-foreground line-clamp-1">
                            {act.name}
                          </h4>
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
                            {act.durationMinutes && (
                              <span className="flex items-center gap-1">
                                <Clock className="size-3" />
                                {Math.floor(act.durationMinutes / 60)}h{" "}
                                {act.durationMinutes % 60 > 0
                                  ? `${act.durationMinutes % 60}m`
                                  : ""}
                              </span>
                            )}
                            <span className="font-semibold text-primary">
                              ${Number(act.estimatedCost).toFixed(2)}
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
        <div className="p-4 sm:p-5 border-t border-border/60 bg-surface flex items-center justify-end gap-3 shrink-0">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {onSelectForTrip && city && (
            <Button
              onClick={() => {
                onSelectForTrip(city.id);
                onClose();
              }}
              className="shadow-lg shadow-primary/25 font-semibold"
            >
              <Sparkles className="size-4 mr-1.5" />
              Add to Itinerary
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
