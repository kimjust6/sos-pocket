import type { Metadata } from "next";
import { ResoleWizard } from "./_components/ResoleWizard";

export const metadata: Metadata = {
  title: "Start a Climbing Shoe Resole Order",
  description:
    "Submit your climbing shoes for a full resole or toe rand repair with Vibram XS Grip 2, XS Edge, or Unparallel RS rubber. Mail-in or Mississauga drop-off.",
  alternates: {
    canonical: "/resole-form",
  },
};

export default function ResoleWizardPage() {
  return <ResoleWizard />;
}
