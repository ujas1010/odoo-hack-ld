import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppHeader } from "@/components/shared/app-header";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { AssistantWidget } from "@/features/assistant/components/assistant-widget";

export function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground antialiased selection:bg-primary/20">
      {/* Sidebar: Fixed Docked on Desktop, Sliding Drawer on Mobile */}
      <AppSidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <AppHeader onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <main className="flex-1 w-full max-w-[1700px] mx-auto px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
          <Outlet />
        </main>
      </div>

      {/* Global guided assistant — available on every authenticated screen */}
      <AssistantWidget />
    </div>
  );
}
