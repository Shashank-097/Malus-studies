
import "./globals.css";
import type { ReactNode } from "react";
import LenisProvider from "../components/LenisProvider";
import NavHighlighter from "../components/NavHighlighter";
import Navbar from "../components/navbar";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Malus Studies ",
  description: "Learn school & B.Tech subjects",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900">
        <AuthProvider>
          <LenisProvider>
            <Navbar /> {/* ✅ CLEAN */}

            <main className="pt-28">{children}</main>

            <footer className="mt-16 bg-gray-100 py-12 text-center">
              &copy; {new Date().getFullYear()} Malus Studies
            </footer>

            <NavHighlighter />
          </LenisProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
