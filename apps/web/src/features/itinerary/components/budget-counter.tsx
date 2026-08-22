import {
  Wallet,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Activity,
  Calendar,
} from "lucide-react";
import type { BudgetSummary } from "@template/shared";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";

interface BudgetCounterProps {
  budget: BudgetSummary;
  durationDays: number;
  totalActivities: number;
}

export function BudgetCounter({
  budget,
  durationDays,
  totalActivities,
}: BudgetCounterProps) {
  const totalCost = Number(budget.total);
  const targetBudget = budget.budgetTarget ? Number(budget.budgetTarget) : null;
  const remainingBudget =
    targetBudget !== null ? targetBudget - totalCost : null;
  const percentUsed =
    targetBudget && targetBudget > 0
      ? Math.min(Math.round((totalCost / targetBudget) * 100), 100)
      : null;

  const isOverBudget =
    budget.overBudget || (remainingBudget !== null && remainingBudget < 0);
  const isNearLimit =
    percentUsed !== null && percentUsed >= 85 && percentUsed <= 100;

  const getHealthTone = () => {
    if (isOverBudget) return "danger";
    if (isNearLimit) return "warning";
    return "success";
  };

  const dailyAverage =
    budget.perDayAverage !== undefined
      ? Number(budget.perDayAverage).toFixed(2)
      : durationDays > 0
        ? (totalCost / durationDays).toFixed(2)
        : "0.00";

  return (
    <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-5 border border-white/20 shadow-xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/20 text-primary">
            <Wallet className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">
              Live Budget & Spending Engine
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Reactive aggregation of planned activities & travel costs
            </p>
          </div>
        </div>

        {targetBudget !== null && (
          <Badge
            tone={getHealthTone()}
            className="font-bold text-xs uppercase px-2.5 py-0.5"
          >
            {isOverBudget
              ? "Over Budget"
              : isNearLimit
                ? "Near Limit"
                : "Healthy"}
          </Badge>
        )}
      </div>

      {/* Main Totals Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Total Cost */}
        <div className="rounded-2xl border border-border/60 bg-surface-muted/30 p-3.5 space-y-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <DollarSign className="size-3 text-primary" /> Total Planned
          </span>
          <p className="text-xl sm:text-2xl font-black text-foreground">
            $
            {totalCost.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>

        {/* Target Budget or Daily Average */}
        <div className="rounded-2xl border border-border/60 bg-surface-muted/30 p-3.5 space-y-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <TrendingUp className="size-3 text-secondary" /> Daily Average
          </span>
          <p className="text-xl sm:text-2xl font-black text-secondary">
            ${dailyAverage}{" "}
            <span className="text-[10px] font-normal text-muted-foreground">
              / day
            </span>
          </p>
        </div>

        {/* Target or Remaining */}
        <div className="rounded-2xl border border-border/60 bg-surface-muted/30 p-3.5 space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Activity className="size-3 text-primary-light" /> Target Status
          </span>
          {targetBudget !== null ? (
            <p
              className={`text-xl sm:text-2xl font-black ${
                isOverBudget ? "text-danger" : "text-emerald-500"
              }`}
            >
              {isOverBudget ? "-" : "+"}$
              {Math.abs(remainingBudget!).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          ) : (
            <p className="text-sm font-semibold text-muted-foreground pt-1">
              No target set
            </p>
          )}
        </div>
      </div>

      {/* Progress Bar if Target Budget Exists */}
      {targetBudget !== null && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-muted-foreground">
              {formatINR(totalCost)} of {formatINR(targetBudget)} budget
            </span>
            <span
              className={`font-bold ${
                isOverBudget
                  ? "text-danger"
                  : isNearLimit
                    ? "text-amber-500"
                    : "text-emerald-500"
              }`}
            >
              {percentUsed}% Used
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted border border-border/50">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                isOverBudget
                  ? "bg-danger"
                  : isNearLimit
                    ? "bg-amber-500"
                    : "bg-gradient-to-r from-emerald-500 to-teal-400"
              }`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
        </div>
      )}

      {/* Quick Summary Pill Highlights */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs border-t border-border/40 text-muted-foreground">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="size-3.5 text-primary" />
          <span>{totalActivities} scheduled experiences</span>
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="size-3.5 text-secondary" />
          <span>{durationDays} days travel duration</span>
        </span>
        {isOverBudget && (
          <span className="flex items-center gap-1 text-danger font-semibold">
            <AlertTriangle className="size-3.5 text-danger" />
            <span>Exceeds target budget limit</span>
          </span>
        )}
      </div>
    </div>
  );
}
