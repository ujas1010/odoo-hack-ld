import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Plus, ArrowLeft, Trash2, Edit } from "lucide-react";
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
import type { ExpenseResponse, CreateExpenseInput } from "@template/shared";
import { webRoutes } from "@/config/routes";

export function TripBudgetPage() {
  const { id: tripId } = useParams<{ id: string }>();

  const {
    data: budget,
    isPending: isBudgetPending,
    isError: isBudgetError,
  } = useTripBudget(tripId);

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
      <div className="flex min-h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isBudgetError || !budget) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-lg mx-auto">
        <h3 className="text-xl font-bold">Could not load trip budget</h3>
        <Link to={webRoutes.trips}>
          <Button variant="outline">Back to Trips</Button>
        </Link>
      </Card>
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
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Link
            to={webRoutes.trips}
            className="hover:text-foreground flex items-center gap-1"
          >
            <ArrowLeft className="size-3.5" /> Back to My Trips
          </Link>
          <span>/</span>
          <span className="text-foreground">{budget.tripName}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Budget & Financial Tracking
            </h2>
            <p className="text-xs text-muted-foreground">
              Automated total calculation including activities, lodging, food,
              and transit receipts.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/app/trips/${tripId}/builder`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Builder
            </Link>
            <Link
              to={`/app/trips/${tripId}/timeline`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Timeline View
            </Link>
            <Link
              to={`/app/trips/${tripId}/calendar`}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-all"
            >
              Calendar View
            </Link>
            <Link
              to={`/app/trips/${tripId}/budget`}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              Budget & Expenses
            </Link>
          </div>
        </div>
      </div>

      {/* Main Budget Summary Cards */}
      <BudgetSummaryCard budget={budget} />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Category Breakdown Progress Bars (5 cols) */}
        <div className="lg:col-span-5">
          <CategoryDistribution budget={budget} />
        </div>

        {/* Logged Expenses Table (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6 rounded-3xl space-y-5">
            <div className="flex items-center justify-between border-b border-border/50 pb-4">
              <div>
                <h4 className="font-bold text-lg text-foreground">
                  Logged Manual Receipts
                </h4>
                <p className="text-xs text-muted-foreground">
                  {allExpenses.length} receipt entries logged for this trip.
                </p>
              </div>

              <Button
                size="sm"
                onClick={() => {
                  setEditingExpense(null);
                  setIsModalOpen(true);
                }}
                className="font-semibold shadow-md shadow-primary/20"
              >
                <Plus className="size-4" />
                <span>Log Expense</span>
              </Button>
            </div>

            {allExpenses.length > 0 ? (
              <div className="space-y-2.5">
                {allExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-surface-muted/30 p-3.5 transition-all hover:bg-surface-muted/60"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Badge
                          tone="primary"
                          className="text-[10px] capitalize px-2 py-0"
                        >
                          {exp.category}
                        </Badge>
                        {exp.date && (
                          <span className="text-xs text-muted-foreground">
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
                        ${Number(exp.amount).toLocaleString()}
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
                          className="size-7 p-0 text-danger hover:bg-danger-light/20"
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
              <div className="py-8 text-center space-y-2">
                <p className="text-xs text-muted-foreground">
                  No receipts logged yet. Click "+ Log Expense" to record
                  flights, dining, or shopping receipts.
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
