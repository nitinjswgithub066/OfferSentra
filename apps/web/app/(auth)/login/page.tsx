import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to OfferSentra to manage verified offer letters, candidate consent permissions, HR queues, and governance.",
};

export default function LoginPage() {
  return <LoginForm />;
}
