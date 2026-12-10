import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Yvoo Lab — AI-Augmented Builder · SaaS MVPs · RAG · Data Pipelines",
  description:
    "I ship AI-powered products in days, async. SaaS MVPs, RAG, data pipelines, Notion API. Paris CET. EN/FR/ZH. No meetings, no bloat.",
};

export default function YvooLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script data-goatcounter="https://yvoolab.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
        <script defer src="https://cloud.umami.is/script.js" data-website-id="9600f031-15fb-4c38-9a66-6235c40d94d0"></script>
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
            <a href="/" className="text-lg font-semibold tracking-tight">
              Yvoo Lab
            </a>
            <a
              href="mailto:yvoo@yvoolab.com"
              className="hidden text-sm text-slate-600 hover:text-slate-900 sm:inline"
            >
              yvoo@yvoolab.com
            </a>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-6 py-10">{children}</main>
        <footer className="mt-20 border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl px-6 py-6 text-center text-xs text-slate-500">
            <a href="mailto:yvoo@yvoolab.com" className="hover:text-slate-900">
              yvoo@yvoolab.com
            </a>
            {" · "}
            <a
              href="https://github.com/yvoolab"
              className="hover:text-slate-900"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/yvoolab
            </a>
            {" · "}
            <a
              href="https://yvoo.gumroad.com"
              className="hover:text-slate-900"
              target="_blank"
              rel="noopener noreferrer"
            >
              gumroad.com/yvoo
            </a>
            {" · "}
            <a href="/privacy/" className="hover:text-slate-900">
              Privacy
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
