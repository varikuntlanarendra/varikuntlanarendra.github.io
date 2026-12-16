import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";

export const metadata: Metadata = {
  title: "Advertise With Us",
  description: "Print and digital advertising opportunities with The Kurnool Herald.",
};

export default function AdvertisePage() {
  return <StaticPageView slug="advertise" fallbackTitle="Advertise With Us" />;
}
