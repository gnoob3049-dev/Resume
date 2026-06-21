import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts";
import { OnboardingTour } from "@/components/onboarding-tour";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ATS Match — See which keywords your resume is missing. $1 lifetime.",
  description:
    "ATS Match is an honest, client-side resume keyword optimizer. Paste your resume and a job description to see exactly which keywords you're missing. $1 lifetime, no subscription. Your resume never leaves your browser.",
  keywords: [
    "ATS",
    "resume",
    "keyword",
    "job application",
    "resume optimizer",
    "ATS score",
    "resume checker",
  ],
  authors: [{ name: "ATS Match" }],
  openGraph: {
    title: "ATS Match — $1 lifetime resume keyword optimizer",
    description:
      "See which keywords your resume is missing. $1 lifetime. No AI fluff, no subscription. Your text never leaves your browser.",
    siteName: "ATS Match",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ATS Match — $1 lifetime resume keyword optimizer",
    description:
      "See which keywords your resume is missing. $1 lifetime. Client-side, no AI fluff.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <KeyboardShortcuts />
          <OnboardingTour />
          <Toaster />
          <SonnerToaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
