import type { Metadata } from "next";
import { Cormorant_Garamond, Dancing_Script, Inter } from "next/font/google";
import AuthProvider from "@/components/providers/AuthProvider";
import PWAInstallBanner from "@/components/pwa/PWAInstallBanner";
import MetaPixel from "@/components/consent/MetaPixel";
import "./globals.css";

/*
 * Las letras se descargan al compilar y las sirve la propia web.
 *
 * Antes iban con un @import en globals.css, detrás de lo que genera Tailwind, y
 * el navegador ignora cualquier @import que no sea lo primero: no se cargaban.
 */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const dancing = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-dancing",
  preload: false,
});

export const metadata: Metadata = {
  title: "The Heels | Posing Academy by Alejandra Sanchis",
  description:
    "Culturismo es el arte de esculpir tu cuerpo. Posing es el arte de mostrar tu trabajo. Academia de posing para culturismo con clases online y presenciales.",
  manifest: "/manifest.json",
  themeColor: "#e8839b",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "The Heels",
  },
  keywords: [
    "posing",
    "culturismo",
    "bodybuilding",
    "academia",
    "clases posing",
    "Alejandra Sanchis",
    "The Heels",
  ],
  openGraph: {
    title: "The Heels | Posing Academy",
    description:
      "Culturismo es el arte de esculpir tu cuerpo. Posing es el arte de mostrar tu trabajo.",
    type: "website",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-ES"
      className={`${cormorant.variable} ${inter.variable} ${dancing.variable}`}
    >
      <head>
        <meta name="version" content="1.0.4-blog-pro" />
      </head>
      <body className="font-body">
        <AuthProvider>
          {children}
          <PWAInstallBanner />
          <MetaPixel />
        </AuthProvider>
      </body>
    </html>
  );
}
