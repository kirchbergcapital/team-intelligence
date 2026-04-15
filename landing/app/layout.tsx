import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Team Intelligence — AI-Powered Organizational Effectiveness",
  description:
    "A research-backed AI system combining Google Project Oxygen, Google Project Aristotle, and the Edmondson Psychological Safety Scale to measure and improve team effectiveness.",
  openGraph: {
    title: "Team Intelligence — AI-Powered Organizational Effectiveness",
    description:
      "Measure manager effectiveness and team health using Google's research frameworks. AI agents generate personalized coaching plans and intervention guides.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
