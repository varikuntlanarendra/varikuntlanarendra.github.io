export const PUBLICATION = {
  name: "The Kurnool Herald",
  tagline: "an English Daily",
  city: "Kurnool",
  state: "Andhra Pradesh",
  defaultPrice: "",
  defaultPageCount: 4,
  rniNumber: "APENG/2012/45807",
  email: "thekurnoolherald@gmail.com",
  phone: "+91 90323 69799",
  imprint:
    "Printed and Published by Narendra Kumar Varikuntla, Founder, Editor and Printed at H.No.40/421-18, Registered Office, D.No.5/284, Panchalingala (Vil & Post), Kurnool District, Andhra Pradesh State – 518 003 (Responsible for selection of news under the PRB Act) Tel: +91 90323 69799 | Email: thekurnoolherald@gmail.com",
  clippingTagline: "Trusted English Daily from Kurnool, Andhra Pradesh",
};

export interface DefaultSection {
  slug: string;
  name: string;
  accentColor: string;
  description: string;
  sortOrder: number;
}

export const DEFAULT_SECTIONS: DefaultSection[] = [
  {
    slug: "front-page",
    name: "Front Page",
    accentColor: "#C8103E",
    description:
      "Lead national, international, and state stories from today's Page 1.",
    sortOrder: 1,
  },
  {
    slug: "national",
    name: "National",
    accentColor: "#B91C1C",
    description: "Major political, judicial, policy, and civic news across India.",
    sortOrder: 2,
  },
  {
    slug: "international",
    name: "International",
    accentColor: "#3F3F46",
    description: "Global diplomacy, security, economy, and world affairs.",
    sortOrder: 3,
  },
  {
    slug: "andhra-pradesh",
    name: "Andhra Pradesh",
    accentColor: "#18181B",
    description:
      "Kurnool, Nandyal, Rayalaseema, and Andhra Pradesh governance & local reporting.",
    sortOrder: 4,
  },
  {
    slug: "telangana",
    name: "Telangana",
    accentColor: "#0F766E",
    description:
      "Hyderabad, cabinet decisions, education, agriculture, and state politics.",
    sortOrder: 5,
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    accentColor: "#A5549E",
    description: "Tollywood, Indian cinema, celebrity interviews, and culture.",
    sortOrder: 6,
  },
  {
    slug: "health",
    name: "Health",
    accentColor: "#008568",
    description: "Medical research, public wellness, nutrition, and preventive care.",
    sortOrder: 7,
  },
  {
    slug: "business",
    name: "Business",
    accentColor: "#B45309",
    description: "Markets, technology, infrastructure, mining, and AI economy.",
    sortOrder: 8,
  },
];

export const PAGE_SECTION_LABELS: Record<number, string> = {
  1: "FRONT PAGE",
  2: "NATIONAL | INTERNATIONAL",
  3: "ANDHRA PRADESH | TELANGANA",
  4: "FILMY / HEALTH / BUSINESS",
};

export function slugify(input: string, maxLength = 72): string {
  const base = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!base) return "article";
  if (base.length <= maxLength) return base;
  return base.slice(0, maxLength).replace(/-[^-]*$/, "") || base.slice(0, maxLength);
}

export function formatIndianDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getDayOfWeek(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return "";
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL || "https://varikuntlanarendra.github.io"
  ).replace(/\/$/, "");
}
