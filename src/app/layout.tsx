import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Because — decision memory for teams that ship",
  description:
    "Because keeps the reasoning behind your team's decisions, searchable in plain language. On-device semantic search, Amplify Gen 3 backend, $0 to run at demo scale.",
  openGraph: {
    title: "Because — decision memory for teams that ship",
    description:
      "Why did we do it that way? Because remembers. Ask in plain language; the answer comes with the options you weighed and the day to look again.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
