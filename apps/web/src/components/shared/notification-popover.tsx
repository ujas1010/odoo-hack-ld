import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Sparkles,
  Calendar,
  DollarSign,
  Share2,
  CheckCheck,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard-summary";
import { formatINR } from "@/lib/format";

interface NotificationItem {
  id: string;
  type: "countdown" | "budget" | "ai" | "share";
  title: string;
  message: string;
  time: string;
  read: boolean;
  link?: string;
}

export function NotificationPopover() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data: dashboardData } = useDashboardSummary();

  const nextTrip = dashboardData?.recentTrips?.[0];
  const totalBudget = dashboardData?.stats?.totalBudget ?? 0;

  // Initialize notifications dynamically based on user state
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "notif-1",
      type: "countdown",
      title: nextTrip
        ? `Journey: ${nextTrip.name}`
        : "Plan Your Next Adventure",
      message: nextTrip
        ? `Upcoming departure on ${String(nextTrip.startDate).slice(0, 10)} with ${nextTrip.stopsCount} stops.`
        : "You have zero active trips scheduled. Discover world cities now!",
      time: "Just now",
      read: false,
      link: nextTrip ? `/app/trips/${nextTrip.id}/builder` : "/app/explore",
    },
    {
      id: "notif-2",
      type: "ai",
      title: "Smart AI Itinerary Optimizer",
      message:
        "AI recommendation engine ready to generate schedules for your stops.",
      time: "10m ago",
      read: false,
      link: nextTrip ? `/app/trips/${nextTrip.id}/builder` : "/app/explore",
    },
    {
      id: "notif-3",
      type: "budget",
      title: "Live Budget Tracking",
      message:
        totalBudget > 0
          ? `Current active investment across all trips: ${formatINR(totalBudget)}.`
          : "Log your flight, hotel, and dining receipts to keep expenses optimized.",
      time: "1h ago",
      read: false,
      link: nextTrip ? `/app/trips/${nextTrip.id}/budget` : "/app/trips",
    },
    {
      id: "notif-4",
      type: "share",
      title: "Public Link Sharing",
      message:
        "Shareable public travel links enabled. Anyone with link can duplicate itineraries.",
      time: "1d ago",
      read: true,
      link: nextTrip ? `/app/trips/${nextTrip.id}/builder` : "/app/trips",
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markSingleAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const getIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "countdown":
        return <Calendar className="size-4 text-primary" />;
      case "ai":
        return <Sparkles className="size-4 text-secondary" />;
      case "budget":
        return <DollarSign className="size-4 text-success" />;
      case "share":
        return <Share2 className="size-4 text-accent" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex size-9 items-center justify-center rounded-xl border border-border/60 bg-surface hover:bg-surface-muted transition-colors text-foreground shadow-xs"
        title="Notifications"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-black text-white shadow-sm ring-2 ring-background animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover Menu Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl border border-border/80 bg-surface p-4 shadow-2xl z-50 animate-fade-in space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
            <div className="flex items-center gap-2">
              <h4 className="font-extrabold text-sm text-foreground">
                Travel Notifications
              </h4>
              {unreadCount > 0 && (
                <Badge tone="primary" className="text-[10px] px-1.5 py-0">
                  {unreadCount} new
                </Badge>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <CheckCheck className="size-3" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
            {notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => markSingleAsRead(item.id)}
                className={`p-3 rounded-2xl border transition-all text-left flex gap-3 ${
                  item.read
                    ? "border-border/40 bg-surface-muted/20 opacity-80"
                    : "border-primary/30 bg-primary/5"
                }`}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-surface border border-border/60 shadow-xs">
                  {getIcon(item.type)}
                </div>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <h5 className="font-bold text-xs text-foreground truncate">
                      {item.title}
                    </h5>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {item.time}
                    </span>
                  </div>

                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {item.message}
                  </p>

                  {item.link && (
                    <div className="pt-1">
                      <Link
                        to={item.link}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                      >
                        <span>View Details</span>
                        <ExternalLink className="size-2.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="pt-2 border-t border-border/40 text-center">
            <Link
              to="/app/trips"
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Go to My Trips →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
