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
    <Card className="p-6 sm:p-7 rounded-2xl space-y-6 shadow-md border border-white/5 bg-[#1D2129]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#A1A7B3]">
            Total Trip Investment
          </span>
          <h3 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F7F8FA] tracking-tight mt-0.5">
            {formatINR(budget.total)}
          </h3>
        </div>

        {budget.budgetTarget && (
          <div className="text-right">
            <span className="text-xs text-[#A1A7B3] block">Target Budget</span>
            <span className="text-lg font-bold text-[#F7F8FA]">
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
            <span className="text-[#A1A7B3]">Budget Consumption</span>
            <span
              className={
                budget.overBudget ? "text-rose-400" : "text-emerald-400"
              }
            >
              {percentOfTarget}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#13181F]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budget.overBudget
                  ? "bg-rose-500"
                  : "bg-gradient-to-r from-[#FF6B3D] to-[#FFC87A]"
              }`}
              style={{ width: `${Math.min(percentOfTarget || 0, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* 4 Stat Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-4 rounded-xl bg-[#13181F] border border-white/5 space-y-1">
          <span className="text-xs font-semibold uppercase text-[#A1A7B3]">
            Daily Average
          </span>
          <p className="font-heading text-xl font-bold text-[#F7F8FA]">
            {formatINR(Math.round(budget.perDayAverage))}/day
          </p>
          <span className="text-[11px] text-[#6E7480]">
            {budget.durationDays} total days
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#13181F] border border-white/5 space-y-1">
          <span className="text-xs font-semibold uppercase text-[#A1A7B3]">
            Planned Activities
          </span>
          <p className="font-heading text-xl font-bold text-[#FF6B3D]">
            {formatINR(budget.plannedActivitiesCost)}
          </p>
          <span className="text-[11px] text-[#6E7480]">
            From itinerary schedule
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#13181F] border border-white/5 space-y-1">
          <span className="text-xs font-semibold uppercase text-[#A1A7B3]">
            Logged Expenses
          </span>
          <p className="font-heading text-xl font-bold text-[#FFC87A]">
            {formatINR(budget.manualExpensesCost)}
          </p>
          <span className="text-[11px] text-[#6E7480]">
            {budget.expensesCount} receipts
          </span>
        </div>

        <div className="p-4 rounded-xl bg-[#13181F] border border-white/5 space-y-1">
          <span className="text-xs font-semibold uppercase text-[#A1A7B3]">
            Financial Health
          </span>
          <p className="font-heading text-xl font-bold text-emerald-400 flex items-center gap-1">
            <CheckCircle className="size-4.5" /> Optimized
          </p>
          <span className="text-[11px] text-[#6E7480]">
            Live reactive breakdown
          </span>
        </div>
      </div>
    </Card>
  );
}
