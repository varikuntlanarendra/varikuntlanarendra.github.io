import type { Metadata } from "next";
import { StaticPageView } from "@/components/StaticPageView";

export const metadata: Metadata = {
  title: "Editorial & RNI Details",
  description: "Official RNI registration, publisher imprint, and editorial standards of The Kurnool Herald.",
};

export default function EditorialRniPage() {
  return <StaticPageView slug="editorial-rni" fallbackTitle="Editorial & RNI Details" />;
}
