import type { Metadata } from "next";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create your OfferSentra account as a Candidate, HR representative, or Platform Administrator.",
};

export default function SignupPage() {
  return <SignupForm />;
}
