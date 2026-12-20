import type { Metadata } from "next";
import { Libre_Caslon_Display, Hanken_Grotesk, DM_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const libreCaslonDisplay = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display-face",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body-face",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
  display: "swap",
});

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("newcare-theme");
    var theme = stored === "dark" || stored === "light" ? stored : "light";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
`;

export const metadata: Metadata = {
  title: "NewCare | In-Home Nursing, Caregiving and Specialist Care",
  description:
    "RN-supervised in-home nursing, dementia and post-surgical care, and board-certified physician consultations across Greater New York and the Tri-State area.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-scroll-behavior="smooth"
      className={`${libreCaslonDisplay.variable} ${hankenGrotesk.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] btn-primary"
          >
            Skip to main content
          </a>
          <Toaster
            position="top-right"
            containerStyle={{ top: 84, right: 16 }}
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: "0px",
                boxShadow: "none",
                padding: "12px 16px",
                fontSize: "0.875rem",
                fontWeight: "500",
                background: "var(--color-paper)",
                color: "var(--color-ink)",
                border: "1px solid var(--color-rule-ink)",
              },
            }}
          />
          <Navbar />
          <main id="main-content" className="min-h-[calc(100vh-140px)]">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
