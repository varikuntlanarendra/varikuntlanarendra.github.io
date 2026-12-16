import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";

export const metadata: Metadata = {
  title: "About Us",
  description: "About The Kurnool Herald — English daily published from Kurnool, Andhra Pradesh.",
};

export default function AboutPage() {
  return <StaticPageView slug="about" fallbackTitle="About The Kurnool Herald" />;
}
