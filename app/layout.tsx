import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/ui.css";
import "@/styles/app.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Finance Desk",
  description: "Upload a CSV and let a team of AI agents analyze it",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
