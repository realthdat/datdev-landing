import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { DOMAIN } from "./products";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin", "vietnamese"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

const title = "DATDEV: Turning ideas into reality";
const description =
  "The home of every web app by DATDEV. Each one lives at its own address on datdev.tech.";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${DOMAIN}`),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "DATDEV", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#030a26" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
