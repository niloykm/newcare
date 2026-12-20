import type { Metadata } from "next";
import { Instrument_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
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
      className={`${instrumentSans.variable} ${geistMono.variable}`}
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
                borderRadius: "12px",
                boxShadow: "var(--nc-shadow-md)",
                padding: "12px 16px",
                fontSize: "0.875rem",
                fontWeight: "500",
                background: "var(--nc-surface)",
                color: "var(--nc-ink)",
                border: "1px solid var(--nc-border)",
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
