import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MobileShell } from "@/components/layout/MobileShell";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "";
const isGithubPages = process.env.GITHUB_ACTIONS === "true";
const isUserPage = repositoryName.endsWith(".github.io");
const basePath = isGithubPages && !isUserPage ? `/${repositoryName}` : "";

export const metadata: Metadata = {
  title: "Aulas da Luciana",
  description: "Organizador mobile para aulas de canto.",
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: [
      {
        url: `${basePath}/icons/favicon.ico`,
        sizes: "any",
      },
      {
        url: `${basePath}/icons/icon-32.png`,
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: `${basePath}/icons/icon-192.png`,
        sizes: "192x192",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: `${basePath}/icons/apple-touch-icon.png`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Aulas Luciana",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <PwaRegistrar basePath={basePath} />
        <MobileShell>{children}</MobileShell>
      </body>
    </html>
  );
}
