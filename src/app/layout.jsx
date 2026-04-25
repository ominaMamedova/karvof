import { Inter } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "@/components/LayoutWrapper";
import { CartProvider } from "@/context/CartContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata = {
  title: "KARVO - Har xil turdagi kundalik ehtiyojlar va sevimli mashg'ulotlarni ta'minlaydigan bozor",
  description: "Har xil turdagi kundalik ehtiyojlar va sevimli mashg'ulotlarni ta'minlaydigan bozor.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz" className={`${inter.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col text-[16px]">
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <LayoutWrapper>{children}</LayoutWrapper>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
