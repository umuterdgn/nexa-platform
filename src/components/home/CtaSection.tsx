"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, ArrowRight, ShieldCheck, Clock, FileCode } from "lucide-react";
import { openStrategyCallModal } from "@/lib/modal-events";
import { useLocale } from "@/components/providers/LocaleProvider";

export function CtaSection() {
  const { dict } = useLocale();

  return (
    <section className="relative py-20 sm:py-28 overflow-hidden bg-slate-50 dark:bg-[#060913]">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-8 sm:p-14 text-center shadow-lg"
        >
          <div className="relative mx-auto max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-4 py-1.5 text-xs font-mono font-semibold text-blue-700 dark:text-cyan-400">
              <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-cyan-400" />
              {dict.cta.pill}
            </div>

            <h2 className="mt-6 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              {dict.cta.titleStart}{" "}
              <span className="text-gradient-nexa">{dict.cta.titleHighlight}</span>
            </h2>

            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {dict.cta.subtitle}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <button
                type="button"
                onClick={() => openStrategyCallModal()}
                className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 px-7 py-4 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Zap className="h-4 w-4 text-white" />
                <span>{dict.cta.primaryBtn}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <Link
                href="/teklif-al"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 dark:border-white/[0.12] bg-slate-50 dark:bg-slate-900 px-7 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:border-blue-500 transition"
              >
                {dict.cta.secondaryBtn}
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-slate-200 dark:border-white/[0.08] text-start">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-400 border border-blue-500/20">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    {dict.cta.card1Title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {dict.cta.card1Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-400 border border-blue-500/20">
                  <FileCode className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    {dict.cta.card2Title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {dict.cta.card2Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-400 border border-blue-500/20">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    {dict.cta.card3Title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {dict.cta.card3Desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
