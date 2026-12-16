import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";

export const metadata: Metadata = {
  title: "Contact & Bureaus",
  description: "Contact The Kurnool Herald newsroom, editorial desk, and district bureaus.",
};

export default function ContactPage() {
  return <StaticPageView slug="contact" fallbackTitle="Contact & Bureaus" />;
}
