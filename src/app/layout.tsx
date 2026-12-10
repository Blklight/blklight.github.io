import { GeistPixelCircle, GeistPixelSquare } from "geist/font/pixel";
import type { Metadata } from "next";
import {
  DM_Serif_Display,
  Inter,
  JetBrains_Mono,
  Lexend,
} from "next/font/google";
import { getTranslations } from "next-intl/server";
import { Html } from "@/components/html";
import { I18nProvider } from "@/components/i18n-provider";
import { ImageFilterDefs } from "@/components/image-filters/image-filter-defs";
import { LayoutBase } from "@/components/layout-base";
import { QueryProvider } from "@/components/query-provider";
import { SessionBootstrap } from "@/components/session-bootstrap";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { crimsonPro } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** The "geometric" typography: wide, open letters for easy reading. */
const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
});

/** Titles of the serif typography: Crimson Pro is a text face. One weight. */
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const AUTH_REDIRECT_SCRIPT = `try{if((location.pathname==="/"||location.pathname==="/auth")){var s=JSON.parse(localStorage.getItem("blklight-auth")||"null");s=s&&s.state;if(s&&s.isAuthenticated&&s.user){document.documentElement.style.visibility="hidden";location.replace(s.user.onboardingComplete?"/dashboard":"/onboarding")}}}catch(e){}`;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("siteTitle"), description: t("siteDescription") };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <Html
      className={cn(
        "antialiased",
        inter.variable,
        "font-mono",
        jetBrainsMono.variable,
        crimsonPro.variable,
        lexend.variable,
        dmSerif.variable,
        GeistPixelSquare.variable,
        GeistPixelCircle.variable,
      )}
    >
      <head>
        {/* "/" and "/auth" are static HTML: redirect a persisted session before first paint. */}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static inline script
          dangerouslySetInnerHTML={{ __html: AUTH_REDIRECT_SCRIPT }}
        />
      </head>
      <body>
        <ImageFilterDefs />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          themes={["light", "dark", "book", "system"]}
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider>
            <QueryProvider>
              <SessionBootstrap />
              <TooltipProvider>
                <LayoutBase>{children}</LayoutBase>
              </TooltipProvider>
              <Toaster />
            </QueryProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </Html>
  );
}
