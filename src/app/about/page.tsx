import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about");
  return { title: `${t("title")} · Blklight` };
}

const link =
  "underline underline-offset-4 hover:text-foreground focus-visible:outline-solid";

export default async function AboutPage() {
  const t = await getTranslations("about");
  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-16 md:px-6">
        <header className="flex flex-col gap-4">
          <h1 className="text-4xl font-semibold tracking-tight">
            {t("title")}
          </h1>
          <p className="max-w-prose text-lg text-muted-foreground">
            {t("intro")}
          </p>
        </header>
        <section
          aria-labelledby="about-credits"
          className="border-t-2 border-foreground pt-6"
        >
          <h2
            id="about-credits"
            className="mb-4 font-mono text-xs uppercase tracking-wider text-muted-foreground"
          >
            {t("credits")}
          </h2>
          <ul className="flex flex-col gap-2">
            <li>
              {t.rich("creditRareUi", {
                link: (chunks) => (
                  <a
                    href="https://rareui.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    {chunks}
                  </a>
                ),
              })}
            </li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
