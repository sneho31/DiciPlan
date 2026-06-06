import { createFileRoute } from "@tanstack/react-router";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Set up your account — DisciPlan" },
      {
        name: "description",
        content: "Tell us about yourself and add your class routine to start using DisciPlan.",
      },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  return <OnboardingFlow />;
}
