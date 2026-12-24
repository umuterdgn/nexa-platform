"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Zap, Calendar, Cpu, Layers, CheckCircle2 } from "lucide-react";
import { openStrategyCallModal } from "@/lib/modal-events";
import { useLocale } from "@/components/providers/LocaleProvider";

export function Hero() {
  const { dict } = useLocale();
  return (
    <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 bg-slate-950">
      {/* Dynamic Animated Ambient Background (Koyu Mavi Gradient + Elektrik Mavisi Orblar + Cyber Grid) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Subtle Cyber Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)]" />

        {/* Elektrik Mavisi (Cyan) Hareketli Orb */}
        <motion.div
          animate={{
            x: [0, 40, -30, 0],
            y: [0, -50, 20, 0],
            scale: [1, 1.15, 0.95, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[10%] left-[15%] h-[520px] w-[520px] rounded-full bg-cyan-500/15 blur-[130px]"
        />

        {/* Koyu Kobalt Mavi Hareketli Orb */}
        <motion.div
          animate={{
            x: [0, -50, 40, 0],
            y: [0, 40, -30, 0],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[20%] right-[10%] h-[550px] w-[550px] rounded-full bg-blue-600/15 blur-[140px]"
        />

        {/* Merkez Odaklı Derin Radyal Gradient */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[650px] w-[850px] bg-gradient-to-b from-cyan-500/10 via-blue-700/5 to-transparent blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="mx-auto max-w-4xl text-center">
          {/* Mühendislik & Güven Rozeti */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            <span className="text-xs font-semibold tracking-wide text-cyan-300 uppercase font-mono">
              {dict.hero.badge}
            </span>
          </motion.div>

          {/* H1 Başlık */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]"
          >
            {dict.hero.titleLine1}{" "}
            <span className="block mt-2.5 text-gradient-nexa">
              {dict.hero.titleHighlight}
            </span>
          </motion.h1>

          {/* H2 Alt Başlık */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-3xl text-base sm:text-xl font-normal text-slate-300 leading-relaxed font-sans"
          >
            {dict.hero.subtitle}
          </motion.h2>

          {/* CTA Butonları */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4"
          >
            <button
              type="button"
              onClick={() => openStrategyCallModal()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-blue-600/20 transition-all duration-300 hover:opacity-95 hover:-translate-y-0.5 cursor-pointer"
            >
              <Calendar className="h-4 w-4" />
              <span>{dict.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/urunler"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-7 py-4 text-sm font-semibold text-slate-200 backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/40 hover:-translate-y-0.5"
            >
              <span>{dict.hero.secondaryCta}</span>
            </Link>
          </motion.div>

          {/* Güven ve Uyumluluk Maddeleri */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-10 text-xs font-medium text-slate-400 border-t border-slate-900 pt-6"
          >
            {dict.hero.trustNote}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
