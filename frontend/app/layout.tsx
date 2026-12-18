// app/layout.tsx
import { Inter } from "next/font/google";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { cx } from "@/utils/cx";
import { AppNavigation } from "@/components/application/navigation/app-navigation";
import "@/styles/globals.css"; // replaces the default "./globals.css" import

// BoardUI's theme reads its typeface from --font-inter (styles/theme.css).
// The opsz axis renders display sizes in Inter Display, as on boardui.com.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // On <html>, where theme.css resolves the font, in place of the Geist variables.
    <html lang="zh-CN" dir="ltr" className={cx(inter.variable, "h-full antialiased")}>
      <body className="min-h-full flex flex-col">
        <DirectionProvider locale="zh-CN">
          <AppNavigation />
          {children}
        </DirectionProvider>
      </body>
    </html>
  );
}
