import { Plane, Hotel, Utensils, Sparkles, Receipt } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { BudgetSummary } from "@template/shared";
import { formatINR } from "@/lib/format";

interface CategoryDistributionProps {
  budget: BudgetSummary;
}

const categoryIcons = {
  transport: Plane,
  accommodation: Hotel,
  meals: Utensils,
  activities: Sparkles,
  other: Receipt,
};

export function CategoryDistribution({ budget }: CategoryDistributionProps) {
  const { byCategory, categoryPercentages } = budget;

  const categories = [
    { key: "transport" as const, label: "Transport & Flights" },
    { key: "accommodation" as const, label: "Hotels & Stays" },
    { key: "meals" as const, label: "Food & Dining" },
    { key: "activities" as const, label: "Attractions & Tours" },
    { key: "other" as const, label: "Miscellaneous" },
  ];

  return (
    <Card className="p-6 rounded-3xl space-y-6">
      <div>
        <h4 className="font-bold text-lg text-foreground">
          Category Spending Breakdown
        </h4>
        <p className="text-xs text-muted-foreground">
          Distribution across travel categories including activities and manual
          expenses.
        </p>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const amount = byCategory[cat.key] || 0;
          const pct = Math.round(categoryPercentages[cat.key] || 0);
          const Icon = categoryIcons[cat.key];

          return (
            <div key={cat.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-foreground">
                  <Icon className="size-4 text-primary" />
                  {cat.label}
                </span>
                <span className="font-bold text-foreground">
                  {formatINR(amount)} ({pct}%)
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
