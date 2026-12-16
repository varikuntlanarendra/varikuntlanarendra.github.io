import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for The Kurnool Herald digital edition and website.",
};

export default function PrivacyPage() {
  return <StaticPageView slug="privacy" fallbackTitle="Privacy Policy" />;
}
