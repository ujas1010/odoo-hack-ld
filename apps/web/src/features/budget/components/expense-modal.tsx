import { useState, useEffect } from "react";
import { X, DollarSign, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  CreateExpenseInput,
  ExpenseResponse,
  ExpenseCategoryType,
} from "@template/shared";
import toast from "react-hot-toast";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateExpenseInput) => Promise<void>;
  initialData?: ExpenseResponse | null;
  isLoading?: boolean;
}

const categories: { key: ExpenseCategoryType; label: string }[] = [
  { key: "transport", label: "Transport & Transit" },
  { key: "accommodation", label: "Accommodation" },
  { key: "meals", label: "Meals & Drinks" },
  { key: "activities", label: "Activities" },
  { key: "other", label: "Other / Misc" },
];

export function ExpenseModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading,
}: ExpenseModalProps) {
  const [category, setCategory] = useState<ExpenseCategoryType>("meals");
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (initialData) {
      setCategory(initialData.category);
      setAmount(Number(initialData.amount));
      setDate(initialData.date ? String(initialData.date).slice(0, 10) : "");
      setNote(initialData.note || "");
    } else {
      setCategory("meals");
      setAmount(0);
      setDate(new Date().toISOString().split("T")[0] || "");
      setNote("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid expense amount.");
      return;
    }

    await onSubmit({
      category,
      amount: Number(amount),
      date: date || undefined,
      note: note || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-surface p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 pb-4">
          <div>
            <h3 className="text-xl font-bold text-foreground">
              {initialData ? "Edit Logged Expense" : "Record New Expense"}
            </h3>
            <p className="text-xs text-muted-foreground">
              Track receipts, flights, dining, and stay costs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-surface-muted transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Expense Category
            </label>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 dark:bg-black/20 p-2.5 text-sm text-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ExpenseCategoryType)
              }
            >
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <DollarSign className="size-3.5" /> Amount ($) *
              </label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount || ""}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5" /> Date
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Receipt Note / Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Airport taxi, Hotel tax, Ramen dinner"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 dark:bg-black/20 p-3 text-xs text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="font-semibold shadow-lg shadow-primary/25"
            >
              {isLoading
                ? "Saving..."
                : initialData
                  ? "Update Expense"
                  : "Record Expense"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
