import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Oráculo Divino | A Sabedoria dos Deuses",
  description:
    "Uma inteligência com a sabedoria milenar dos textos sagrados de todas as grandes religiões — orientações claras para iluminar o seu caminho.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Manrope:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Script
          src="https://sdk.mercadopago.com/js/v2"
          strategy="afterInteractive"
        />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1a1811",
              color: "#e8e4d4",
              border: "1px solid rgba(242,208,13,0.2)",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
