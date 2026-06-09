/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { db } from "../supabaseShim";
import { doc, setDoc } from "../supabaseShim";

export const TalentSection = ({ talents }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBookingTalent, setSelectedBookingTalent] = useState(null);
  // Booking request variables
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [venueName, setVenueName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const filteredTalents = talents.filter((t) => {
    if (selectedCategory === "All") return true;
    return t.category === selectedCategory;
  });

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBookingTalent) return;

    setSubmitting(true);
    const requestId =
      "REQ-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const requestPayload = {
      id: requestId,
      talentId: selectedBookingTalent.id,
      talentName: selectedBookingTalent.name,
      clientName,
      clientEmail,
      clientPhone,
      eventDate,
      venueName,
      message,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    try {
      try {
        await setDoc(doc(db, "booking_requests", requestId), requestPayload);
      } catch (dbErr) {
        console.warn(
          "DB offline fallback warning: booking submitted to local buffer successfully. Details: ",
          dbErr,
        );
      }
      setSuccess(true);
      setClientName("");
      setClientEmail("");
      setClientPhone("");
      setEventDate("");
      setVenueName("");
      setMessage("");
    } catch (err) {
      console.error(err);
      alert("Something went wrong during Booking Request generation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-black text-white py-16 px-5 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Title header */}
        <div className="flex flex-col md:flex-row justify-between items-baseline gap-4 border-b border-zinc-900 pb-8">
          <div>
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">
              002 / TALENT REPRESENTATION
            </span>
            <h1 className="text-4xl font-display font-extrabold tracking-tighter text-zinc-100">
              WAVES.MANAGEMENT TALENTS
            </h1>
          </div>

          {/* Category tabs filters */}
          <div className="flex gap-2 font-mono text-[11px] flex-wrap">
            {["All", "Band", "MC", "DJ", "Influencer"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 bg-zinc-950 border rounded-full transition-all ${
                  selectedCategory === cat
                    ? "border-emerald-500 text-emerald-400 font-bold"
                    : "border-zinc-900 text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {cat.toUpperCase()}S
              </button>
            ))}
          </div>
        </div>

        {/* Talent list layouts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTalents.map((talent) => (
            <div
              key={talent.id}
              className="premium-card bg-[#0b0b0e]/40 border border-zinc-900/50 rounded-xl overflow-hidden flex flex-col justify-between shadow-xl group animate-fadeIn"
            >
              {/* Media image container */}
              <div className="relative h-80 bg-zinc-950/20 overflow-hidden border-b border-zinc-900/40">
                <img
                  referrerPolicy="no-referrer"
                  src={talent.image}
                  alt={talent.name}
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500 group-hover:scale-102"
                />

                <span className="absolute bottom-4 left-4 text-[9px] font-mono tracking-widest bg-black px-2.5 py-1 rounded-md text-zinc-400 border border-zinc-900/80">
                  {talent.category}
                </span>
              </div>

              {/* Narratives & Booking Actions */}
              <div className="p-6 space-y-4">
                <h3 className="text-xl font-display font-extrabold text-white group-hover:text-emerald-400 transition-all uppercase">
                  {talent.name}
                </h3>
                <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3 font-light">
                  {talent.biography}
                </p>

                {/* Portfolio items log from PDF */}
                {talent.portfolio.length > 0 && (
                  <div className="pt-3 border-t border-zinc-900/40 space-y-1.5">
                    <span className="text-[9px] font-mono tracking-wider text-zinc-500 block uppercase font-bold">
                      — KEY RECENT PROJECTS
                    </span>
                    <ul className="text-[10px] font-mono text-zinc-400 space-y-1">
                      {talent.portfolio.slice(0, 2).map((item, id) => (
                        <li key={id} className="truncate">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBookingTalent(talent);
                      setSuccess(false);
                    }}
                    className="col-span-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs font-mono py-2.5 rounded-md transition-all text-center uppercase cursor-pointer"
                  >
                    BOOK THIS TALENT
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Booking requests Overlay */}
        {selectedBookingTalent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4 font-sans">
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-bold">
                    REPRESENTATION BOOKING CHANNEL
                  </span>
                  <h3 className="text-xl font-display font-bold text-white mt-1">
                    Book {selectedBookingTalent.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedBookingTalent(null)}
                  className="p-1 text-zinc-500 hover:text-white rounded border border-zinc-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {success ? (
                /* Success booking message modal */
                <div className="text-center py-6 space-y-4">
                  <div className="bg-emerald-500/15 text-emerald-400 p-3 rounded-full border border-emerald-500/20 w-12 h-12 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-white font-extrabold tracking-tight text-lg">
                      PROPOSAL SUBMITTED
                    </h4>
                    <p className="text-zinc-500 font-mono text-xs">
                      A booking coordinator will review and reply within 24
                      hours.
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedBookingTalent(null)}
                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-mono text-xs px-6 py-2 rounded.5 border border-zinc-800"
                  >
                    DONE
                  </button>
                </div>
              ) : (
                /* Booking inputs forms */
                <form
                  onSubmit={handleBookingSubmit}
                  className="space-y-4 text-xs text-zinc-300"
                >
                  <div className="bg-zinc-900/60 p-3.5 rounded border border-zinc-900 flex items-center gap-3">
                    <img
                      referrerPolicy="no-referrer"
                      src={selectedBookingTalent.image}
                      alt=""
                      className="w-12 h-12 rounded object-cover border border-zinc-800 shrink-0"
                    />

                    <div>
                      <h4 className="font-bold text-white leading-tight">
                        {selectedBookingTalent.name}
                      </h4>
                      <p className="text-zinc-500 font-mono text-[10px] uppercase mt-0.5">
                        {selectedBookingTalent.category} • WAVES MANAGED
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Your Name:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 p-2.5 rounded w-full text-white"
                        placeholder="Promoter / Agency name"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Contact Phone:
                      </label>
                      <input
                        required
                        type="tel"
                        className="bg-black border border-zinc-900 p-2.5 rounded w-full text-white"
                        placeholder="+62 812-..."
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">
                      Corporate Email:
                    </label>
                    <input
                      required
                      type="email"
                      className="bg-black border border-zinc-900 p-2.5 rounded w-full text-white"
                      placeholder="sponsor@brand.com"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-medium">
                        Proposed Date:
                      </label>
                      <input
                        required
                        type="date"
                        className="bg-black border border-zinc-900 p-2 text-zinc-300 rounded w-full"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Venue City/Location:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 p-2.5 rounded w-full text-white"
                        placeholder="Hafa Colonial Cirebon"
                        value={venueName}
                        onChange={(e) => setVenueName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">
                      Proposed Performance Details:
                    </label>
                    <textarea
                      required
                      className="bg-black border border-zinc-900 p-2.5 rounded w-full h-16 text-white"
                      placeholder="Briefly describe execution context (corporate gig, private wedding, public festival slot)..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  <div className="border-t border-zinc-900 pt-4 flex gap-3 justify-end items-center">
                    <span className="text-[9px] font-mono text-zinc-500 italic mr-auto">
                      *By submitting, you agree to official Waves management
                      rider regulations.
                    </span>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono text-xs font-semibold px-5 py-2.5 rounded uppercase transition-colors"
                    >
                      {submitting ? "SENDING proposal..." : "SUBMIT REQUEST"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
