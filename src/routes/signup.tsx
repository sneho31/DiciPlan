import { createFileRoute } from "@tanstack/react-router";
import { SignupFlow } from "@/components/signup/SignupFlow";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign up — DisciPlan" },
      {
        name: "description",
        content:
          "Create your DisciPlan account with your UIU email to access your academic strategist.",
      },
      { property: "og:title", content: "Sign up — DisciPlan" },
      {
        property: "og:description",
        content: "Verify your UIU email to start planning smarter.",
      },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  return <SignupFlow />;
}
