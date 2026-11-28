import { GeistPixelCircle, GeistPixelSquare } from "geist/font/pixel";
import type { Metadata } from "next";
import { EB_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import { getTranslations } from "next-intl/server";
import { Html } from "@/components/html";
import { I18nProvider } from "@/components/i18n-provider";
import { LayoutBase } from "@/components/layout-base";
import { QueryProvider } from "@/components/query-provider";
import { SessionBootstrap } from "@/components/session-bootstrap";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-garamond",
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
        ebGaramond.variable,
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
