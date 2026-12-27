import { Plus_Jakarta_Sans, Fraunces, Amiri } from "next/font/google";
import "./globals.css";
import Nav from "../components/Nav";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const arabic = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata = {
  title: "Muslim Job — Karier & Amanah Lembaga Islam",
  description:
    "Menghubungkan profesional, pendidik, dan asatizah dengan pesantren, sekolah Islam, masjid, dan lembaga filantropi terverifikasi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable} ${arabic.variable}`}>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)] pb-20 md:pb-0">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
