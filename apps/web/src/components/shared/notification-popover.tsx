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
        return <Calendar className="size-4 text-[#FF6B3D]" />;
      case "ai":
        return <Sparkles className="size-4 text-[#FFC87A]" />;
      case "budget":
        return <DollarSign className="size-4 text-emerald-400" />;
      case "share":
        return <Share2 className="size-4 text-[#FF6B38]" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex size-10 items-center justify-center rounded-xl border border-white/10 bg-[#13181F] hover:bg-[#1D2129] transition-colors text-[#F7F8FA] shadow-xs cursor-pointer"
        title="Notifications"
      >
        <Bell className="size-5 text-[#A1A7B3]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#FF6B3D] text-[10px] font-black text-white shadow-sm ring-2 ring-[#0B0D10] animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover Menu Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-white/10 bg-[#1D2129] p-4 shadow-2xl z-50 animate-fade-in space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
            <div className="flex items-center gap-2">
              <h4 className="font-heading font-bold text-sm text-[#F7F8FA]">
                Travel Notifications
              </h4>
              {unreadCount > 0 && (
                <Badge tone="primary" className="text-xs px-1.5 py-0">
                  {unreadCount} new
                </Badge>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs font-semibold text-[#FF6B3D] hover:underline flex items-center gap-1 cursor-pointer"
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
                className={`p-3 rounded-xl border transition-all text-left flex gap-3 cursor-pointer ${
                  item.read
                    ? "border-white/5 bg-[#13181F]/40 opacity-75 hover:opacity-100"
                    : "border-[#FF6B3D]/30 bg-[#FF6B3D]/5"
                }`}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#13181F] border border-white/10 shadow-xs">
                  {getIcon(item.type)}
                </div>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <h5 className="font-semibold text-xs text-[#F7F8FA] truncate">
                      {item.title}
                    </h5>
                    <span className="text-[11px] text-[#6E7480] shrink-0">
                      {item.time}
                    </span>
                  </div>

                  <p className="text-xs text-[#A1A7B3] leading-snug">
                    {item.message}
                  </p>

                  {item.link && (
                    <div className="pt-1">
                      <Link
                        to={item.link}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B3D] hover:underline"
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
          <div className="pt-2 border-t border-white/5 text-center">
            <Link
              to="/app/trips"
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-[#A1A7B3] hover:text-[#F7F8FA]"
            >
              Go to My Trips →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
