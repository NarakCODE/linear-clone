import { Suspense } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { MyIssuesPage } from "@/components/issues/MyIssuesPage";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function IssuesPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Suspense fallback={null}>
          <MyIssuesPage />
        </Suspense>
      </SidebarInset>
    </SidebarProvider>
  );
}
