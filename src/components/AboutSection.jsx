/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Sparkles, BookOpen, Volume2, Landmark } from "lucide-react";

export const AboutSection = () => {
  return (
    <section className="bg-black text-white min-h-screen py-16 px-5 font-sans">
      <div className="max-w-7xl mx-auto space-y-20">
        {/* Core Profile Narrative matching PDF page 03 & 04 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">
              001 / ABOUT WAVES STUDIO
            </span>
            <h1 className="text-4xl lg:text-5xl font-display font-extrabold tracking-tight leading-tight text-zinc-100">
              Kultur Kontemporer Pesisir.
            </h1>
            <div className="w-16 h-1 bg-[#ff4d00]" />
          </div>

          <div className="lg:col-span-8 space-y-6 text-zinc-400 font-light text-base lg:text-lg leading-relaxed">
            <p>
              <strong className="text-white font-medium">Wave Studio</strong>{" "}
              merupakan kolektif studio independen yang didirikan oleh seorang
              seniman, penulis, penyair, dan promotor yang berbasis di{" "}
              <strong className="text-white font-medium">
                Kota Cirebon, Indonesia
              </strong>
              .
            </p>
            <p>
              Sebagai organisasi seni budaya, Wave Studio giat mendorong
              kemajuan gagasan literasi dan seni rupa dalam konteks suburban,
              identitas kota, dan lingkup luas kebudayaan melalui pameran,
              festival, ruang baca mandiri, diskusi kebudayaan, lokakarya,
              penelitian, dan penerbitan buku independen.
            </p>
            <p className="text-sm bg-[#ff4d00]/5 border-l-2 border-[#ff4d00] p-4 font-normal text-[#ff4d00]/90">
              "Industri hiburan di Cirebon masih membutuhkan pengelolaan
              profesional yang mampu menjembatani seniman, pelaku industri, dan
              masyarakat luas dalam satu ekosistem acara yang terkurasi dan
              berkualitas."
            </p>
          </div>
        </div>

        {/* Focus Graphic Rings from PDF Page 06 (Fokus & Keunggulan Circles) */}
        <div className="border-t border-zinc-900 pt-16 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="font-mono text-[10px] text-zinc-500 tracking-wider">
              SWISS STRATEGIC GRAPHIC MODEL (PG. 06)
            </span>
            <h2 className="text-2xl font-display font-bold text-white tracking-tight">
              Fokus & Keunggulan Kolektif
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto items-center">
            {/* FOCUS RINGS */}
            <div className="premium-card bg-zinc-950/40 p-8 rounded-xl border border-zinc-900/60 flex flex-col items-center space-y-6 text-center shadow-lg">
              <span className="text-xs font-mono tracking-widest text-[#10b981] uppercase font-bold badge-glow-emerald px-3 py-1 rounded-full">
                — FOKUS UTAMA
              </span>
              <div className="relative w-56 h-56 flex items-center justify-center">
                {/* Simulated circle coordinates */}
                <div className="absolute w-56 h-56 rounded-full border border-emerald-500/10 animate-pulse"></div>
                <div className="absolute w-44 h-44 rounded-full border border-zinc-800/80"></div>
                <div className="absolute w-32 h-32 rounded-full border border-zinc-900"></div>
                <div className="absolute w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <span className="text-xs font-bold text-emerald-400 tracking-widest glow-emerald">
                    FOKUS
                  </span>
                </div>
              </div>
              <ul className="text-zinc-400 text-xs font-mono space-y-2.5">
                <li>• Pengembagan Pasar Lebih Luas</li>
                <li>• Analisis Data Pasar Realtime</li>
                <li>• Support Team Profesional</li>
              </ul>
            </div>

            {/* KEUNGGULAN RINGS */}
            <div className="premium-card amber-premium-card bg-zinc-950/40 p-8 rounded-xl border border-zinc-900/60 flex flex-col items-center space-y-6 text-center shadow-lg">
              <span className="text-xs font-mono tracking-widest text-amber-500 uppercase font-bold badge-glow-orange px-3 py-1 rounded-full">
                — KEUNGGULAN BERSAING
              </span>
              <div className="relative w-56 h-56 flex items-center justify-center">
                <div className="absolute w-56 h-56 rounded-full border border-amber-500/10 animate-pulse"></div>
                <div className="absolute w-44 h-44 rounded-full border border-zinc-800/80"></div>
                <div className="absolute w-32 h-32 rounded-full border border-zinc-900"></div>
                <div className="absolute w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                  <span className="text-xs font-bold text-amber-400 tracking-widest text-shadow[0_0_8px_rgba(245,158,11,0.3)]">
                    KEUNGGULAN
                  </span>
                </div>
              </div>
              <ul className="text-zinc-400 text-xs font-mono space-y-2.5">
                <li>• Event Creator & Promotor Teknis</li>
                <li>• Sosial Media & Digital Management</li>
                <li>• Premium Branding Activation</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Services mapping PDF pg. 07 & 21-29 */}
        <div className="border-t border-zinc-900 pt-16 space-y-10">
          <div className="flex flex-col md:flex-row justify-between items-baseline gap-4">
            <h2 className="text-3xl font-display font-extrabold tracking-tight text-white editorial-title">
              Core Creative Services.
            </h2>
            <span className="font-mono text-zinc-500 text-xs uppercase tracking-widest">
              002 / WHAT WAVES OPERATES
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 premium-card bg-zinc-950 border border-zinc-900/50 rounded-xl group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/2 rounded-full filter blur-xl group-hover:bg-emerald-500/5 duration-300 pointer-events-none" />
              <div className="bg-zinc-900/80 text-emerald-400 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 shadow-inner border border-zinc-800">
                <Volume2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 mb-2 font-display">
                Promotor
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed font-light">
                Membangun, mendanai, dan menggelar festival panggung musik
                pesisir bermutu tinggi dangan totalitas kurasi.
              </p>
            </div>

            <div className="p-6 premium-card bg-zinc-950 border border-zinc-900/50 rounded-xl group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#ff4d00]/2 rounded-full filter blur-xl group-hover:bg-[#ff4d00]/5 duration-300 pointer-events-none" />
              <div className="bg-zinc-900/80 text-[#ff4d00] p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 shadow-inner border border-zinc-800">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 mb-2 font-display">
                Brand Activation
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed font-light">
                Menyusun strategi, visual branding, kampanye sosial media, dan
                pemasaran taktis di lapangan (Katakita, Eat Roll, etc.).
              </p>
            </div>

            <div className="p-6 premium-card bg-zinc-950 border border-zinc-900/50 rounded-xl group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/2 rounded-full filter blur-xl group-hover:bg-amber-500/5 duration-300 pointer-events-none" />
              <div className="bg-zinc-900/80 text-amber-500 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 shadow-inner border border-zinc-800">
                <Landmark className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 mb-2 font-display">
                Digital Agency
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed font-light">
                Mengelola taktis akun media sosial, pemotretan komersial,
                pembuatan video pariwisata daerah hingga perumahan elit.
              </p>
            </div>

            <div className="p-6 premium-card bg-zinc-950 border border-zinc-900/50 rounded-xl group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/2 rounded-full filter blur-xl group-hover:bg-sky-500/5 duration-300 pointer-events-none" />
              <div className="bg-zinc-900/80 text-sky-400 p-3 rounded-lg w-12 h-12 flex items-center justify-center mb-5 transition-transform group-hover:scale-110 shadow-inner border border-zinc-800">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 mb-2 font-display">
                Publishing
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed font-light">
                Penerbitan buku karya sastra puisi Indonesia, biografi
                petualang, zine kolektif lokal, and pencetakan cover cat minyak.
              </p>
            </div>
          </div>
        </div>

        {/* Audiens Impact Metrics matching PDF pg. 35 */}
        <div className="border-t border-zinc-900 pt-16 bg-zinc-950/20 p-8 rounded-xl border border-zinc-900/60">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-zinc-900">
            <div className="pt-6 md:pt-0">
              <h4 className="font-mono text-xs text-zinc-500 uppercase tracking-widest mb-1">
                Average Event Attendance
              </h4>
              <p className="text-4xl font-display font-extrabold text-[#ff4d00]">
                200+ PAX
              </p>
              <p className="text-xs text-zinc-400 mt-2">
                Audiens intim bersolidaritas tinggi
              </p>
            </div>

            <div className="pt-6 md:pt-0">
              <h4 className="font-mono text-xs text-zinc-500 uppercase tracking-widest mb-1">
                Total Attendance (17 Editions)
              </h4>
              <p className="text-4xl font-display font-extrabold text-white">
                5,000+ PEOPLE
              </p>
              <p className="text-xs text-zinc-400 mt-2">
                Berjejaring aktif lintas Ciayumajakuning
              </p>
            </div>

            <div className="pt-6 md:pt-0">
              <h4 className="font-mono text-xs text-zinc-500 uppercase tracking-widest mb-1">
                Average Repeat Return Rate
              </h4>
              <p className="text-4xl font-display font-extrabold text-emerald-400">
                40% VISITORS
              </p>
              <p className="text-xs text-zinc-400 mt-2">
                Penggemar musik alternatif militan
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
