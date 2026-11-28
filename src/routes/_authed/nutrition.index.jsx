import { createFileRoute } from "@tanstack/react-router";
import PageHeader from "@/components/PageHeader";
import PantryPanel from "@/components/nutrition/PantryPanel";
import SuggestionsCard from "@/components/nutrition/SuggestionsCard";

function PantryPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Nutrition"
        title="Your pantry"
        description="What's already at home, organised by food group. Everything here flows into your nutrition analytics."
      />
      <div className="grid gap-5 xl:grid-cols-12 xl:gap-6">
        <div className="xl:col-span-7">
          <PantryPanel />
        </div>
        <div className="xl:col-span-5">
          <SuggestionsCard />
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authed/nutrition/")({
  head: () => ({ meta: [{ title: "Pantry — lotus" }] }),
  component: PantryPage,
});