import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Plus,
  ArrowLeft,
  Trash2,
  Edit,
  Receipt,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { BudgetSummaryCard } from "../components/budget-summary-card";
import { CategoryDistribution } from "../components/category-distribution";
import { ExpenseModal } from "../components/expense-modal";
import {
  useTripBudget,
  useExpenses,
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
} from "../hooks/use-budget";
import { useFullItinerary } from "@/features/itinerary/hooks/use-itinerary";
import { ItineraryHeader } from "@/features/itinerary/components/itinerary-header";
import type { ExpenseResponse, CreateExpenseInput } from "@template/shared";
import { webRoutes } from "@/config/routes";
import { formatINR } from "@/lib/format";

export function TripBudgetPage() {
  const { id: tripId } = useParams<{ id: string }>();

  const {
    data: budget,
    isPending: isBudgetPending,
    isError: isBudgetError,
  } = useTripBudget(tripId);

  const { data: itinerary } = useFullItinerary(tripId);
  const { data: expenses, isPending: isExpensesPending } = useExpenses(tripId);

  const createExpenseMutation = useCreateExpense(tripId!);
  const updateExpenseMutation = useUpdateExpense(tripId!);
  const deleteExpenseMutation = useDeleteExpense(tripId!);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseResponse | null>(
    null,
  );

  if (isBudgetPending || isExpensesPending) {
    return (
      <div className="flex flex-col min-h-96 items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-muted-foreground font-medium">
          Loading financial tracking and receipts...
        </p>
      </div>
    );
  }

  if (isBudgetError || !budget) {
    return (
      <div className="surface-card rounded-3xl p-10 text-center space-y-4 max-w-lg mx-auto">
        <AlertCircle className="size-12 text-danger mx-auto" />
        <h2 className="text-xl font-bold text-foreground">
          Could Not Load Budget
        </h2>
        <p className="text-xs text-muted-foreground">
          Unable to compute financial analytics for this trip.
        </p>
        <Link to={webRoutes.trips}>
          <Button size="sm">
            <ArrowLeft className="size-3.5 mr-1.5" /> Return to My Trips
          </Button>
        </Link>
      </div>
    );
  }

  const handleCreateOrUpdate = async (payload: CreateExpenseInput) => {
    if (editingExpense) {
      await updateExpenseMutation.mutateAsync({
        expenseId: editingExpense.id,
        payload,
      });
    } else {
      await createExpenseMutation.mutateAsync(payload);
    }
  };

  const handleEditClick = (expense: ExpenseResponse) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (expenseId: string) => {
    if (window.confirm("Delete this expense receipt?")) {
      deleteExpenseMutation.mutate(expenseId);
    }
  };

  const allExpenses = expenses || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-fade-in">
      {/* Header with Navigation Tabs */}
      {itinerary && (
        <ItineraryHeader itinerary={itinerary} activeTab="budget" />
      )}

      {/* Main Budget Summary Card */}
      <BudgetSummaryCard budget={budget} />

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Category Breakdown Progress Bars (5 cols) */}
        <div className="lg:col-span-5">
          <CategoryDistribution budget={budget} />
        </div>

        {/* Logged Expenses Table (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6 rounded-3xl space-y-5 border border-border/70 bg-surface shadow-sm">
            <div className="flex items-center justify-between border-b border-border/50 pb-4">
              <div>
                <h4 className="font-extrabold text-lg text-foreground flex items-center gap-2">
                  <Receipt className="size-5 text-primary" />
                  <span>Manual Receipts & Expenses</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  {allExpenses.length} receipts logged for accommodation,
                  dining, or flights.
                </p>
              </div>

              <Button
                size="sm"
                onClick={() => {
                  setEditingExpense(null);
                  setIsModalOpen(true);
                }}
                className="font-semibold shadow-md shadow-primary/20 text-xs"
              >
                <Plus className="size-4 mr-1" />
                <span>Log Expense</span>
              </Button>
            </div>

            {allExpenses.length > 0 ? (
              <div className="space-y-2.5">
                {allExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-surface-muted/40 p-3.5 transition-all hover:bg-surface-muted/80"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          tone="primary"
                          className="text-[10px] uppercase font-bold px-2 py-0.5"
                        >
                          {exp.category}
                        </Badge>
                        {exp.date && (
                          <span className="text-[11px] text-muted-foreground font-medium">
                            {String(exp.date).slice(0, 10)}
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-foreground">
                        {exp.note || "General Expense"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-foreground text-sm">
                        {formatINR(exp.amount)}
                      </span>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditClick(exp)}
                          className="size-7 p-0 text-muted-foreground hover:text-foreground"
                          title="Edit receipt"
                        >
                          <Edit className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(exp.id)}
                          className="size-7 p-0 text-danger hover:bg-danger/15"
                          title="Delete receipt"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center space-y-2">
                <Receipt className="size-8 text-muted-foreground/30 mx-auto" />
                <p className="text-xs text-muted-foreground">
                  No manual receipts logged yet. Click &quot;Log Expense&quot;
                  to record flights, hotels, or dining tickets.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Expense Modal */}
      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={editingExpense}
        isLoading={
          createExpenseMutation.isPending || updateExpenseMutation.isPending
        }
      />
    </div>
  );
}
