import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar as CalendarIcon, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { StopsManager } from "../components/stops-manager";
import { CitySearchDrawer } from "../components/city-search-drawer";
import { ActivitySearchDrawer } from "../components/activity-search-drawer";
import { DayScheduleCard } from "../components/day-schedule-card";
import { AiSuggestionsPanel } from "../components/ai-suggestions-panel";
import {
  useFullItinerary,
  useAddStop,
  useDeleteStop,
  useReorderStops,
  useAddPlannedActivity,
  useDeletePlannedActivity,
} from "../hooks/use-itinerary";
import type { AddStopInput, AddPlannedActivityInput } from "@template/shared";
import { webRoutes } from "@/config/routes";

export function ItineraryBuilderPage() {
  const { id: tripId } = useParams<{ id: string }>();
  const {
    data: itinerary,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useFullItinerary(tripId);

  const addStopMutation = useAddStop(tripId!);
  const deleteStopMutation = useDeleteStop(tripId!);
  const reorderStopsMutation = useReorderStops(tripId!);
  const addActivityMutation = useAddPlannedActivity(tripId!);
  const deleteActivityMutation = useDeletePlannedActivity(tripId!);

  const [isCityDrawerOpen, setIsCityDrawerOpen] = useState(false);
  const [isActivityDrawerOpen, setIsActivityDrawerOpen] = useState(false);
  const [targetDayDate, setTargetDayDate] = useState<string>("");
  const [targetStopId, setTargetStopId] = useState<string>("");
  const [targetCityName, setTargetCityName] = useState<string | undefined>(
    undefined,
  );

  if (isPending) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-lg mx-auto">
        <h3 className="text-xl font-bold text-foreground">
          Could not load trip itinerary
        </h3>
        <p className="text-sm text-neutral">
          {(error as { message?: string })?.message ||
            "Trip not found or connection lost."}
        </p>
        <div className="flex justify-center gap-3">
          <Link to={webRoutes.trips}>
            <Button variant="outline">Back to Trips</Button>
          </Link>
          <Button onClick={() => refetch()}>
            <RefreshCw className="size-4 mr-1" /> Retry
          </Button>
        </div>
      </Card>
    );
  }

  const { trip, stops, days, budget, durationDays } = itinerary;

  const handleOpenAddActivity = (
    date: string,
    stopId: string,
    cityName?: string,
  ) => {
    setTargetDayDate(date);
    setTargetStopId(stopId);
    setTargetCityName(cityName);
    setIsActivityDrawerOpen(true);
  };

  const handleAddStopSubmit = async (payload: AddStopInput) => {
    await addStopMutation.mutateAsync(payload);
  };

  const handleAddActivitySubmit = async (payload: AddPlannedActivityInput) => {
    await addActivityMutation.mutateAsync({
      stopId: targetStopId,
      payload,
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Breadcrumbs */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Link
            to={webRoutes.trips}
            className="hover:text-foreground flex items-center gap-1"
          >
            <ArrowLeft className="size-3.5" /> Back to My Trips
          </Link>
          <span>/</span>
          <span className="text-foreground">{trip.name}</span>
        </div>

        {/* Hero Banner Card */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-primary/90 via-primary-dark/80 to-black/80 text-white shadow-2xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80">
                <CalendarIcon className="size-4" />
                <span>
                  {String(trip.startDate).slice(0, 10)} →{" "}
                  {String(trip.endDate).slice(0, 10)} ({durationDays} Days)
                </span>
                <span>•</span>
                <span className="capitalize">{trip.visibility}</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {trip.name}
              </h2>

              {trip.description && (
                <p className="text-xs sm:text-sm text-white/80 line-clamp-2">
                  {trip.description}
                </p>
              )}
            </div>

            {/* Quick Metrics Badge Group */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/20">
              <div>
                <span className="block text-[11px] text-white/70">Stops</span>
                <span className="text-lg font-extrabold">
                  {stops.length} Cities
                </span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <span className="block text-[11px] text-white/70">
                  Activities
                </span>
                <span className="text-lg font-extrabold">
                  {itinerary.progress.totalActivities} Planned
                </span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <span className="block text-[11px] text-white/70">
                  Est. Budget
                </span>
                <span className="text-lg font-extrabold text-emerald-400">
                  ${budget.total.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* View Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-border/50 pb-2">
          <div className="flex items-center gap-2">
            <Link
              to={`/app/trips/${trip.id}/builder`}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              Itinerary Builder
            </Link>
            <Link
              to={`/app/trips/${trip.id}/timeline`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Timeline View
            </Link>
            <Link
              to={`/app/trips/${trip.id}/calendar`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Calendar View
            </Link>
            <Link
              to={`/app/trips/${trip.id}/budget`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Budget & Expenses
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                className={isFetching ? "size-3.5 animate-spin" : "size-3.5"}
              />
              <span className="hidden sm:inline">Sync</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Builder Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Route Sequence Stops & Smart AI Suggestions (4 cols) */}
        <div className="space-y-6 lg:col-span-4">
          <StopsManager
            stops={stops}
            onOpenAddStop={() => setIsCityDrawerOpen(true)}
            onDeleteStop={(stopId) => deleteStopMutation.mutate(stopId)}
            onReorderStops={(reordered) =>
              reorderStopsMutation.mutate(reordered)
            }
          />

          <AiSuggestionsPanel
            tripId={trip.id}
            stops={stops}
            onAddActivity={async (stopId, payload) => {
              await addActivityMutation.mutateAsync({ stopId, payload });
            }}
          />
        </div>

        {/* Right Column: Day-by-Day Activity Schedule (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-foreground">
                Day-by-Day Schedule
              </h3>
              <p className="text-xs text-muted-foreground">
                Plan activities, sightseeing, dining, and transit for each day.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {days.map((day) => (
              <DayScheduleCard
                key={day.date}
                day={day}
                onOpenAddActivity={handleOpenAddActivity}
                onDeleteActivity={(stopId, actId) =>
                  deleteActivityMutation.mutate({
                    stopId,
                    plannedActivityId: actId,
                  })
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Drawers */}
      <CitySearchDrawer
        isOpen={isCityDrawerOpen}
        onClose={() => setIsCityDrawerOpen(false)}
        onAddStop={handleAddStopSubmit}
        tripStartDate={String(trip.startDate)}
        tripEndDate={String(trip.endDate)}
        isLoading={addStopMutation.isPending}
      />

      <ActivitySearchDrawer
        isOpen={isActivityDrawerOpen}
        onClose={() => setIsActivityDrawerOpen(false)}
        onAddActivity={handleAddActivitySubmit}
        targetDate={targetDayDate}
        targetStopId={targetStopId}
        cityName={targetCityName}
        isLoading={addActivityMutation.isPending}
      />
    </div>
  );
}
