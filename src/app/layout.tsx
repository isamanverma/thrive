import { type Metadata, type Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeScript } from "@/components/theme-script";
import { AccessibilityScript } from "@/components/accessibility-script";
import { ClerkProvider } from "@clerk/nextjs";
import {
  Geist,
  Geist_Mono,
  Plus_Jakarta_Sans,
  DM_Sans,
  Space_Grotesk,
} from "next/font/google";
import UserSyncProvider from "@/components/UserSyncProvider";
import { AppShortcuts } from "@/components/dashboard/AppShortcuts";
import ScrollToTop from "@/components/ScrollToTop";
import { MotionProvider } from "@/components/motion-provider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";
import { cn } from "@/lib/utils";

const spaceGroteskHeading = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
});

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://thrive.isamanverma.me";
const siteTitle = "Thrive — Meal and workout planner";
const siteDescription =
  "Describe what you ate in plain words, get calories and macros, and plan your week of meals and workouts in one place.";
const shareImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Thrive share card: “Say what you ate. See the whole day add up.” beside the Thrive cow mascot and a daily calorie and macro dashboard.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#18181B" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: "Thrive",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      {
        url: "/apple-touch-icon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Thrive",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    siteName: "Thrive",
    title: siteTitle,
    description: siteDescription,
    url: "/",
    locale: "en_US",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [shareImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        suppressHydrationWarning
        className={cn(
          "font-sans",
          dmSans.variable,
          spaceGroteskHeading.variable,
        )}
      >
        <body
          className={`${geistSans.variable} ${geistMono.variable} ${plusJakartaSans.variable} antialiased bg-background text-foreground`}
        >
          <ThemeScript />
          <AccessibilityScript />
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ScrollToTop />
            <MotionProvider>
              <UserSyncProvider>{children}</UserSyncProvider>
            </MotionProvider>
            <AppShortcuts />
            <Toaster />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
