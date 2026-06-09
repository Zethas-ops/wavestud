/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Camera,
  Play,
  Image as ImageIcon,
  Film,
  X,
  ZoomIn,
  Eye,
} from "lucide-react";

export const GallerySection = ({ galleryItems }) => {
  const [activeType, setActiveType] = useState("all");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);

  // High-quality default gallery seed elements if database hasn't loaded or is empty
  const defaultGallery = [
    {
      id: "g1",
      title: "Pentas Irama Vol. 13 - Crowd Chaos",
      type: "image",
      url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800",
      category: "Gigs",
      description:
        "Underground energetic crowds celebrating raw music synergy in Pamengkang Cirebon.",
      createdAt: "2026-05-12",
    },
    {
      id: "g2",
      title: "Backstage Vibe with THE COTTONS",
      type: "image",
      url: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=800",
      category: "Backstage",
      description:
        "Candid warm pre-show ritual and tuning sessions under colonial amber courtyard bulbs.",
      createdAt: "2026-05-15",
    },
    {
      id: "g3",
      title: "Synthesizer Machine Sequence Sync",
      type: "image",
      url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800",
      category: "Studio",
      description:
        "Analogue hardware modular racks capturing atmospheric post-shoegaze delay sequences.",
      createdAt: "2026-05-20",
    },
    {
      id: "g4",
      title: "Waves Indie Cinema - Official Reel",
      type: "video",
      url: "https://www.w3schools.com/html/mov_bbb.mp4", // Safe mock video source
      category: "Promotion",
      description:
        "Cinematic brand output and digital documentation on subcultural expansion across West Java.",
      createdAt: "2026-06-01",
    },
    {
      id: "g5",
      title: "Pentas Irama Vol. 14 Soundcheck Session",
      type: "video",
      url: "https://www.w3schools.com/html/movie.mp4", // Safe mock video source
      category: "Gigs",
      description:
        "Direct audio capture from drum overhead mics syncing colonial acoustic reflections.",
      createdAt: "2026-06-05",
    },
    {
      id: "g6",
      title: "Exhibition Setup: Pesisir Visual Arts",
      type: "image",
      url: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=800",
      category: "Studio",
      description:
        "Poets and graphical designers compiling original artwork panels at pamengkang HQ.",
      createdAt: "2026-06-05",
    },
  ];

  const displayItems = galleryItems.length > 0 ? galleryItems : defaultGallery;

  const filteredItems = displayItems.filter((item) => {
    const matchesType = activeType === "all" || item.type === activeType;
    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;
    return matchesType && matchesCategory;
  });

  const categories = ["all", "Gigs", "Studio", "Backstage", "Promotion"];

  return (
    <section className="bg-black text-white py-16 px-5 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Gallery Title Heading */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono tracking-[0.3em] text-[#ff4d00]/95 font-bold uppercase block">
            ▲ CAPTURING GENUINE MOMENTUMS
          </span>
          <h1 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-white uppercase">
            CREATIVE MULTIMEDIA GALLERY
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
            Exclusively cataloguing raw cinematic events, backstage candidate
            journals, and independent production visual documentation archives
            of WΛV'es Studio.
          </p>
        </div>

        {/* Filter Toolbar controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-y border-zinc-900 py-6">
          {/* Photos vs Videos tabs */}
          <div className="flex gap-1.5 bg-[#09090b] p-1 rounded-xl border border-zinc-900">
            <button
              onClick={() => setActiveType("all")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                activeType === "all"
                  ? "bg-zinc-900 text-emerald-400 shadow"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <span>ALL MEDIA</span>
            </button>
            <button
              onClick={() => setActiveType("image")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                activeType === "image"
                  ? "bg-zinc-900 text-emerald-400 shadow"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>PHOTOS</span>
            </button>
            <button
              onClick={() => setActiveType("video")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                activeType === "video"
                  ? "bg-zinc-900 text-emerald-400 shadow"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>VIDEOS</span>
            </button>
          </div>

          {/* Category badges list */}
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-wider transition-all uppercase ${
                  activeCategory === cat
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold"
                    : "bg-transparent border border-zinc-900 text-zinc-500 hover:text-white"
                }`}
              >
                {cat === "all" ? "— ALL CATEGORIES" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Media grid container */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 text-zinc-500 font-mono text-xs border border-dashed border-zinc-900 rounded-xl">
            — NO MEDIA MATCHES YOUR CONFIGURATION —
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="bg-[#09090b] border border-zinc-900/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-emerald-500/5 hover:border-zinc-800 transition-all duration-300 group cursor-pointer flex flex-col justify-between"
              >
                {/* Media frame */}
                <div className="relative h-64 bg-zinc-950 overflow-hidden flex items-center justify-center">
                  {item.type === "image" ? (
                    <img
                      referrerPolicy="no-referrer"
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      {/* Video placeholder display of the thumbnail/canvas */}
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 z-10 duration-300 flex items-center justify-center">
                        <div className="w-12 h-12 bg-white/95 group-hover:bg-emerald-500 group-hover:text-black rounded-full shadow-lg flex items-center justify-center text-zinc-900 transition-all">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                      </div>

                      {/* Show nice poster background */}
                      <img
                        referrerPolicy="no-referrer"
                        src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=400"
                        alt={item.title}
                        className="w-full h-full object-cover blur-[1px]"
                      />
                    </div>
                  )}

                  {/* Absolute metadata badges */}
                  <span className="absolute bottom-4 left-4 z-20 text-[9px] font-mono tracking-widest bg-black text-white px-2.5 py-1 rounded-md border border-zinc-800">
                    {item.category}
                  </span>

                  <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 rounded-full p-2 text-white">
                    {item.type === "image" ? (
                      <ZoomIn className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </div>
                </div>

                {/* Typography details */}
                <div className="p-6 space-y-2 select-none">
                  <div className="flex justify-between items-center text-[9px] font-mono text-zinc-400">
                    <span className="uppercase flex items-center gap-1">
                      {item.type === "image" ? (
                        <ImageIcon className="w-3 h-3 text-indigo-500" />
                      ) : (
                        <Film className="w-3 h-3 text-red-500" />
                      )}
                      {item.type}
                    </span>
                    <span>{item.createdAt}</span>
                  </div>
                  <h3 className="text-base font-display font-extrabold text-white group-hover:text-emerald-400 transition-colors uppercase leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-zinc-400 text-xs font-light leading-relaxed line-clamp-2">
                    {item.description ||
                      "Waves studio archival collection moment and documentary log."}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Full-screen Media modal backdrop overlay zoom */}
        {selectedItem && (
          <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 sm:p-8 backdrop-blur-sm animate-fadeIn">
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white rounded-full p-3 transition-colors cursor-pointer"
              title="Close Preview Screen"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full bg-[#09090b] border border-zinc-900/60 rounded-2xl overflow-hidden shadow-2xl flex flex-col select-none text-white">
              <div className="p-4 bg-black border-b border-zinc-900/50 flex items-center justify-between">
                <div>
                  <span className="font-mono text-[9px] text-emerald-400 uppercase tracking-widest block">
                    — ARCHIVAL PREVIEW // CATEGORY: {selectedItem.category}
                  </span>
                  <h4 className="text-sm font-display font-extrabold uppercase tracking-tight truncate max-w-lg mt-0.5">
                    {selectedItem.title}
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-zinc-500">
                  {selectedItem.createdAt}
                </span>
              </div>

              {/* Large frame component */}
              <div className="bg-black flex items-center justify-center p-3 relative h-[50vh] sm:h-[60vh]">
                {selectedItem.type === "image" ? (
                  <img
                    referrerPolicy="no-referrer"
                    src={selectedItem.url}
                    alt={selectedItem.title}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                ) : (
                  <video
                    src={selectedItem.url}
                    controls
                    autoPlay
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                )}
              </div>

              {/* Bottom explanatory descriptor context */}
              <div className="p-6 bg-zinc-950 font-sans border-t border-zinc-900/50">
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  {selectedItem.description ||
                    "A cohesive artistic moment curated by the creative independent platform WΛV'es Studio."}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
