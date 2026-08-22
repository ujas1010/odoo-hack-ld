import { Outlet } from "react-router-dom";
import { AppHeader } from "@/components/shared/app-header";
import { AppSidebar } from "@/components/shared/app-sidebar";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20">
      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <AppSidebar />
          <div className="flex-1 min-w-0 w-full space-y-6">
            <AppHeader />
            <main className="w-full">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
