import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin Workspace",
  description: "Admin CRM requires a Node.js server host.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
      <h1 className="heading-3 text-[#14251F]">Admin CRM Unavailable on Static Hosting</h1>
      <p className="body-6 text-[#68766F]">
        This site is running as a static export on GitHub Pages, which does not run a backend server or database APIs. To use the Admin CRM and staff login, deploy the full-stack branch on a Node.js host or run locally.
      </p>
      <Link
        href="/"
        className="button-md inline-flex items-center px-4 py-2 rounded-xl bg-[#123C32] text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}
