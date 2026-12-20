import { Suspense } from "react";

import DashboardSkeleton from "@/components/DashboardSkeleton";
import PopulationDashboard from "@/components/PopulationDashboard";

export default function Page() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PopulationDashboard />
    </Suspense>
  );
}
