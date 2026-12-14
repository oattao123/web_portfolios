import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";

export const metadata: Metadata = {
  title: "Chayakrit Charoenthammakit | AI Engineer & Full-Stack Developer",
  description:
    "Portfolio of Chayakrit Charoenthammakit — AI Engineer specializing in Machine Learning, Deep Learning, Computer Vision, and Full-Stack Development. KMUTT Applied Computer Science student.",
  keywords: [
    "AI Engineer",
    "Machine Learning",
    "Deep Learning",
    "Full-Stack Developer",
    "Computer Vision",
    "KMUTT",
    "Portfolio",
    "Chayakrit Charoenthammakit",
    "ชยกฤต เจริญธรรมกิจ",
    "Dollatham Charoenthammakit",
  ],
  openGraph: {
    title: "Chayakrit Charoenthammakit | AI Engineer",
    description:
      "AI Engineer & Full-Stack Developer portfolio — Machine Learning, Computer Vision, and production-ready applications.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
