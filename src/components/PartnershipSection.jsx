/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CheckCircle } from "lucide-react";

export const PartnershipSection = ({ partnerships }) => {
  return (
    <section className="bg-black text-white py-16 px-5 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Partnership & Case study header */}
        <div className="flex flex-col md:flex-row justify-between items-baseline gap-4 border-b border-zinc-900 pb-8">
          <div>
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">
              003 / BRAND COLLABORATIONS
            </span>
            <h1 className="text-4xl font-display font-extrabold tracking-tighter text-zinc-100">
              TRUSTED SPONSORS & PARTNERS
            </h1>
          </div>
          <span className="font-mono text-zinc-500 text-xs uppercase">
            008 / HISTORIC CO-BRANDS
          </span>
        </div>

        {/* Brand Sponsor Logos - visual matching PDF slide 08 */}
        <div className="bg-[#09090b] p-8 rounded-lg border border-zinc-950/60 flex flex-col justify-center space-y-8">
          <span className="text-center text-[10px] uppercase font-mono tracking-widest text-[#ff4d00]/90">
            — TRUSTED NETWORK CO-BRANDS
          </span>
          <div className="flex flex-wrap items-center justify-center gap-12 md:gap-16 opacity-75 grayscale hover:grayscale-0 duration-300">
            {/* Seed of logos with Swiss text representations since actual files are absent */}
            {[
              "Kementerian Kebudayaan",
              "JNE Express",
              "KAI (Kereta Api)",
              "Pertamina Group",
              "Unilever Indonesia",
              "Grab Jabar",
              "by.U Cell",
              "Guinness Beer",
            ].map((logo) => (
              <div key={logo} className="flex flex-col items-center">
                <div className="text-sm font-display font-black tracking-tighter text-white">
                  {logo.split(" ")[0]}
                </div>
                <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest">
                  {logo.split(" ")[1] || "CO"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Collaboration Case Studies mapping PDF Portfolio 1 & 2 */}
        <div className="space-y-6">
          <h2 className="text-2xl font-display font-black text-white tracking-tight border-l-2 border-[#ff4d00] pl-3">
            Active Agency Case Studies (Portfolio 2)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partnerships.map((partner) => (
              <div
                key={partner.id}
                className="bg-zinc-950 border border-zinc-900 p-6 rounded hover:border-zinc-800 transition-all space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono bg-zinc-900 text-emerald-400 px-2.5 py-1 rounded">
                    {partner.category}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">
                    Est. {partner.year}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold font-display text-white">
                    {partner.name}
                  </h3>
                  <p className="text-[#ff4d00]/90 font-mono text-xs font-semibold uppercase">
                    {partner.projectHistory}
                  </p>
                </div>

                <p className="text-zinc-400 text-xs leading-relaxed">
                  {partner.collaborationDetail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
