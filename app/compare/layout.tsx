import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Properties",
  description:
    "Compare apartments, villas, independent houses, open plots, and commercial properties side by side across Visakhapatnam.",
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
