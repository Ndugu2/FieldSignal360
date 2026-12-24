import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata: Metadata = {
  title: "FieldSignal 360 - Connecting Farmers to Better Markets",
  description:
    "Connect farmers with buyers across Uganda through live market intelligence, fair UGX pricing, and AI agricultural advisory.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#F3F7F4] text-[#0B2E1E]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
