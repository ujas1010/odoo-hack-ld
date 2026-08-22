import { useState } from "react";
import { Plus, Search, Plane, RefreshCw } from "lucide-react";
import type { TripResponse, CreateTripInput } from "@template/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { TripCard } from "../components/trip-card";
import { TripFormModal } from "../components/trip-form-modal";
import {
  useTrips,
  useCreateTrip,
  useUpdateTrip,
  useDeleteTrip,
  useCopyTrip,
} from "../hooks/use-trips";

export function TripListPage() {
  const {
    data: trips,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useTrips();
  const createTripMutation = useCreateTrip();
  const updateTripMutation = useUpdateTrip();
  const deleteTripMutation = useDeleteTrip();
  const copyTripMutation = useCopyTrip();

  const [statusFilter, setStatusFilter] = useState<
    "all" | "upcoming" | "ongoing" | "past"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<TripResponse | null>(null);

  if (isPending) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="p-8 text-center space-y-4 rounded-2xl border border-white/5 bg-[#1D2129]">
        <h3 className="font-heading text-xl font-bold text-[#F7F8FA]">
          Could not load trips
        </h3>
        <p className="text-xs text-[#A1A7B3]">
          {(error as { message?: string })?.message ||
            "Failed to fetch your journeys."}
        </p>
        <Button onClick={() => refetch()} variant="secondary">
          <RefreshCw className="size-3.5 text-[#FF6B3D] mr-1.5" /> Try Again
        </Button>
      </Card>
    );
  }

  const allTrips: TripResponse[] = Array.isArray(trips)
    ? trips
    : Array.isArray((trips as unknown as { items?: TripResponse[] })?.items)
      ? (trips as unknown as { items: TripResponse[] }).items
      : [];

  // Filter trips
  const filteredTrips = allTrips.filter((trip) => {
    const isUpcoming = new Date(trip.startDate) > new Date();
    const isPast = new Date(trip.endDate) < new Date();
    const tripStatus = isUpcoming ? "upcoming" : isPast ? "past" : "ongoing";

    const matchesStatus = statusFilter === "all" || tripStatus === statusFilter;
    const matchesSearch =
      !searchQuery ||
      trip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (trip.description &&
        trip.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  const handleCreateOrEdit = async (data: CreateTripInput) => {
    if (editingTrip) {
      await updateTripMutation.mutateAsync({
        id: editingTrip.id,
        payload: data,
      });
    } else {
      await createTripMutation.mutateAsync(data);
    }
  };

  const handleEditClick = (trip: TripResponse) => {
    setEditingTrip(trip);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this trip? All stops, scheduled activities, and expenses will be permanently removed.",
      )
    ) {
      deleteTripMutation.mutate(id);
    }
  };

  const handleCopyClick = (id: string) => {
    copyTripMutation.mutate(id);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16 w-full">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground dark:text-[#F7F8FA]">
            My Travel Journeys
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground dark:text-[#A1A7B3] mt-1 font-medium">
            Manage your itineraries, plan multi-city routes, and keep expenses
            organized.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => refetch()}
            disabled={isFetching}
            className="border border-white/10 bg-[#1D2129] text-[#F7F8FA] px-4"
          >
            <RefreshCw
              className={
                isFetching
                  ? "size-4 animate-spin text-[#FF6B3D]"
                  : "size-4 text-[#FF6B3D]"
              }
            />
            <span className="hidden sm:inline ml-1.5 text-sm font-semibold">
              Sync
            </span>
          </Button>

          <Button
            size="md"
            onClick={() => {
              setEditingTrip(null);
              setIsModalOpen(true);
            }}
            className="font-bold shadow-md shadow-[#FF6B3D]/25 px-5 text-sm sm:text-base"
          >
            <Plus className="size-4.5 mr-1" />
            <span>Plan New Journey</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#1D2129] border border-white/10 p-1.5 shadow-xs">
          {(["all", "upcoming", "ongoing", "past"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-4 py-1.5 text-xs sm:text-sm font-semibold capitalize transition-all cursor-pointer ${
                statusFilter === tab
                  ? "bg-gradient-to-r from-[#FF6B3D] to-[#FF6B38] text-white shadow-md shadow-[#FF6B3D]/25 font-bold"
                  : "text-[#A1A7B3] hover:text-[#F7F8FA] border border-transparent"
              }`}
            >
              {tab === "all" ? `All Trips (${allTrips.length})` : tab}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6E7480]" />
          <Input
            placeholder="Search by trip title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 text-sm bg-[#1D2129] border-white/10 text-[#F7F8FA] rounded-xl"
          />
        </div>
      </div>

      {/* Trips Grid or Empty State */}
      {filteredTrips.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTrips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onCopy={handleCopyClick}
            />
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center space-y-4 rounded-2xl border-dashed border-white/10 bg-[#1D2129]">
          <div className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-[#FF6B3D]/10 text-[#FF6B3D]">
            <Plane className="size-6" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="font-heading text-base font-bold text-[#F7F8FA]">
              No matching trips found
            </h3>
            <p className="text-xs text-[#A1A7B3]">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your search terms or status filter."
                : "Get started by planning your first multi-city travel adventure."}
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingTrip(null);
              setIsModalOpen(true);
            }}
            className="font-bold text-xs"
          >
            <Plus className="size-3.5 mr-1" />
            <span>Plan New Journey</span>
          </Button>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <TripFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrEdit}
        initialData={editingTrip}
        isLoading={createTripMutation.isPending || updateTripMutation.isPending}
      />
    </div>
  );
}
