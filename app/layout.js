import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const sans = DM_Sans({ variable: "--font-sans-face", subsets: ["latin"] });
const serif = Fraunces({ variable: "--font-serif-face", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata = {
  title: "BookEasy: online booking for salons and clinics",
  description: "Your own booking page. Customers pick a service, a person and a free slot; you get a clean diary and ready WhatsApp reminders.",
};

export const viewport = { themeColor: "#1c1915" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
