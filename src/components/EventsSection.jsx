/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Ticket,
  X,
  Copy,
  Check,
  Download,
} from "lucide-react";
import { db } from "../supabaseShim";
import { doc, setDoc, updateDoc } from "../supabaseShim";

export const EventsSection = ({ events, onOrderAdded, updateEventState }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [ticketQty, setTicketQty] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const startCheckout = (evt, cat) => {
    setSelectedEvent(evt);
    setSelectedCategory(cat);
    setTicketQty(1);
    setBuyerName("");
    setBuyerEmail("");
    setBuyerPhone("");
    setSuccessReceipt(null);
  };

  const handleTicketCheckout = async (e) => {
    e.preventDefault();
    if (!selectedEvent || !selectedCategory) return;
    if (
      ticketQty > selectedCategory.remaining &&
      selectedCategory.remaining !== -1
    ) {
      alert("Error: Quantity exceeds remaining tickets!");
      return;
    }

    setCheckingOut(true);

    try {
      const orderId =
        "WVS-" + Math.random().toString(36).substring(2, 8).toUpperCase();
      const qrToken = `TKT-${selectedEvent.id}-${orderId}`;

      const newOrder = {
        id: orderId,
        buyerName,
        buyerEmail,
        buyerPhone,
        eventId: selectedEvent.id,
        eventName: selectedEvent.name,
        eventDate: selectedEvent.date,
        eventVenue: selectedEvent.venue,
        categoryId: selectedCategory.id,
        categoryName: selectedCategory.name,
        quantity: ticketQty,
        unitPrice: selectedCategory.price,
        totalAmount: selectedCategory.price * ticketQty,
        paymentStatus: "paid",
        paymentMethod: "Midtrans Snap Quickpay",
        qrCodeToken: qrToken,
        scannedCount: 0,
        createdAt: new Date().toISOString(),
      };

      // 1. Try committing secure write in Supabase for the ticket orders
      try {
        await setDoc(doc(db, "ticket_orders", orderId), newOrder);
        // 2. Decrement remaining and increase sold counts in remote database
        const updatedCategories = selectedEvent.ticketCategories.map((cat) => {
          if (cat.id === selectedCategory.id) {
            return {
              ...cat,
              sold: cat.sold + ticketQty,
              remaining: cat.remaining - ticketQty,
            };
          }
          return cat;
        });

        await updateDoc(doc(db, "events", selectedEvent.id), {
          ticketCategories: updatedCategories,
        });
      } catch (dbErr) {
        console.warn(
          "Database fallback write activated due to client state: ",
          dbErr,
        );
      }

      // 3. Keep state synced in React memory Fallbacks
      updateEventState(selectedEvent.id, selectedCategory.id, ticketQty);
      onOrderAdded(newOrder);
      setSuccessReceipt(newOrder);
    } catch (err) {
      console.error("Booking Error: ", err);
      alert("Something went wrong during simulated booking.");
    } finally {
      setCheckingOut(false);
    }
  };

  const copyChecksum = (token) => {
    navigator.clipboard.writeText(token);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <section className="bg-[#09090b] text-white py-16 px-5 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Editorial Heading */}
        <div className="flex flex-col md:flex-row justify-between items-baseline gap-4 border-b border-zinc-900 pb-8">
          <div>
            <span className="font-mono text-xs text-emerald-400 tracking-widest uppercase">
              004 / PORTFOLIO & TICKETS
            </span>
            <h1 className="text-4xl font-display font-extrabold tracking-tighter text-zinc-100">
              EXPLORE WORK & EVENTS
            </h1>
          </div>
          <p className="text-zinc-500 font-mono text-xs uppercase">
            Curated Independent Shows
          </p>
        </div>

        {/* Dynamic Card Grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="premium-card bg-[#0b0b0e]/40 border border-zinc-900/50 rounded-xl overflow-hidden flex flex-col justify-between shadow-xl group"
            >
              {/* Event Cover Image */}
              <div className="relative h-60 w-full overflow-hidden">
                <img
                  referrerPolicy="no-referrer"
                  src={evt.image}
                  alt={evt.name}
                  className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                />

                <span
                  className={`absolute top-4 left-4 text-[9px] font-mono tracking-widest px-2.5 py-1 rounded-full uppercase font-bold ${
                    evt.status === "upcoming"
                      ? "bg-[#ff4d00] text-white badge-glow-orange"
                      : "bg-zinc-900 text-zinc-500 border border-zinc-800"
                  }`}
                >
                  {evt.status}
                </span>

                <span className="absolute bottom-4 right-4 text-[10px] font-mono bg-black/85 text-emerald-400 px-3 py-1 rounded-md border border-emerald-500/10 badge-glow-emerald">
                  {evt.type}
                </span>
              </div>

              {/* Event Text Metadata */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <h2 className="text-xl font-display font-extrabold group-hover:text-emerald-400 transition-colors uppercase">
                    {evt.name}
                  </h2>
                  <p className="text-zinc-400 text-xs line-clamp-3 leading-relaxed font-light">
                    {evt.description}
                  </p>
                </div>

                <div className="space-y-2 border-t border-zinc-900/50 pt-4 font-mono text-[11px] text-zinc-400">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                    <span className="truncate">{evt.venue}</span>
                  </div>
                </div>

                {/* Sub-line: Gigs Lineup Tags */}
                {evt.lineup.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap pt-1">
                    {evt.lineup.map((ln) => (
                      <span
                        key={ln.name}
                        className="text-[9px] uppercase font-mono bg-zinc-950 border border-zinc-900/70 px-2.5 py-1 rounded text-zinc-400"
                      >
                        {ln.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Gigs Ticket Category Purchase Blocks */}
                {evt.status === "upcoming" ? (
                  <div className="space-y-2.5 pt-4">
                    <span className="text-[9px] font-mono tracking-widest text-[#ff4d00] block uppercase font-bold">
                      — AVAILABLE RECIPIENT CHECKSUMS
                    </span>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {evt.ticketCategories.map((cat) => (
                        <div
                          key={cat.id}
                          className="flex items-center justify-between text-xs bg-zinc-950/80 border border-zinc-900/60 rounded-lg p-2.5 hover:border-zinc-800/80 transition-all font-sans"
                        >
                          <div>
                            <p className="font-semibold text-zinc-100">
                              {cat.name}
                            </p>
                            <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                              {cat.remaining > 0
                                ? `${cat.remaining} slots left`
                                : "SOLD OUT"}
                            </p>
                          </div>

                          {cat.remaining > 0 ? (
                            <button
                              onClick={() => startCheckout(evt, cat)}
                              className="bg-emerald-500 text-black text-[10px] font-mono px-3 py-1.5 rounded-md hover:bg-emerald-400 transition-all uppercase flex items-center gap-1 font-bold cursor-pointer"
                            >
                              <span>
                                Rp {cat.price.toLocaleString("id-ID")}
                              </span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-zinc-650 text-[10px] font-mono border border-zinc-900 px-2 py-1 rounded-md">
                              OUT
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="pt-6">
                    <span className="text-xs font-mono text-zinc-600 uppercase italic">
                      // Event has concluded.
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic checkout & receipt MODAL */}
        {selectedEvent && selectedCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 font-sans overflow-y-auto">
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase">
                    WAVES GATEWAY CHECKOUT
                  </span>
                  <h2 className="text-xl font-display font-bold text-white mt-1">
                    {successReceipt
                      ? "BOOKING COMPLETE"
                      : "SELECT TICKETS QUANTITY"}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setSelectedEvent(null);
                    setSelectedCategory(null);
                    setSuccessReceipt(null);
                  }}
                  className="p-1 text-zinc-500 hover:text-white rounded border border-zinc-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!successReceipt ? (
                /* Payment form: simulated Midtrans SNAP flow */
                <form onSubmit={handleTicketCheckout} className="space-y-5">
                  <div className="bg-black border border-zinc-900 p-4 rounded text-xs gap-4 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-white mb-1">
                        {selectedEvent.name}
                      </h4>
                      <p className="text-zinc-400 font-mono text-[11px] flex gap-3">
                        <span>{selectedEvent.date}</span> |{" "}
                        <span>{selectedCategory.name}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-emerald-400">
                        Rp {selectedCategory.price.toLocaleString("id-ID")}
                      </span>
                      <span className="text-[10px] text-zinc-500 block font-mono">
                        per admission ticket
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Qty Selector */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-zinc-400 uppercase">
                        Admissions count:
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          className="bg-zinc-900 px-3 py-1 rounded font-bold text-sm border border-zinc-800 disabled:opacity-40"
                          disabled={ticketQty <= 1}
                          onClick={() => setTicketQty(ticketQty - 1)}
                        >
                          -
                        </button>
                        <span className="font-mono text-sm font-bold text-white">
                          {ticketQty}
                        </span>
                        <button
                          type="button"
                          className="bg-zinc-900 px-3 py-1 rounded font-bold text-sm border border-zinc-800 disabled:opacity-40"
                          disabled={
                            ticketQty >=
                            (selectedCategory.remaining === 0
                              ? 1
                              : selectedCategory.remaining)
                          }
                          onClick={() => setTicketQty(ticketQty + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Guest Fields - Midtrans mandatory parameters */}
                    <div className="space-y-3 pt-2">
                      <h4 className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-bold">
                        — GUEST / BUYER INVOICE INFO
                      </h4>

                      <div className="space-y-2">
                        <label className="text-[11px] font-mono text-zinc-400 block uppercase">
                          Name:
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            required
                            type="text"
                            className="bg-black border border-zinc-900 rounded px-3 py-2.5 pl-10 w-full text-xs text-white focus:outline-none focus:border-emerald-500"
                            placeholder="John Doe"
                            value={buyerName}
                            onChange={(e) => setBuyerName(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[11px] font-mono text-zinc-400 block uppercase">
                          Email:
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            required
                            type="email"
                            className="bg-black border border-zinc-900 rounded px-3 py-2.5 pl-10 w-full text-xs text-white focus:outline-none focus:border-emerald-500"
                            placeholder="johndoe@gmail.com"
                            value={buyerEmail}
                            onChange={(e) => setBuyerEmail(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[11px] font-mono text-zinc-400 block uppercase">
                          Phone Number:
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                          <input
                            required
                            type="tel"
                            className="bg-black border border-zinc-900 rounded px-3 py-2.5 pl-10 w-full text-xs text-white focus:outline-none focus:border-emerald-500"
                            placeholder="+62 812-3456-7890"
                            value={buyerPhone}
                            onChange={(e) => setBuyerPhone(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-zinc-900 pt-5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                        TOTAL AMOUNT INVOICED:
                      </span>
                      <span className="text-xl font-bold text-white">
                        Rp{" "}
                        {(selectedCategory.price * ticketQty).toLocaleString(
                          "id-ID",
                        )}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={checkingOut}
                      className="bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono text-xs font-semibold px-6 py-3 rounded transition-all disabled:opacity-50 uppercase flex items-center gap-1"
                    >
                      <span>
                        {checkingOut
                          ? "MOCKING MIDTRANS..."
                          : "PAY VIA MOCK-MIDTRANS"}
                      </span>
                      <Ticket className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              ) : (
                /* Ticket success voucher matching guidelines */
                <div className="space-y-6">
                  <div className="p-4 bg-zinc-900 flex items-center gap-3 rounded border border-emerald-500/20">
                    <ShieldCheck className="w-8 h-8 text-emerald-400" />
                    <div>
                      <p className="text-xs text-emerald-400 font-mono font-bold tracking-widest">
                        PAYMENT ACQUIRED
                      </p>
                      <h4 className="text-white text-sm font-semibold">
                        Your ticket voucher is prepared successfully!
                      </h4>
                    </div>
                  </div>

                  {/* VOUCHER DRAW-CARD DESIGN */}
                  <div className="bg-black border border-dashed border-zinc-800 rounded-lg p-5 flex flex-col md:flex-row gap-6 items-center">
                    {/* Left: Metadata */}
                    <div className="flex-1 space-y-4 w-full">
                      <div className="flex justify-between items-baseline border-b border-zinc-900 pb-2">
                        <span className="font-mono text-emerald-500 text-[10px] font-semibold tracking-wider">
                          # INVOICE: {successReceipt.id}
                        </span>
                        <span className="font-mono text-zinc-500 text-[10px]">
                          Cirebon, West-Java
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-display font-black text-white text-base leading-tight">
                          {successReceipt.eventName}
                        </h3>
                        <p className="text-[#ff4d00] text-xs font-semibold uppercase tracking-widest font-mono">
                          {successReceipt.categoryName} • ADMIT{" "}
                          {successReceipt.quantity} PERSONS
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-400">
                        <div>
                          <p className="text-zinc-500">GUEST:</p>
                          <p className="text-white uppercase font-bold truncate">
                            {successReceipt.buyerName}
                          </p>
                        </div>
                        <div>
                          <p className="text-zinc-500">
                            SECURE CHECKSUM TOKEN:
                          </p>
                          <p className="text-white select-all">
                            {successReceipt.qrCodeToken}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right: Real-time scan-ready QR code via QRServer API */}
                    <div className="flex flex-col items-center justify-center p-3 bg-white rounded border border-zinc-900/40 shrink-0">
                      <img
                        referrerPolicy="no-referrer"
                        src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(successReceipt.qrCodeToken)}&size=140x140&color=000&bgcolor=fff`}
                        alt="Secure Check-in QR Code"
                        className="w-32 h-32"
                      />

                      <span className="text-[9px] font-mono font-semibold text-black mt-2 tracking-widest">
                        WΛV'es VALID PASS
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#ff4d00]/5 border border-[#ff4d00]/20 rounded p-3 text-center">
                    <p className="text-[11px] text-zinc-300 font-mono">
                      💡 Copied token checksum to test in the{" "}
                      <strong className="text-emerald-400">"SCANNER"</strong>{" "}
                      tab for live validation simulation!
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      onClick={() => copyChecksum(successReceipt.qrCodeToken)}
                      className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-mono text-xs px-4 py-2.5 rounded border border-zinc-800 transition-all flex items-center justify-center gap-1"
                    >
                      {copiedToken ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedToken
                          ? "CHECKSUM COPIED!"
                          : "COPY SECURE CHECKSUM"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        alert(
                          "Simulating PDF download of Ticket for " +
                            successReceipt.buyerName,
                        );
                      }}
                      className="flex-1 bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono text-xs px-4 py-2.5 rounded transition-all flex items-center justify-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>DOWNLOAD PRINT PDF</span>
                    </button>
                  </div>

                  <div className="pt-2 text-center text-[10px] text-zinc-500 font-mono">
                    Invoice receipt sent automatically to{" "}
                    {successReceipt.buyerEmail}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
