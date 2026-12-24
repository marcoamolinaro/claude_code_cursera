import type { Metadata, Viewport } from "next";
import "@fontsource-variable/hanken-grotesk/index.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ExpensesProvider } from "@/components/ExpensesProvider";
import { UIProvider } from "@/components/UIProvider";

export const metadata: Metadata = {
  title: { default: "Dashboard | Tally", template: "%s | Tally" },
  description: "Track your expenses and see where your money goes.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f6f5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ExpensesProvider>
          <UIProvider>
            <AppShell>{children}</AppShell>
          </UIProvider>
        </ExpensesProvider>
      </body>
    </html>
  );
}
