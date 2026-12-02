import type { Metadata } from "next";

type ArticleLayoutProps = {
  children: React.ReactNode;
};

export const metadata: Metadata = {
  title: "Berita CCS | CCUS Edu",
  description: "Baca artikel dan berita seputar teknologi CCS.",
};

export default function ArticleLayout({ children }: ArticleLayoutProps) {
  return children;
}
