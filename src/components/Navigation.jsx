/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Menu, X, ArrowUpRight, Shield, QrCode } from "lucide-react";

export const Navigation = ({
  activeTab,
  setActiveTab,
  selectedRole,
  onRoleClick,
  isLoggedIn,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: "home", label: "HOME" },
    { id: "about", label: "ABOUT" },
    { id: "events", label: "EVENTS" },
    { id: "merch", label: "MERCH" },
    { id: "gallery", label: "GALLERY" },
    { id: "talents", label: "TALENTS" },
    { id: "partnerships", label: "PARTNERSHIP" },
  ];

  const tocItems = [
    { num: "001", label: "ABOUT US", tab: "about" },
    { num: "002", label: "SERVICES", tab: "about" },
    { num: "003", label: "OUR PARTNERSHIP", tab: "partnerships" },
    { num: "004", label: "PORTFOLIO 1 (EVENTS)", tab: "events" },
    { num: "005", label: "MEDIA SHOWCASE", tab: "gallery" },
    { num: "006", label: "TALENT MANAGEMENT", tab: "talents" },
    { num: "007", label: "OUR MERCHANDISE", tab: "merch" },
    { num: "010", label: "ANGGARAN / METRICS", tab: "admin" },
    { num: "011", label: "SPONSOR BENEFITS", tab: "partnerships" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#050507]/90 backdrop-blur-md border-b border-zinc-900/50 font-sans tracking-tight">
      {/* Dynamic Scrolling Ticker - Boiler Room inspired */}
      <div className="bg-emerald-500 text-black text-[10px] font-mono font-bold py-1 overflow-hidden whitespace-nowrap border-b border-black select-none">
        <div className="inline-block animate-[marquee_25s_linear_infinite] whitespace-nowrap">
          WAVES.STUD • PROMOTOR • BRAND ACTIVATION • DIGITAL AGENCY • PUBLISHING
          • LIVE PROJECT CIREBON, INDONESIA • INTENSE COHESIVE MOMENTUM •
          EXCLUSIVE DROP LIVE NOW •
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-5 py-3 h-16 flex items-center justify-between">
        {/* Core Swiss typography Logo Branding */}
        <div
          onClick={() => setActiveTab("home")}
          className="cursor-pointer group flex items-baseline gap-1"
        >
          <span className="font-display font-extrabold text-2xl tracking-tighter text-white transition-colors duration-200 group-hover:text-emerald-400">
            WΛV'es
          </span>
          <span className="font-mono text-[9px] text-[#ff4d00]/90 font-semibold tracking-widest uppercase animate-pulse">
            studio
          </span>
        </div>

        {/* Desktop Swiss Horizontal Nav Links */}
        <nav className="hidden xl:flex items-center gap-7">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`text-[11px] font-mono tracking-widest uppercase transition-all duration-300 hover:text-emerald-400 py-1 relative cursor-pointer ${
                activeTab === item.id
                  ? "text-emerald-400 font-bold"
                  : "text-zinc-400"
              }`}
            >
              <span>{item.label}</span>
              {activeTab === item.id && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-emerald-500 rounded-full animate-fadeIn"></span>
              )}
            </button>
          ))}
        </nav>

        {/* System Interaction Buttons (Admin Portal, QR code reader gateway) */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <button
                onClick={() => setActiveTab("scanner")}
                className={`flex items-center gap-1.5 px-3 py-1.5 bg-zinc-950 hover:bg-zinc-900 rounded border transition-all text-xs font-mono font-medium cursor-pointer ${
                  activeTab === "scanner"
                    ? "text-emerald-400 border-emerald-500/30"
                    : "text-zinc-400 border-zinc-950"
                }`}
                title="Ticket Check-in Scanner Simulator"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>SCANNER</span>
              </button>

              <button
                onClick={() => setActiveTab("admin")}
                className={`flex items-center gap-1.5 px-3 py-1.5 bg-zinc-950 hover:bg-zinc-900 border rounded transition-all text-xs font-mono font-medium cursor-pointer ${
                  activeTab === "admin"
                    ? "text-[#ff4d00] border-[#ff4d00]/30"
                    : "text-zinc-400 border-zinc-950"
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-[10px] tracking-widest uppercase font-semibold">
                  DASHBOARD
                </span>
              </button>

              {/* Quick RBAC indicator */}
              <div
                onClick={onRoleClick}
                className="cursor-pointer bg-zinc-950 border border-zinc-950 hover:border-zinc-900 rounded px-2.5 py-1.5 text-[10px] font-mono text-zinc-400 flex items-center gap-1.5 active:scale-95 transition-all select-none"
                title="Your active administrative authorization"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{selectedRole}</span>
              </div>
            </>
          ) : (
            <button
              onClick={() => setActiveTab("login")}
              className="bg-black hover:bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white px-3.5 py-1.5 rounded font-mono text-[10px] tracking-widest uppercase cursor-pointer"
            >
              STAFF GATE
            </button>
          )}
        </div>

        {/* Mobile Header Buttons */}
        <div className="flex xl:hidden items-center gap-3">
          {isLoggedIn && (
            <span className="bg-zinc-950 border border-zinc-900 px-2 py-1 rounded text-[9px] font-mono text-zinc-400">
              {selectedRole.split(" ")[0]}
            </span>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-white hover:text-emerald-400 transition-colors p-1"
            id="mobile-nav-toggle"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Slide-out Menu Container (Table of Contents Style from PDF pg. 02) */}
      {isOpen && (
        <div className="xl:hidden bg-[#09090b] border-t border-zinc-900/80 px-5 py-6 space-y-6 animate-fadeIn">
          <div className="space-y-3">
            <h3 className="text-[10px] font-mono tracking-widest text-[#ff4d00] uppercase font-bold">
              — SYSTEM NAVIGATION MAP
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`text-left text-sm font-semibold tracking-wider font-display uppercase py-1 cursor-pointer ${
                    activeTab === item.id ? "text-emerald-400" : "text-zinc-300"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {isLoggedIn ? (
                <>
                  <button
                    onClick={() => {
                      setActiveTab("scanner");
                      setIsOpen(false);
                    }}
                    className="text-left text-sm font-semibold tracking-wider text-emerald-400 uppercase font-display py-1 cursor-pointer"
                  >
                    QR CHECK-IN
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("admin");
                      setIsOpen(false);
                    }}
                    className="text-left text-sm font-semibold tracking-wider text-orange-500 uppercase font-display py-1 cursor-pointer"
                  >
                    DASHBOARD
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setActiveTab("login");
                    setIsOpen(false);
                  }}
                  className="text-left text-sm font-semibold tracking-wider text-zinc-400 hover:text-white uppercase font-display py-1 cursor-pointer font-bold"
                >
                  ADMIN SIGN IN
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-4 space-y-3">
            <h3 className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold">
              — PROGRAM INDEX (TABLE OF CONTENTS)
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {tocItems.map((toc) => (
                <div
                  key={toc.num}
                  onClick={() => {
                    if (toc.tab === "admin" && !isLoggedIn) {
                      setActiveTab("login");
                    } else {
                      setActiveTab(toc.tab);
                    }
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-between text-xs text-zinc-300 hover:text-zinc-100 py-1 transition-all cursor-pointer font-mono border-b border-zinc-900/50 pb-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-500 text-[10px]">
                      {toc.num}
                    </span>
                    <span>{toc.label}</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
