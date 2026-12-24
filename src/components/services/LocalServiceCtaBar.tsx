"use client";

import Link from "next/link";
import { Calendar, ArrowRight, FileText } from "lucide-react";
import { openStrategyCallModal } from "@/lib/modal-events";
import { useLocale } from "@/components/providers/LocaleProvider";

export function LocalServiceCtaBar({
  productSlug,
  productName,
}: {
  productSlug?: string;
  productName?: string;
}) {
  const { dict } = useLocale();

  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
      <button
        type="button"
        onClick={() => openStrategyCallModal()}
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:opacity-95 transition hover:-translate-y-0.5 cursor-pointer"
      >
        <Calendar className="w-4 h-4" />
        <span>{dict.localSeo.bookCallCta}</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <Link
        href="/teklif-al"
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-900 dark:text-white hover:border-blue-500 transition"
      >
        <FileText className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
        <span>{dict.localSeo.getQuoteCta}</span>
      </Link>

      {productSlug && productName && (
        <Link
          href={`/urunler/${productSlug}`}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition"
        >
          <span>{productName}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
