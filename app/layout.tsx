import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Precifica · Calculadora de mercado para confecção",
  description:
    "Calcule custo unitário, markup, margem, impostos e taxas de marketplace com indicadores econômicos ao vivo (Selic, IPCA e câmbio).",
  applicationName: "Precifica",
  keywords: [
    "precificação",
    "confecção",
    "moda",
    "markup",
    "margem",
    "marketplace",
    "calculadora de preço",
  ],
  authors: [{ name: "Precifica" }],
  openGraph: {
    title: "Precifica · Calculadora de precificação de mercado",
    description:
      "Descubra o preço certo para cada canal de venda, com margem real, impostos e custo financeiro do estoque.",
    type: "website",
    locale: "pt_BR",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#060a11",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh antialiased">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 grid-lines opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 55% at 15% 0%, rgba(16,185,129,0.16), transparent 60%), radial-gradient(50% 45% at 85% 5%, rgba(56,189,248,0.14), transparent 65%), radial-gradient(70% 60% at 50% 100%, rgba(167,139,250,0.10), transparent 70%)",
          }}
        />
        {children}
      </body>
    </html>
  );
}
