import { CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BudgetSummary } from "@template/shared";
import { formatINR } from "@/lib/format";

interface BudgetSummaryCardProps {
  budget: BudgetSummary;
}

export function BudgetSummaryCard({ budget }: BudgetSummaryCardProps) {
  const percentOfTarget = budget.budgetTarget
    ? Math.round((budget.total / budget.budgetTarget) * 100)
    : null;

  return (
    <Card className="p-6 sm:p-8 rounded-3xl space-y-6 shadow-xl border border-white/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Total Trip Investment
          </span>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mt-0.5">
            {formatINR(budget.total)}
          </h3>
        </div>

        {budget.budgetTarget && (
          <div className="text-right">
            <span className="text-xs text-muted-foreground block">
              Target Budget
            </span>
            <span className="text-lg font-bold text-foreground">
              {formatINR(budget.budgetTarget)}
            </span>
            <Badge
              tone={budget.overBudget ? "warning" : "success"}
              className="mt-1 text-xs"
            >
              {budget.overBudget
                ? "Over Budget Target"
                : `${percentOfTarget}% of Target`}
            </Badge>
          </div>
        )}
      </div>

      {/* Target Progress Bar if budget target exists */}
      {budget.budgetTarget && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-muted-foreground">Budget Consumption</span>
            <span
              className={budget.overBudget ? "text-danger" : "text-success"}
            >
              {percentOfTarget}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budget.overBudget ? "bg-danger" : "bg-success"
              }`}
              style={{ width: `${Math.min(percentOfTarget || 0, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* 4 Stat Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-4 rounded-2xl bg-surface-muted/40 space-y-1">
          <span className="text-[11px] font-semibold uppercase text-muted-foreground">
            Daily Average
          </span>
          <p className="text-xl font-bold text-foreground">
            {formatINR(Math.round(budget.perDayAverage))}/day
          </p>
          <span className="text-[10px] text-muted-foreground">
            {budget.durationDays} total days
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-surface-muted/40 space-y-1">
          <span className="text-[11px] font-semibold uppercase text-muted-foreground">
            Planned Activities
          </span>
          <p className="text-xl font-bold text-primary">
            {formatINR(budget.plannedActivitiesCost)}
          </p>
          <span className="text-[10px] text-muted-foreground">
            From itinerary schedule
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-surface-muted/40 space-y-1">
          <span className="text-[11px] font-semibold uppercase text-muted-foreground">
            Logged Expenses
          </span>
          <p className="text-xl font-bold text-secondary">
            {formatINR(budget.manualExpensesCost)}
          </p>
          <span className="text-[10px] text-muted-foreground">
            {budget.expensesCount} receipts
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-surface-muted/40 space-y-1">
          <span className="text-[11px] font-semibold uppercase text-muted-foreground">
            Financial Health
          </span>
          <p className="text-xl font-bold text-success flex items-center gap-1">
            <CheckCircle className="size-5" /> Optimized
          </p>
          <span className="text-[10px] text-muted-foreground">
            Live reactive breakdown
          </span>
        </div>
      </div>
    </Card>
  );
}
