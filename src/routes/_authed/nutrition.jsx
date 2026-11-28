import { Outlet, createFileRoute } from "@tanstack/react-router";
import NutritionTabs from "@/components/nutrition/NutritionTabs";

function NutritionLayout() {
  return (
    <div className="space-y-5">
      <NutritionTabs />
      <Outlet />
    </div>
  );
}

export const Route = createFileRoute("/_authed/nutrition")({
  head: () => ({ meta: [{ title: "Nutrition — lotus" }] }),
  component: NutritionLayout,
});