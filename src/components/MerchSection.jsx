/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  ShoppingBag,
  Trash2,
  X,
  CheckCircle2,
  ShoppingCart,
} from "lucide-react";
import { db } from "../supabaseShim";
import { doc, setDoc } from "../supabaseShim";

export const MerchSection = ({
  products,
  onOrderAdded,
  updateProductStock,
}) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  // Checkout variables
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [cityInput, setCityInput] = useState("Cirebon");
  const [courier, setCourier] = useState("JNE");
  const [paymentDone, setPaymentDone] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Simulated RajaOngkir shipping estimate fees
  const getShippingFee = (courierName, city) => {
    const base = city.toLowerCase() === "cirebon" ? 9000 : 18000;
    if (courierName === "JNE") return base;
    if (courierName === "POS") return base - 2000;
    return base + 1000; // TIKI
  };

  const addToCart = (product) => {
    if (
      product.sizeVariants.length > 0 &&
      !selectedSize &&
      product.sizeVariants[0] !== "One Size" &&
      product.sizeVariants[0] !== "Standard"
    ) {
      alert("Please select a size variant first.");
      return;
    }
    if (product.colorVariants.length > 0 && !selectedColor) {
      alert("Please select a color variant first.");
      return;
    }

    const existingIndex = cart.findIndex(
      (item) =>
        item.product.id === product.id &&
        item.size === (selectedSize || product.sizeVariants[0]) &&
        item.color === (selectedColor || product.colorVariants[0]),
    );

    if (existingIndex !== -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          product,
          quantity: 1,
          size: selectedSize || product.sizeVariants[0],
          color: selectedColor || product.colorVariants[0],
        },
      ]);
    }

    setSelectedProduct(null);
    setSelectedSize("");
    setSelectedColor("");
    setCartOpen(true);
  };

  const removeFromCart = (index) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
  };

  const handleMerchCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setPlacingOrder(true);
    const invoiceId =
      "WVS-MCH-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const shippingCost = getShippingFee(courier, cityInput);
    const itemsTotal = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );

    const orderItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));

    const newOrder = {
      id: invoiceId,
      buyerName,
      buyerEmail,
      buyerPhone,
      address,
      province: "Jawa Barat",
      city: cityInput,
      postalCode: "45112",
      courier,
      service:
        courier === "JNE"
          ? "REG (Regular)"
          : courier === "POS"
            ? "Kilat Khusus"
            : "ONS (Overnight)",
      shippingCost,
      items: orderItems,
      totalAmount: itemsTotal + shippingCost,
      paymentStatus: "paid",
      trackingNo: "TRK-MCH-" + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toISOString(),
    };

    try {
      // 1. Fire Cloud write or gracefully fallback
      try {
        await setDoc(doc(db, "merch_orders", invoiceId), newOrder);
      } catch (dbErr) {
        console.warn("DB offline fallback order prepared: ", dbErr);
      }

      // 2. Decrement physical inventory
      cart.forEach((item) => {
        updateProductStock(item.product.id, item.quantity);
      });

      onOrderAdded(newOrder);
      setPaymentDone(newOrder);
      setCart([]);
    } catch (err) {
      console.error(err);
      alert("Failed checkout during booking simulations.");
    } finally {
      setPlacingOrder(false);
    }
  };

  const cartTotalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  return (
    <section className="bg-black text-white py-16 px-5 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Merchandise title header */}
        <div className="flex flex-col md:flex-row justify-between items-baseline gap-4 border-b border-zinc-900 pb-8">
          <div>
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">
              005 / EXCLUSIVE MERCHANDISE
            </span>
            <h1 className="text-4xl font-display font-extrabold tracking-tighter text-zinc-100">
              WAVES APPAREL & PRESS INDIE
            </h1>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-xs font-mono font-bold tracking-wider uppercase border border-zinc-800 px-4 py-2 rounded flex items-center gap-2 text-emerald-400"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              MY CART ({cart.reduce((sum, i) => sum + i.quantity, 0)})
            </span>
          </button>
        </div>

        {/* Product mapping catalog grids */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="premium-card bg-[#0b0b0e]/40 border border-zinc-900/50 rounded-xl overflow-hidden flex flex-col justify-between shadow-xl group"
            >
              {/* Image Frame */}
              <div
                className="relative h-72 w-full p-4 bg-zinc-950/40 overflow-hidden flex items-center justify-center cursor-pointer border-b border-zinc-900/40"
                onClick={() => {
                  setSelectedProduct(prod);
                  setSelectedSize("");
                  setSelectedColor("");
                }}
              >
                <img
                  referrerPolicy="no-referrer"
                  src={prod.images[0]}
                  alt={prod.name}
                  className="max-h-[85%] max-w-[85%] duration-500 group-hover:scale-105 object-contain"
                />

                <span className="absolute bottom-3 left-3 text-[9px] font-mono tracking-widest bg-black px-2.5 py-1 rounded-md text-zinc-450 border border-zinc-900/80">
                  {prod.category}
                </span>

                {prod.stock <= 5 && (
                  <span className="absolute top-3 right-3 text-[9px] font-mono tracking-widest bg-[#ff4d00]/95 text-white px-2.5 py-1 rounded-md font-bold uppercase badge-glow-orange">
                    LOW STOCK ({prod.stock})
                  </span>
                )}
              </div>

              {/* Product Info */}
              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <h3
                    onClick={() => {
                      setSelectedProduct(prod);
                      setSelectedSize("");
                      setSelectedColor("");
                    }}
                    className="text-lg font-display font-extrabold text-white hover:text-emerald-400 transition-colors cursor-pointer uppercase"
                  >
                    {prod.name}
                  </h3>
                  <p className="text-emerald-400 font-mono text-sm font-semibold">
                    Rp {prod.price.toLocaleString("id-ID")}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-zinc-900/50 font-mono text-[10px] text-zinc-500">
                  <span>SKU: {prod.sku}</span>
                  <span>Sold count: {prod.soldCount}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedProduct(prod);
                    setSelectedSize("");
                    setSelectedColor("");
                  }}
                  className="w-full bg-zinc-950 hover:bg-zinc-900 text-[10px] font-mono tracking-widest uppercase py-3 rounded-md text-zinc-350 font-bold border border-zinc-900 hover:border-zinc-800 transition-all cursor-pointer"
                >
                  ADD TO CARTS
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Catalog Item Zoom Option Modal */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4 font-sans">
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl max-w-xl w-full p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-[#ff4d00]/95 uppercase font-bold">
                    SELECT OPTIONS / SPECIFICATION
                  </span>
                  <h3 className="text-xl font-display font-bold text-white mt-1">
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="p-1 text-zinc-500 hover:text-white rounded border border-zinc-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-zinc-900 p-4 rounded flex items-center justify-center h-48 border border-zinc-800">
                  <img
                    referrerPolicy="no-referrer"
                    src={selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <div className="space-y-4">
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  {/* Select Size Option Container for clothing */}
                  {selectedProduct.sizeVariants.length > 0 &&
                    selectedProduct.sizeVariants[0] !== "One Size" &&
                    selectedProduct.sizeVariants[0] !== "Standard" && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold block">
                          — SELECT SIZE
                        </label>
                        <div className="flex gap-2">
                          {selectedProduct.sizeVariants.map((sz) => (
                            <button
                              key={sz}
                              onClick={() => setSelectedSize(sz)}
                              className={`border px-2.5 py-1 text-xs font-mono rounded ${
                                selectedSize === sz
                                  ? "bg-emerald-500 text-black border-emerald-500 font-bold"
                                  : "border-zinc-800 hover:border-zinc-700 text-zinc-300"
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Select Color Option Container */}
                  {selectedProduct.colorVariants.length > 0 &&
                    selectedProduct.colorVariants[0] !==
                      "Standard Paper Edition" &&
                    selectedProduct.colorVariants[0] !==
                      "Art Paper Collector Edition" && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold block">
                          — SELECT COLOR STYLE
                        </label>
                        <div className="flex gap-2 flex-wrap">
                          {selectedProduct.colorVariants.map((clr) => (
                            <button
                              key={clr}
                              onClick={() => setSelectedColor(clr)}
                              className={`border px-2.5 py-1 text-[11px] font-mono rounded ${
                                selectedColor === clr
                                  ? "bg-emerald-500 text-black border-emerald-500 font-bold"
                                  : "border-zinc-800 hover:border-zinc-700 text-zinc-300"
                              }`}
                            >
                              {clr}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase block">
                      STOCK:
                    </span>
                    <span className="text-sm font-semibold">
                      {selectedProduct.stock} items remaining
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-4 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="bg-zinc-900 hover:bg-zinc-800 text-xs font-mono px-4 py-2.5 rounded border border-zinc-88s transition-all text-zinc-400"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(selectedProduct)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold px-5 py-2.5 rounded transition-all flex items-center gap-1 uppercase"
                >
                  <span>ADD TO CART</span>
                  <ShoppingBag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Cart Drawer Slider Overlay */}
        {cartOpen && (
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#09090b] border-l border-zinc-900 text-white shadow-2xl h-full flex flex-col justify-between font-sans">
            {/* Header */}
            <div className="p-5 border-b border-zinc-950 flex items-center justify-between bg-zinc-900/40">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-emerald-400" />
                <h3 className="font-display font-extrabold tracking-tight">
                  SHOPPING BAG
                </h3>
              </div>
              <button
                onClick={() => {
                  setCartOpen(false);
                  setPaymentDone(null);
                }}
                className="p-1 hover:bg-zinc-800 rounded border border-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {paymentDone ? (
              /* Checkout Success Slip */
              <div className="flex-1 p-6 space-y-6 flex flex-col justify-center text-center">
                <div className="flex flex-col items-center">
                  <div className="bg-emerald-500/15 p-3 rounded-full border border-emerald-500/20 text-emerald-400 mb-4 animate-bounce">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-display font-extrabold text-white uppercase tracking-tight">
                    TRANSACTION INVOICED
                  </h4>
                  <p className="text-zinc-500 font-mono text-xs mt-1">
                    Invoice ID: {paymentDone.id}
                  </p>
                </div>

                <div className="bg-black border border-zinc-900 rounded-lg p-4 space-y-3 font-mono text-xs text-left text-zinc-300">
                  <div className="flex justify-between">
                    <span>Invoiced To:</span>
                    <strong className="text-white">
                      {paymentDone.buyerName}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Fulfillment Address:</span>
                    <strong className="text-white truncate max-w-xs">
                      {paymentDone.address} ({paymentDone.city})
                    </strong>
                  </div>
                  <div className="flex justify-between border-t border-zinc-900 pt-2 text-[#ff4d00]/90">
                    <span>Postage Delivery code:</span>
                    <strong>{paymentDone.trackingNo}</strong>
                  </div>
                </div>

                <p className="text-zinc-500 text-xs">
                  We are processing packaging of your Waves collectibles.
                  Estimated arrival in 2-3 standard working days.
                </p>

                <button
                  onClick={() => setPaymentDone(null)}
                  className="w-full bg-[#ff4d00] text-white font-mono text-xs font-semibold py-2.5 rounded transition-colors uppercase"
                >
                  KEEP SHOPPING
                </button>
              </div>
            ) : (
              /* Standard Cart list */
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-600 font-mono text-xs">
                    <ShoppingBag className="w-12 h-12 text-zinc-800 mb-2" />
                    <span>Your bag is empty.</span>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {cart.map((item, idx) => (
                        <div
                          key={`${item.product.id}-${idx}`}
                          className="flex items-center gap-3 bg-zinc-950 p-3 rounded border border-zinc-900"
                        >
                          <div className="w-16 h-16 bg-zinc-900 p-2 rounded flex items-center justify-center shrink-0">
                            <img
                              referrerPolicy="no-referrer"
                              src={item.product.images[0]}
                              alt={item.product.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-white truncate">
                              {item.product.name}
                            </h4>
                            <p className="text-[#ff4d00] text-xs font-mono mt-1">
                              Rp {item.product.price.toLocaleString("id-ID")}
                            </p>
                            <div className="flex gap-2 text-[10px] font-mono text-zinc-500 mt-1">
                              <span>Size: {item.size || "N/A"}</span>
                              <span>Color: {item.color || "N/A"}</span>
                              <span>QTY: {item.quantity}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(idx)}
                            className="p-1 hover:bg-zinc-900 rounded text-zinc-500 hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Integrated Courier Booking with simulated RajaOngkir rates */}
                    <form
                      onSubmit={handleMerchCheckout}
                      className="border-t border-zinc-900 pt-5 space-y-4"
                    >
                      <h4 className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold">
                        — SHIPMENT RESERVATION (RAJAONGKIR MOCK)
                      </h4>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">
                            Receipient Name:
                          </label>
                          <input
                            required
                            type="text"
                            className="bg-zinc-950 border border-zinc-900 p-2 text-xs rounded w-full"
                            placeholder="John Doe"
                            value={buyerName}
                            onChange={(e) => setBuyerName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">
                            Phone:
                          </label>
                          <input
                            required
                            type="tel"
                            className="bg-zinc-950 border border-zinc-900 p-2 text-xs rounded w-full"
                            placeholder="+62 81..."
                            value={buyerPhone}
                            onChange={(e) => setBuyerPhone(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase font-medium">
                          SHIPPING EMAIL:
                        </label>
                        <input
                          required
                          type="email"
                          className="bg-zinc-950 border border-zinc-900 p-2 text-xs rounded w-full"
                          placeholder="johndoe@gmail.com"
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">
                            Delivery City:
                          </label>
                          <input
                            required
                            type="text"
                            className="bg-zinc-950 border border-zinc-900 p-2 text-xs rounded w-full"
                            placeholder="Cirebon"
                            value={cityInput}
                            onChange={(e) => setCityInput(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">
                            Logistics Courier:
                          </label>
                          <select
                            className="bg-zinc-950 border border-zinc-900 p-2 text-xs rounded w-full text-zinc-300"
                            value={courier}
                            onChange={(e) => setCourier(e.target.value)}
                          >
                            <option value="JNE">JNE Express</option>
                            <option value="POS">POS Indonesia</option>
                            <option value="TIKI">TIKI Courier</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Detailed Address:
                        </label>
                        <textarea
                          required
                          className="bg-zinc-950 border border-zinc-900 p-2 text-xs rounded w-full h-12"
                          placeholder="Jl. Kartini No 10, Kecamatan Kejaksan"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                        />
                      </div>

                      <div className="bg-black p-3 rounded space-y-1.5 border border-zinc-900 font-mono text-xs">
                        <div className="flex justify-between text-zinc-500">
                          <span>Items Total:</span>
                          <span className="text-white">
                            Rp {cartTotalAmount.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <div className="flex justify-between text-zinc-500">
                          <span>logistics cost:</span>
                          <span className="text-white">
                            Rp{" "}
                            {getShippingFee(courier, cityInput).toLocaleString(
                              "id-ID",
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between text-emerald-400 font-bold border-t border-zinc-900 pt-2">
                          <span>TOTAL INVOICED:</span>
                          <span>
                            Rp{" "}
                            {(
                              cartTotalAmount +
                              getShippingFee(courier, cityInput)
                            ).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={placingOrder}
                        className="w-full bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono text-xs font-semibold py-3 rounded uppercase transition-all"
                      >
                        {placingOrder
                          ? "MOCKING CASH PAYMENT..."
                          : "PLACE ORDER (MOCK PAYMENT)"}
                      </button>
                    </form>
                  </>
                )}
              </div>
            )}

            {/* Sticky Foot note */}
            <div className="p-4 bg-zinc-950/80 border-t border-zinc-950 text-center text-[10px] text-zinc-600 font-mono uppercase">
              WΛV'es secure merchandising transaction engine.
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
