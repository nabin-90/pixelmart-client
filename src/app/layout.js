import { Instrument_Serif, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "PixelMart — Digital Products Marketplace",
    template: "%s | PixelMart",
  },
  description:
    "Buy and sell website templates, UI kits, code packages, graphics and ebooks on PixelMart, a marketplace for digital products by independent creators.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {children}
        <Toaster
          position="top-center"
          duration={4000}
          toastOptions={{
            style: {
              background: "#171923",
              color: "#F6F5F1",
              border: "1px solid rgba(246, 245, 241, 0.16)",
            },
          }}
        />
      </body>
    </html>
  );
}
