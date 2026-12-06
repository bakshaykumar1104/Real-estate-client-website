import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Properties & Customer Portal",
  description:
    "Access your shortlisted properties, recently viewed homes, saved searches, and scheduled site visits with AK Groups & Finance.",
};

export default function FavoritesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
