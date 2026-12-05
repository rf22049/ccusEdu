import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Belajar CCS — CCS Edu",
  description: "Pelajari konsep, proses, teknologi, dan penerapan CCS.",
};

export default function LearningLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
