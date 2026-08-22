import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useFullItinerary,
  useAddStop,
  useUpdateStop,
  useDeleteStop,
  useReorderStops,
  useAddPlannedActivity,
  useUpdatePlannedActivity,
  useDeletePlannedActivity,
  useReorderPlannedActivities,
  useGenerateAiSuggestions,
} from "../hooks/use-itinerary";
import { useUpdateTrip } from "../../trips/hooks/use-trips";
import { ItineraryHeader } from "../components/itinerary-header";
import { BudgetCounter } from "../components/budget-counter";
import { StopList } from "../components/stop-list";
import { DaySchedulePanel } from "../components/day-schedule-panel";
import { CitySearchDrawer } from "../../cities/components/city-search-drawer";
import { ActivitySearchDrawer } from "../../activities/components/activity-search-drawer";
import { StopEditModal } from "../components/stop-edit-modal";
import { PlannedActivityEditModal } from "../components/planned-activity-edit-modal";
import { TripFormModal } from "../../trips/components/trip-form-modal";
import type {
  FullItineraryResponse,
  ItineraryDayActivity,
  UpdateTripInput,
} from "@template/shared";
import toast from "react-hot-toast";

type ItineraryStop = FullItineraryResponse["stops"][number];

export function ItineraryBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const tripId = id || "";

  // Selected stop filter
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);

  // Drawer states
  const [isCityDrawerOpen, setIsCityDrawerOpen] = useState(false);
  const [activityDrawerState, setActivityDrawerState] = useState<{
    isOpen: boolean;
    stop: ItineraryStop | null;
    dayDate?: string;
  }>({
    isOpen: false,
    stop: null,
  });

  // Modal states
  const [editingStop, setEditingStop] = useState<ItineraryStop | null>(null);
  const [editingActivity, setEditingActivity] =
    useState<ItineraryDayActivity | null>(null);
  const [isTripEditModalOpen, setIsTripEditModalOpen] = useState(false);

  // Hooks & Mutations
  const { data: itinerary, isLoading, isError } = useFullItinerary(tripId);

  const addStopMutation = useAddStop(tripId);
  const updateStopMutation = useUpdateStop(tripId);
  const deleteStopMutation = useDeleteStop(tripId);
  const reorderStopsMutation = useReorderStops(tripId);

  const updateTripMutation = useUpdateTrip();

  // Active stop helper for planned activity mutations
  const activeStopId =
    activityDrawerState.stop?.id ||
    editingActivity?.stopId ||
    itinerary?.stops[0]?.id ||
    "";

  const addActivityMutation = useAddPlannedActivity(tripId, activeStopId);
  const updateActivityMutation = useUpdatePlannedActivity(tripId, activeStopId);
  const deleteActivityMutation = useDeletePlannedActivity(tripId, activeStopId);
  const reorderActivitiesMutation = useReorderPlannedActivities(
    tripId,
    activeStopId,
  );
  const generateAiMutation = useGenerateAiSuggestions(tripId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-muted-foreground">
        <Spinner />
        <p className="text-sm font-medium">
          Hydrating your travel itinerary...
        </p>
      </div>
    );
  }

  if (isError || !itinerary) {
    return (
      <div className="surface-card rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="size-12 text-danger mx-auto" />
        <h2 className="text-xl font-bold text-foreground">
          Trip Itinerary Not Found
        </h2>
        <p className="text-xs text-muted-foreground">
          The requested trip could not be found or you do not have permission to
          view it.
        </p>
        <Link to="/app/trips">
          <Button size="sm">
            <ArrowLeft className="size-3.5 mr-1.5" />
            Return to My Trips
          </Button>
        </Link>
      </div>
    );
  }

  const { trip, durationDays, stops, days, budget, progress } = itinerary;

  // Handlers
  const handleAddStopSubmit = async (payload: {
    cityId: string;
    arrivalDate: string;
    departureDate: string;
  }) => {
    await addStopMutation.mutateAsync(payload);
  };

  const handleUpdateStopDates = async (
    stopId: string,
    payload: { arrivalDate: string; departureDate: string },
  ) => {
    await updateStopMutation.mutateAsync({ stopId, payload });
  };

  const handleDeleteStop = (stopId: string) => {
    if (window.confirm("Remove this stop and all its scheduled activities?")) {
      deleteStopMutation.mutate(stopId);
    }
  };

  const handleOpenActivityDrawer = (dayDate: string, stop: ItineraryStop) => {
    setActivityDrawerState({
      isOpen: true,
      stop,
      dayDate,
    });
  };

  const handleScheduleActivitySubmit = async (payload: {
    activityId: string;
    date: string;
    startTime?: string | null;
    cost?: number;
    notes?: string | null;
  }) => {
    if (!activityDrawerState.stop) return;
    await addActivityMutation.mutateAsync({
      stopId: activityDrawerState.stop.id,
      payload,
    });
  };

  const handleUpdatePlannedActivitySubmit = async (
    stopId: string,
    plannedActivityId: string,
    payload: {
      date?: string;
      startTime?: string | null;
      cost?: number;
      notes?: string | null;
    },
  ) => {
    await updateActivityMutation.mutateAsync({
      stopId,
      plannedActivityId,
      payload,
    });
  };

  const handleDeletePlannedActivity = (
    stopId: string,
    plannedActivityId: string,
  ) => {
    if (window.confirm("Remove this activity from your schedule?")) {
      deleteActivityMutation.mutate({ stopId, plannedActivityId });
    }
  };

  const handleEditTripSubmit = async (data: UpdateTripInput) => {
    try {
      await updateTripMutation.mutateAsync({ id: trip.id, payload: data });
      toast.success("Trip metadata updated!");
      setIsTripEditModalOpen(false);
    } catch {
      toast.error("Failed to update trip details.");
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-16">
      {/* Itinerary Header */}
      <ItineraryHeader
        itinerary={itinerary}
        activeTab="builder"
        onOpenAddStop={() => setIsCityDrawerOpen(true)}
        onEditTrip={() => setIsTripEditModalOpen(true)}
        onOpenAiSuggestions={() => {
          generateAiMutation.mutate({ pace: "moderate" });
        }}
      />

      {/* Main Builder Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Budget Counter & Stops List (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Reactive Budget Counter */}
          <BudgetCounter
            budget={budget}
            durationDays={durationDays}
            totalActivities={progress.totalActivities}
          />

          {/* Multi-City Stops List & Reordering */}
          <StopList
            stops={stops}
            selectedStopId={selectedStopId}
            onSelectStop={(sId) => setSelectedStopId(sId)}
            onOpenAddStop={() => setIsCityDrawerOpen(true)}
            onEditStopDates={(stop) => setEditingStop(stop)}
            onDeleteStop={handleDeleteStop}
            onReorderStops={(items) => reorderStopsMutation.mutate(items)}
            onAddActivityToStop={(stop) =>
              handleOpenActivityDrawer(
                String(stop.arrivalDate).slice(0, 10),
                stop,
              )
            }
          />
        </div>

        {/* Right Column: Day-by-Day Activity Schedule Panel (7 cols) */}
        <div className="lg:col-span-7">
          <DaySchedulePanel
            days={days}
            stops={stops}
            selectedStopId={selectedStopId}
            onOpenActivityDrawer={handleOpenActivityDrawer}
            onEditActivity={(act) => setEditingActivity(act)}
            onDeleteActivity={handleDeletePlannedActivity}
            onReorderActivities={(stopId, items) =>
              reorderActivitiesMutation.mutate(items)
            }
            onOpenAddStop={() => setIsCityDrawerOpen(true)}
          />
        </div>
      </div>

      {/* City Search & Filter Drawer */}
      <CitySearchDrawer
        isOpen={isCityDrawerOpen}
        onClose={() => setIsCityDrawerOpen(false)}
        tripId={trip.id}
        tripStartDate={String(trip.startDate)}
        tripEndDate={String(trip.endDate)}
        existingStopCityIds={stops.map((s) => s.cityId)}
        onAddStop={handleAddStopSubmit}
        isAdding={addStopMutation.isPending}
      />

      {/* Activity Search & Category Drawer */}
      {activityDrawerState.stop && (
        <ActivitySearchDrawer
          isOpen={activityDrawerState.isOpen}
          onClose={() => setActivityDrawerState({ isOpen: false, stop: null })}
          stopId={activityDrawerState.stop.id}
          cityId={activityDrawerState.stop.cityId}
          cityName={activityDrawerState.stop.city.name}
          stopArrivalDate={String(activityDrawerState.stop.arrivalDate)}
          stopDepartureDate={String(activityDrawerState.stop.departureDate)}
          defaultDate={activityDrawerState.dayDate}
          onScheduleActivity={handleScheduleActivitySubmit}
          isScheduling={addActivityMutation.isPending}
        />
      )}

      {/* Stop Edit Dates Modal */}
      <StopEditModal
        stop={editingStop}
        tripStartDate={String(trip.startDate)}
        tripEndDate={String(trip.endDate)}
        isOpen={Boolean(editingStop)}
        onClose={() => setEditingStop(null)}
        onSubmit={handleUpdateStopDates}
        isLoading={updateStopMutation.isPending}
      />

      {/* Planned Activity Edit Modal */}
      <PlannedActivityEditModal
        activity={editingActivity}
        isOpen={Boolean(editingActivity)}
        onClose={() => setEditingActivity(null)}
        onSubmit={handleUpdatePlannedActivitySubmit}
        isLoading={updateActivityMutation.isPending}
      />

      {/* Trip Metadata Edit Modal */}
      <TripFormModal
        isOpen={isTripEditModalOpen}
        onClose={() => setIsTripEditModalOpen(false)}
        onSubmit={handleEditTripSubmit}
        initialData={trip}
        isLoading={updateTripMutation.isPending}
      />
    </div>
  );
}
