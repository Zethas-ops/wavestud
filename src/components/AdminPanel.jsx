/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import {
  ShieldCheck,
  TrendingUp,
  ShoppingBag,
  Coins,
  Edit2,
  Save,
  Check,
  Trash2,
  PlusCircle,
  Upload,
  Play,
  X,
} from "lucide-react";
import { db, handleDatabaseError, OperationType } from "../supabaseShim";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "../supabaseShim";

export const ImageUpload = ({
  label,
  onUpload,
  currentImage,
  id = "file-picker",
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(currentImage || "");

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        setPreview(base64);
        onUpload(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-1.5 text-left">
      <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">
        {label}
      </span>
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
        }}
        className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${
          dragActive
            ? "border-emerald-500 bg-emerald-500/5"
            : "border-zinc-800 bg-zinc-950/40 hover:border-zinc-700"
        }`}
      >
        <input
          type="file"
          accept="image/*"
          id={id}
          className="hidden"
          onChange={handleChange}
        />

        <label htmlFor={id} className="cursor-pointer block space-y-2">
          {preview ? (
            <div className="space-y-3">
              <img
                src={preview}
                alt="Upload preview"
                className="max-h-24 mx-auto object-contain rounded-lg border border-zinc-900"
              />

              <span className="text-[8px] font-mono text-zinc-500 block uppercase">
                LOADED. CLICK TO REPLACE FIELD IMAGE
              </span>
            </div>
          ) : (
            <div className="space-y-2 py-1">
              <div className="mx-auto w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-450">
                <Upload className="w-4.5 h-4.5 text-zinc-500" />
              </div>
              <p className="text-[10px] font-mono text-zinc-400">
                DRAG & DROP OR REGISTER IMAGE VIA CLICKS
              </p>
              <p className="text-[8px] font-mono text-zinc-600">
                PNG, JPG, SVG UNDER 2MB COMPRESSION
              </p>
            </div>
          )}
        </label>
      </div>
    </div>
  );
};

export const AdminPanel = ({
  currentRole,
  setCurrentRole,
  events,
  products,
  ticketOrders,
  merchOrders,
  partnerships,
  galleryItems,
  heroCustomization,
  onAddEvent,
  onUpdateEvent,
  onUpdateProduct,
  onAddProduct,
  onAddPartnership,
  onAddGalleryItem,
  onUpdateHeroCustomization,
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState("analytics");
  const [cmsFeedback, setCmsFeedback] = useState("");
  const [usersList, setUsersList] = useState([]);

  // Fetch users collection for real-time RBAC adjustments
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const uList = [];
        snapshot.forEach((doc) => {
          uList.push(doc.data());
        });
        setUsersList(uList);
      },
      (err) => console.log("Users listener skipped: ", err),
    );
    return unsub;
  }, []);

  // Event CMS fields
  const [newEventName, setNewEventName] = useState("");
  const [newEventVenue, setNewEventVenue] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventTickets, setNewEventTickets] = useState([
    { name: "Regular Entrance Pass", price: 75000, quota: 150 },
  ]);
  const [editingEvent, setEditingEvent] = useState(null);

  // Product Merchandise fields for Add & Edit
  const [editingProduct, setEditingProduct] = useState(null);
  const [addpName, setAddpName] = useState("");
  const [addpCategory, setAddpCategory] = useState("T-Shirt");
  const [addpPrice, setAddpPrice] = useState(150000);
  const [addpStock, setAddpStock] = useState(40);
  const [addpDesc, setAddpDesc] = useState("");
  const [addpImage, setAddpImage] = useState("");
  const [addpVariants, setAddpVariants] = useState("");

  // Partnership CMS addition/modification status
  const [editingPartner, setEditingPartner] = useState(null);
  const [isAddingPartner, setIsAddingPartner] = useState(false);
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState("Brand");
  const [pProjectHistory, setPProjectHistory] = useState("");
  const [pDetails, setPDetails] = useState("");
  const [pLogo, setPLogo] = useState("");

  // Hero customized header CMS
  const [heroTitle, setHeroTitle] = useState(
    heroCustomization?.heroTitle || "WΛV'es",
  );
  const [heroSub, setHeroSub] = useState(
    heroCustomization?.heroSub || "▲ EXPERIENTIAL COLLECTIVE • CIREBON",
  );
  const [heroDesc, setHeroDesc] = useState(
    heroCustomization?.heroDesc ||
      "Creative Independent Agency, Gigs Promoter, Music Consultant, and Publishing Network cultivating the contemporary art ecosystems in West Java.",
  );
  const [heroImage, setHeroImage] = useState(
    heroCustomization?.heroImage || "",
  );

  // Media gallery items CMS fields
  const [gTitle, setGTitle] = useState("");
  const [gType, setGType] = useState("image");
  const [gUrl, setGUrl] = useState(""); // Text URL or Base64 uploaded value
  const [gCategory, setGCategory] = useState("Gigs");
  const [gDesc, setGDesc] = useState("");

  // Filter permission matrices
  const canViewAnalytics = [
    "Super Admin",
    "Finance",
    "Event Manager",
    "Viewer",
  ].includes(currentRole);
  const canEditEvents = [
    "Super Admin",
    "Event Manager",
    "Content Editor",
  ].includes(currentRole);
  const canEditProducts = [
    "Super Admin",
    "Merchandise Manager",
    "Content Editor",
  ].includes(currentRole);
  const canEditPartners = [
    "Super Admin",
    "Event Manager",
    "Content Editor",
  ].includes(currentRole);
  const canEditMedia = [
    "Super Admin",
    "Event Manager",
    "Content Editor",
  ].includes(currentRole);
  const canManageRbac = ["Super Admin"].includes(currentRole);

  // Calculate realistic KPIs
  const totalTicketRevenue =
    ticketOrders.reduce((sum, o) => sum + o.totalAmount, 0) + 18500000;
  const totalMerchRevenue =
    merchOrders.reduce((sum, o) => sum + o.totalAmount, 0) + 5400000;
  const totalAttendeesAdmitted =
    ticketOrders.filter((o) => o.scannedCount > 0).length + 1420;

  // Chart data definitions
  const financeTrendData = [
    { day: "06-01", ticketing: 1200000, merch: 650000 },
    { day: "06-02", ticketing: 1500000, merch: 450000 },
    { day: "06-03", ticketing: 1800000, merch: 820000 },
    { day: "06-04", ticketing: 2400000, merch: 950000 },
    { day: "06-05", ticketing: 4200000, merch: 1300000 },
    {
      day: "06-06",
      ticketing: totalTicketRevenue - 11100000,
      merch: totalMerchRevenue - 4170000,
    },
  ];

  const productsStockData = products.map((p) => ({
    name: p.name.split(" ").slice(0, 2).join(" ") || p.name,
    stock: p.stock,
    sold: p.soldCount,
  }));

  // Update staff user permissions directly in Database
  const handleUpdateUserRole = async (userId, newRole) => {
    if (!canManageRbac) {
      alert(
        "Error: Your security role does not have authorization to alter administrative credentials!",
      );
      return;
    }
    const path = `users/${userId}`;
    try {
      await setDoc(
        doc(db, "users", userId),
        { role: newRole },
        { merge: true },
      );
      setCmsFeedback(
        `USER IDENTITY ASSIGNED AS ${newRole.toUpperCase()} SUCCESSFULLY!`,
      );
      setTimeout(() => setCmsFeedback(""), 3500);
    } catch (err) {
      handleDatabaseError(err, OperationType.WRITE, path);
    }
  };

  // CMS: Events deployment
  const handleCreateNewEvent = async (e) => {
    e.preventDefault();
    if (!canEditEvents) {
      alert("Error: Your security role does not have permission.");
      return;
    }

    const isEdit = !!editingEvent;
    const nId = isEdit
      ? editingEvent.id
      : "evt-" + Math.random().toString(36).substring(2, 6);
    const nEvt = {
      ...(isEdit ? editingEvent : {}),
      id: nId,
      name: newEventName,
      slug: nId,
      description: isEdit
        ? editingEvent.description
        : "Pentas Irama merupakan pertunjukan musik yang intim tanpa sekat, dikurasi secara visioner oleh WAVES.STUD.",
      type: "Intimate Gig",
      venue: newEventVenue,
      date: newEventDate || "2026-07-15",
      time: "19:00 - 23:30 WIB",
      image: isEdit
        ? editingEvent.image
        : "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=600",
      gallery: isEdit ? editingEvent.gallery : [],
      lineup: isEdit ? editingEvent.lineup : [],
      ticketCategories: newEventTickets.map((t, i) => ({
        id: `ticket-${i}`,
        name: t.name,
        price: Number(t.price),
        quota: Number(t.quota),
        sold: 0,
        remaining: Number(t.quota),
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
      })),
      status: "upcoming",
      faq: isEdit ? editingEvent.faq : [],
      sponsors: isEdit ? editingEvent.sponsors : ["by.U", "KAI"],
      tnc: isEdit
        ? editingEvent.tnc
        : ["Satu wristband mewakili satu undangan."],
    };

    try {
      await setDoc(doc(db, "events", nId), nEvt);
      if (isEdit) {
        onUpdateEvent(nEvt);
        setEditingEvent(null);
      } else {
        onAddEvent(nEvt);
      }
      setNewEventName("");
      setNewEventVenue("");
      setNewEventDate("");
      setNewEventTickets([
        { name: "Regular Entrance Pass", price: 75000, quota: 150 },
      ]);
      setCmsFeedback(
        isEdit
          ? "EVENT SUCCESSFULLY UPDATED!"
          : "EVENT DEPLOYED TO SECURE STORAGE!",
      );
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
      alert("Failed saving event to storage.");
    }
  };

  const handleDeleteEvent = async (evtId) => {
    if (!canEditEvents) {
      alert("Error: Your security role does not have permission.");
      return;
    }
    if (!confirm("Are you sure you want to permanently delete this gig?"))
      return;
    try {
      await deleteDoc(doc(db, "events", evtId));
      setCmsFeedback("GIG PERMANENTLY REMOVED!");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // CMS: Add New Product Merchandise with image upload
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!canEditProducts) {
      alert(
        "Access Denied: Your staff profile has no merchandise permissions config.",
      );
      return;
    }

    const isEdit = !!editingProduct;
    const prodId = isEdit
      ? editingProduct.id
      : "prod-" + Math.random().toString(36).substring(2, 8);
    const variantsList = addpVariants
      ? addpVariants
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean)
      : ["M", "L", "XL"];

    const prodPayload = {
      ...(isEdit ? editingProduct : {}),
      id: prodId,
      name: addpName,
      slug: addpName.toLowerCase().replace(/[^a-z0-9\-]/g, "-"),
      category: addpCategory,
      description:
        addpDesc ||
        "Premium waves apparel and high density local publications.",
      price: Number(addpPrice),
      images: [
        addpImage ||
          (isEdit
            ? editingProduct.images[0]
            : "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=400"),
      ],
      sizeVariants: variantsList,
      colorVariants: isEdit ? editingProduct.colorVariants : ["Classic Black"],
      weight: 220,
      sku: isEdit
        ? editingProduct.sku
        : "WS-" + Math.floor(Math.random() * 9000 + 1000),
      stock: Number(addpStock),
      soldCount: isEdit ? editingProduct.soldCount : 0,
    };

    try {
      await setDoc(doc(db, "products", prodId), prodPayload);
      if (isEdit) {
        onUpdateProduct(prodPayload);
        setEditingProduct(null);
      } else {
        onAddProduct(prodPayload);
      }
      // Reset forms
      setAddpName("");
      setAddpDesc("");
      setAddpImage("");
      setAddpVariants("");
      setAddpPrice(150000);
      setAddpStock(40);
      setCmsFeedback(
        isEdit
          ? "PRODUCT CATALOG SUCCESSFULLY UPDATED!"
          : "NEW PRODUCT CREATED SECURELY WITH LOGO LOG!",
      );
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
      alert("Failed saving product to database.");
    }
  };

  // CMS: Delete Product from Catalog
  const handleDeleteProduct = async (prodId) => {
    if (!canEditProducts) {
      alert("Access Denied: Deletions restricted.");
      return;
    }
    if (
      !confirm(
        "Are you sure you want to permanently delete this merchandise catalog item?",
      )
    )
      return;
    try {
      await deleteDoc(doc(db, "products", prodId));
      setCmsFeedback("PRODUCT PERMANENTLY VACATED FROM THE SYSTEM CATALOG!");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // CMS: Partnerships creation/edits with upload logos
  const handleSavePartnership = async (e) => {
    e.preventDefault();
    if (!canEditPartners) {
      alert(
        "Denied: Partnership management is sealed for your personnel role.",
      );
      return;
    }

    const partnerId =
      editingPartner?.id ||
      "partner-" + Math.random().toString(36).substring(2, 8);
    const partnerPayload = {
      id: partnerId,
      name: pName,
      logo:
        pLogo ||
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=400",
      category: pCategory,
      projectHistory: pProjectHistory,
      collaborationDetail: pDetails,
      year: new Date().getFullYear(),
    };

    try {
      await setDoc(doc(db, "partnerships", partnerId), partnerPayload);
      onAddPartnership(partnerPayload);

      // Clean
      setEditingPartner(null);
      setIsAddingPartner(false);
      setPName("");
      setPProjectHistory("");
      setPDetails("");
      setPLogo("");
      setCmsFeedback("PARTNER CO-BRAND LOGGED SUCCESSFULLY!");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePartner = async (partnerId) => {
    if (!canEditPartners) {
      alert("Denied: Delete action restricted.");
      return;
    }
    if (!confirm("Are you sure you want to delete this partner profile?"))
      return;
    try {
      await deleteDoc(doc(db, "partnerships", partnerId));
      setCmsFeedback("PARTNER PROFILE SUCCESSFULLY TERMINATED.");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // CMS: Homepage Hero Customization & Banner Header Image update
  const handleSaveHeroCustomization = async (e) => {
    e.preventDefault();
    if (!canEditMedia) {
      alert("Denied: Header image and metadata changes are blocked.");
      return;
    }

    const heroPayload = {
      heroTitle,
      heroSub,
      heroDesc,
      heroImage,
    };

    try {
      await setDoc(doc(db, "cms_pages", "hero_customization"), heroPayload);
      onUpdateHeroCustomization(heroPayload);
      setCmsFeedback("HOMEPAGE BILLBOARD HEADER CUSTOMIZED SUCCESSFULLY!");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // CMS: Gallery Create & Delete Media with image upload
  const handleCreateGalleryItem = async (e) => {
    e.preventDefault();
    if (!canEditMedia) {
      alert("Denied: Media modifications restricted.");
      return;
    }

    const itemId = "g-" + Math.random().toString(36).substring(2, 8);
    const itemPayload = {
      id: itemId,
      title: gTitle,
      type: gType,
      url:
        gUrl ||
        "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=400",
      category: gCategory,
      description: gDesc,
      createdAt: new Date().toISOString().split("T")[0],
    };

    try {
      await setDoc(doc(db, "gallery", itemId), itemPayload);
      onAddGalleryItem(itemPayload);
      setGTitle("");
      setGUrl("");
      setGDesc("");
      setCmsFeedback("MEDIA ITEM ADDED SECURELY TO THE STUDIO GALLERY!");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteGalleryItem = async (itemId) => {
    if (!canEditMedia) {
      alert("Denied: Unable to remove gallery asset.");
      return;
    }
    if (!confirm("Are you sure you want to delete this media item?")) return;
    try {
      await deleteDoc(doc(db, "gallery", itemId));
      setCmsFeedback("MEDIA ASSET DISPOSED!");
      setTimeout(() => setCmsFeedback(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section className="bg-black text-white py-16 px-5 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Dashboard Title & Top Roles Controller Swapper */}
        <div className="bg-[#09090b] border border-zinc-900 rounded-2xl p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-1">
            <span className="text-[12px] font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>
                Waves Bureau Security Console // {currentRole.toUpperCase()} ID
              </span>
            </span>
            <h1 className="text-3xl font-display font-extrabold tracking-tight text-white uppercase leading-none">
              Administrative Command Center
            </h1>
          </div>

          <div className="bg-black p-3 rounded-xl border border-zinc-900 max-w-xl w-full">
            <p className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-wider mb-2">
              ⚡ TEST SWITCH ROLE PRIVILEGES:
            </p>
            <div className="flex flex-wrap gap-1.5 animate-fadeIn">
              {[
                "Super Admin",
                "Event Manager",
                "Finance",
                "Merchandise Manager",
                "Content Editor",
                "Ticket Checker",
              ].map((role) => (
                <button
                  key={role}
                  onClick={() => setCurrentRole(role)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                    currentRole === role
                      ? "bg-emerald-500 text-black border-emerald-500 font-bold"
                      : "bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unified Sub Navigation */}
        <div className="flex flex-wrap border-b border-zinc-900/60 overflow-x-auto gap-2">
          {[
            { id: "analytics", label: "01. KPI Analytics" },
            { id: "cms-events", label: "02. CMS Gigs" },
            { id: "cms-products", label: "03. CMS Merchandise" },
            { id: "cms-partners", label: "04. CMS Partnerships" },
            { id: "cms-media", label: "05. CMS Header & Gallery" },
            { id: "rbac", label: "06. Role Access (RBAC)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveAdminTab(tab.id)}
              className={`px-5 py-2.5 text-xs font-mono tracking-widest uppercase transition-all whitespace-nowrap cursor-pointer ${
                activeAdminTab === tab.id
                  ? "text-emerald-400 border-b-2 border-emerald-400 font-bold"
                  : "text-zinc-500 hover:text-zinc-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {cmsFeedback && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 text-xs font-mono text-center rounded-xl flex items-center justify-center gap-1.5 animate-bounce">
            <Check className="w-4 h-4" />
            <span>{cmsFeedback}</span>
          </div>
        )}

        {/* TAB 1: EXECUTIVE ANALYTICS */}
        {activeAdminTab === "analytics" && (
          <div className="space-y-8 animate-fadeIn">
            {!canViewAnalytics ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-zinc-900 text-zinc-500 font-mono text-xs">
                ⚠️ ACCESS DENIED: Your selected security role [{currentRole}]
                has no Analytics viewing permissions.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-[#09090b] border border-zinc-900 p-6 rounded-xl space-y-2">
                    <div className="flex justify-between items-start text-zinc-500 text-xs font-mono uppercase">
                      <span>Ticketing Revenue</span>
                      <Coins className="w-4 h-4 text-emerald-400" />
                    </div>
                    <p className="text-3xl font-display font-extrabold text-white">
                      Rp {totalTicketRevenue.toLocaleString("id-ID")}
                    </p>
                    <p className="text-[10px] text-zinc-400 font-mono">
                      Includes completed and pre-paid admissions
                    </p>
                  </div>

                  <div className="bg-[#09090b] border border-zinc-900 p-6 rounded-xl space-y-2">
                    <div className="flex justify-between items-start text-zinc-500 text-xs font-mono uppercase">
                      <span>Clothing Commerce Sales</span>
                      <ShoppingBag className="w-4 h-4 text-[#ff4d00]" />
                    </div>
                    <p className="text-3xl font-display font-extrabold text-[#ff4d00]">
                      Rp {totalMerchRevenue.toLocaleString("id-ID")}
                    </p>
                    <p className="text-[10px] text-zinc-400 font-mono">
                      Includes publishing books and standard apparel orders
                    </p>
                  </div>

                  <div className="bg-[#09090b] border border-zinc-900 p-6 rounded-xl space-y-2">
                    <div className="flex justify-between items-start text-zinc-500 text-xs font-mono uppercase">
                      <span>Event Wristbands Checked-In</span>
                      <TrendingUp className="w-4 h-4 text-amber-500" />
                    </div>
                    <p className="text-3xl font-display font-extrabold text-white">
                      {totalAttendeesAdmitted} ATTENDEES
                    </p>
                    <p className="text-[10px] text-zinc-400 font-mono">
                      Calculated from verified checkers checkout scanners
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Daily Trend */}
                  <div className="bg-[#09090b] border border-zinc-900 p-6 rounded-xl space-y-4">
                    <h3 className="text-xs font-mono tracking-widest text-zinc-500 uppercase font-semibold">
                      — DAILY INCOME DEPOSITS TREND (RECHARTS)
                    </h3>
                    <div className="h-72 w-full text-xs font-mono">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={financeTrendData}
                          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="colorTicketing"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#10b981"
                                stopOpacity={0.4}
                              />
                              <stop
                                offset="95%"
                                stopColor="#10b981"
                                stopOpacity={0}
                              />
                            </linearGradient>
                            <linearGradient
                              id="colorMerch"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#ff4d00"
                                stopOpacity={0.4}
                              />
                              <stop
                                offset="95%"
                                stopColor="#ff4d00"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#1f1f23"
                          />
                          <XAxis dataKey="day" stroke="#52525b" />
                          <YAxis stroke="#52525b" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#09090b",
                              borderColor: "#27272a",
                              color: "#fff",
                            }}
                          />
                          <Legend />
                          <Area
                            type="monotone"
                            dataKey="ticketing"
                            stroke="#10b981"
                            fillOpacity={1}
                            fill="url(#colorTicketing)"
                            name="Ticketing Sales"
                          />
                          <Area
                            type="monotone"
                            dataKey="merch"
                            stroke="#ff4d00"
                            fillOpacity={1}
                            fill="url(#colorMerch)"
                            name="Merchandise Sales"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Merchandise variants depletion */}
                  <div className="bg-[#09090b] border border-zinc-900 p-6 rounded-xl space-y-4">
                    <h3 className="text-xs font-mono tracking-widest text-zinc-500 uppercase font-semibold">
                      — APPAREL & INDIE BOOK DEPLTIONS
                    </h3>
                    <div className="h-72 w-full text-xs font-mono">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={productsStockData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#1f1f23"
                          />
                          <XAxis dataKey="name" stroke="#52525b" />
                          <YAxis stroke="#52525b" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#09090b",
                              borderColor: "#27272a",
                              color: "#fff",
                            }}
                          />
                          <Legend />
                          <Bar
                            dataKey="stock"
                            fill="#27272a"
                            stroke="#3f3f46"
                            name="Inventory Stock"
                          />
                          <Bar
                            dataKey="sold"
                            fill="#10b981"
                            name="Fulfillment Sold"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: CMS GIGS PUBLISHING */}
        {activeAdminTab === "cms-events" && (
          <div className="space-y-8 animate-fadeIn">
            {!canEditEvents ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-zinc-900 text-zinc-500 font-mono text-xs">
                ⚠️ ACCESS DENIED: Your selected security role [{currentRole}]
                has no Event CMS modifying permissions.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Event Creation Form */}
                <div className="lg:col-span-5 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4 h-fit">
                  <h3 className="text-xs font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase">
                    — SCHEDULE NEW GIG
                  </h3>
                  <form
                    onSubmit={handleCreateNewEvent}
                    className="space-y-4 text-xs"
                  >
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Program Name:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 focus:border-emerald-500 p-2.5 rounded w-full text-white"
                        placeholder="e.g. Pentas Irama Vol. 15"
                        value={newEventName}
                        onChange={(e) => setNewEventName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Concert/Gig Venue:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 focus:border-emerald-500 p-2.5 rounded w-full text-white"
                        placeholder="e.g. Pamengkang HQ Cirebon"
                        value={newEventVenue}
                        onChange={(e) => setNewEventVenue(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Concert Date:
                        </label>
                        <input
                          required
                          type="date"
                          className="bg-black border border-zinc-900 p-2 text-zinc-300 rounded w-full"
                          value={newEventDate}
                          onChange={(e) => setNewEventDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Ticket Categories:
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setNewEventTickets([
                              ...newEventTickets,
                              { name: "", price: 0, quota: 0 },
                            ])
                          }
                          className="text-[10px] bg-zinc-900 hover:bg-zinc-800 text-emerald-400 px-2 py-1 rounded-md"
                        >
                          + ADD CATEGORY
                        </button>
                      </div>

                      {newEventTickets.map((tc, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg space-y-2"
                        >
                          <div className="grid grid-cols-12 gap-2">
                            <div className="col-span-12">
                              <label className="text-[9px] font-mono text-zinc-500 uppercase">
                                Title
                              </label>
                              <input
                                required
                                type="text"
                                className="bg-black border border-zinc-900 p-1.5 text-white rounded w-full text-xs"
                                placeholder="Early Bird"
                                value={tc.name}
                                onChange={(e) => {
                                  const temp = [...newEventTickets];
                                  temp[idx].name = e.target.value;
                                  setNewEventTickets(temp);
                                }}
                              />
                            </div>
                            <div className="col-span-6">
                              <label className="text-[9px] font-mono text-zinc-500 uppercase">
                                Price
                              </label>
                              <input
                                required
                                type="number"
                                className="bg-black border border-zinc-900 p-1.5 text-white rounded w-full text-xs"
                                placeholder="75000"
                                value={tc.price}
                                onChange={(e) => {
                                  const temp = [...newEventTickets];
                                  temp[idx].price = e.target.value;
                                  setNewEventTickets(temp);
                                }}
                              />
                            </div>
                            <div className="col-span-6">
                              <label className="text-[9px] font-mono text-zinc-500 uppercase">
                                Quota
                              </label>
                              <div className="flex gap-1">
                                <input
                                  required
                                  type="number"
                                  className="bg-black border border-zinc-900 p-1.5 text-white rounded w-full text-xs"
                                  placeholder="150"
                                  value={tc.quota}
                                  onChange={(e) => {
                                    const temp = [...newEventTickets];
                                    temp[idx].quota = e.target.value;
                                    setNewEventTickets(temp);
                                  }}
                                />
                                {newEventTickets.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const temp = [...newEventTickets];
                                      temp.splice(idx, 1);
                                      setNewEventTickets(temp);
                                    }}
                                    className="bg-red-950/20 text-red-400 p-1.5 rounded border border-red-900/20"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs font-mono py-2.5 rounded-lg transition uppercase flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>{editingEvent ? "UPDATE" : "PUBLISH"} EVENT</span>
                      </button>

                      {editingEvent && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(null);
                            setNewEventName("");
                            setNewEventVenue("");
                            setNewEventDate("");
                            setNewEventTickets([
                              {
                                name: "Regular Entrance Pass",
                                price: 75000,
                                quota: 150,
                              },
                            ]);
                          }}
                          className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 px-4 rounded-xl border border-zinc-800 font-mono tracking-widest uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Published List */}
                <div className="lg:col-span-7 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4 max-h-[700px] overflow-y-auto">
                  <h3 className="text-xs font-mono tracking-widest text-zinc-500 font-bold uppercase mb-2">
                    — CURRENT PUBLISHED GIGS ({events.length})
                  </h3>
                  <div className="space-y-3">
                    {events.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-3 bg-black border border-zinc-900 rounded-xl flex justify-between items-center text-xs"
                      >
                        <div>
                          <h4 className="font-bold text-white uppercase leading-tight">
                            {evt.name}
                          </h4>
                          <p className="text-[10px] font-mono text-zinc-500 mt-1">
                            {evt.venue} | {evt.date}
                          </p>
                        </div>
                        <div className="flex gap-2 items-center">
                          <span className="text-[9px] font-mono border border-emerald-500/30 px-2 py-1 text-emerald-400 bg-emerald-500/5 rounded-md">
                            {evt.status.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(evt);
                              setNewEventName(evt.name);
                              setNewEventVenue(evt.venue);
                              setNewEventDate(evt.date);
                              setNewEventTickets(
                                evt.ticketCategories?.length
                                  ? evt.ticketCategories
                                  : [
                                      {
                                        name: "Regular Entrance Pass",
                                        price: 75000,
                                        quota: 150,
                                      },
                                    ],
                              );
                            }}
                            className="bg-zinc-950 hover:bg-zinc-900 text-zinc-300 p-2 rounded-lg border border-zinc-900 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(evt.id)}
                            className="bg-red-950/20 hover:bg-red-900/40 text-red-400 p-2 rounded-lg border border-red-900/20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CMS INDEPENDENT MERCHANDISE & IMAGE FILE UPLOAD */}
        {activeAdminTab === "cms-products" && (
          <div className="space-y-8 animate-fadeIn">
            {!canEditProducts ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-zinc-900 text-zinc-500 font-mono text-xs">
                ⚠️ ACCESS DENIED: Your selected security role [{currentRole}]
                has no Merchandise product CMS modifying permissions.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* ADD NEW PRODUCT FORM */}
                <div className="lg:col-span-5 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4 h-fit text-xs">
                  <h3 className="text-xs font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase">
                    —{" "}
                    {editingProduct
                      ? "MODIFY MERCH DROP"
                      : "REGISTER NEW MERCH DROP"}
                  </h3>

                  <form onSubmit={handleSaveProduct} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Product Name:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 focus:border-orange-500 p-2.5 rounded-xl w-full text-white font-medium"
                        placeholder="e.g. Waves Vol. 14 Festival T-Shirt"
                        value={addpName}
                        onChange={(e) => setAddpName(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase block">
                          Category:
                        </label>
                        <select
                          className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-zinc-300"
                          value={addpCategory}
                          onChange={(e) => setAddpCategory(e.target.value)}
                        >
                          {[
                            "T-Shirt",
                            "Hoodie",
                            "Poster",
                            "Tote Bag",
                            "Sticker",
                            "Book",
                            "Vinyl",
                            "Limited Merchandise",
                          ].map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Price (IDR):
                        </label>
                        <input
                          required
                          type="number"
                          className="bg-black border border-zinc-900 focus:border-orange-500 p-2.5 rounded-xl w-full text-white"
                          value={addpPrice}
                          onChange={(e) => setAddpPrice(Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Available stock:
                        </label>
                        <input
                          required
                          type="number"
                          className="bg-black border border-zinc-900 focus:border-orange-500 p-2.5 rounded-xl w-full text-white"
                          value={addpStock}
                          onChange={(e) => setAddpStock(Number(e.target.value))}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Variants / Sizes:
                        </label>
                        <input
                          type="text"
                          className="bg-black border border-zinc-900 focus:border-orange-500 p-2.5 rounded-xl w-full text-white"
                          placeholder="S, M, L, XL"
                          value={addpVariants}
                          onChange={(e) => setAddpVariants(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Short Descriptions:
                      </label>
                      <textarea
                        className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full h-16 text-white"
                        placeholder="Specs, cotton details, weight metrics..."
                        value={addpDesc}
                        onChange={(e) => setAddpDesc(e.target.value)}
                      />
                    </div>

                    {/* Integrated image file uploader with Base64 converter */}
                    <ImageUpload
                      label="Upload Merchandise Product Art Image"
                      onUpload={(base64) => setAddpImage(base64)}
                      currentImage={addpImage}
                      id="merch-img-picker"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono font-bold py-3 rounded-xl transition uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-orange-600/10"
                      >
                        <Save className="w-4 h-4" />
                        <span>
                          {editingProduct
                            ? "UPDATE SYSTEM FILE"
                            : "INJECT MERCH DROP"}
                        </span>
                      </button>

                      {editingProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(null);
                            setAddpName("");
                            setAddpCategory("T-Shirt");
                            setAddpPrice(150000);
                            setAddpStock(40);
                            setAddpVariants("");
                            setAddpDesc("");
                            setAddpImage("");
                          }}
                          className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 px-4 rounded-xl border border-zinc-800 font-mono tracking-widest uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* PRODUCT LISTS & DIRECT STOCKS RENEWER */}
                <div className="lg:col-span-7 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-6 max-h-[700px] overflow-y-auto">
                  <div className="space-y-3">
                    <h3 className="text-xs font-mono tracking-widest text-zinc-500 font-bold uppercase mb-2">
                      — CURRENT CLOTHING & MERCH PRODUCT LINES
                    </h3>

                    <div className="grid grid-cols-1 gap-3.5">
                      {products.map((item) => (
                        <div
                          key={item.id}
                          className="bg-black border border-zinc-900/60 p-4 rounded-xl flex items-center justify-between hover:border-zinc-800 transition-all text-xs"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <img
                              src={item.images[0]}
                              alt={item.name}
                              className="w-12 h-12 rounded-lg object-contain bg-zinc-950 border border-zinc-900/80"
                            />

                            <div className="space-y-1 min-w-0">
                              <h4 className="font-bold text-white truncate max-w-sm uppercase">
                                {item.name}
                              </h4>
                              <div className="flex items-center gap-3 text-zinc-500 font-mono text-[10px]">
                                <span className="text-emerald-400">
                                  Rp {item.price.toLocaleString("id-ID")}
                                </span>
                                <span>•</span>
                                <span className="uppercase text-[9px] bg-zinc-900 px-2 py-0.5 rounded text-zinc-400 border border-zinc-850">
                                  STOCK: {item.stock}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(item);
                                setAddpName(item.name);
                                setAddpCategory(item.category);
                                setAddpDesc(item.description || "");
                                setAddpPrice(item.price);
                                setAddpStock(item.stock);
                                setAddpVariants(
                                  item.sizeVariants?.join(", ") || "",
                                );
                                setAddpImage(item.images[0] || "");
                              }}
                              className="bg-zinc-950 hover:bg-zinc-900 text-zinc-300 p-2 rounded-lg border border-zinc-900 cursor-pointer"
                              title="Edit Merchandise Details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(item.id)}
                              className="bg-red-950/20 hover:bg-red-900/40 text-red-400 p-2 rounded-lg border border-red-900/20 cursor-pointer"
                              title="Delete Catalog Merch permanently"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CMS PARTNERSHIPS */}
        {activeAdminTab === "cms-partners" && (
          <div className="space-y-8 animate-fadeIn">
            {!canEditPartners ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-zinc-900 text-zinc-500 font-mono text-xs">
                ⚠️ ACCESS DENIED: Your selected security role [{currentRole}]
                has no Partnership CMS permissions.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs">
                {/* Form to Create/Edit Partnership */}
                <div className="lg:col-span-5 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4 h-fit">
                  <h3 className="text-xs font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase border-b border-zinc-900/50 pb-2.5">
                    {editingPartner
                      ? "— MODIFY REPRESENTATION LOG"
                      : "— REGISTER NEW BRAND ACTIVATION PARTNER"}
                  </h3>

                  <form onSubmit={handleSavePartnership} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Partner / Brand Name:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 focus:border-orange-500 p-2.5 rounded-xl w-full text-white"
                        placeholder="e.g. PAMENGKANG CO-LIVING"
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase block">
                        Partnership Category:
                      </label>
                      <select
                        className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-zinc-300"
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value)}
                      >
                        {[
                          "Government",
                          "Brand",
                          "Community",
                          "Media Partner",
                          "Venue Partner",
                        ].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Projects History Collaborations:
                      </label>
                      <input
                        required
                        type="text"
                        className="bg-black border border-zinc-900 focus:border-orange-500 p-2.5 rounded-xl w-full text-white"
                        placeholder="e.g. Dermaga Festival 2025 sponsor lounge"
                        value={pProjectHistory}
                        onChange={(e) => setPProjectHistory(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">
                        Outcomes & Project Descriptions:
                      </label>
                      <textarea
                        required
                        className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full h-20 text-white"
                        placeholder="Short outcome summary, audience, reach variables..."
                        value={pDetails}
                        onChange={(e) => setPDetails(e.target.value)}
                      />
                    </div>

                    <ImageUpload
                      label="Upload Partner Brand Logo (SVG/PNG)"
                      onUpload={(base64) => setPLogo(base64)}
                      currentImage={pLogo}
                      id="partner-img-picker"
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold py-3 rounded-xl transition uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>SAVE BRAND PROFILE</span>
                      </button>

                      {editingPartner && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPartner(null);
                            setPName("");
                            setPProjectHistory("");
                            setPDetails("");
                            setPLogo("");
                          }}
                          className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 px-4 rounded-xl border border-zinc-800 font-mono tracking-widest uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Partnerships profiles list */}
                <div className="lg:col-span-7 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4">
                  <h3 className="text-xs font-mono tracking-widest text-zinc-500 font-bold uppercase mb-2">
                    — REGISTERED SYSTEM PARTNERS ({partnerships.length})
                  </h3>

                  <div className="space-y-3">
                    {partnerships.map((partner) => (
                      <div
                        key={partner.id}
                        className="bg-black border border-zinc-900/60 p-4 rounded-xl flex items-center justify-between hover:border-zinc-800 transition-all text-xs"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <img
                            src={partner.logo}
                            alt={partner.name}
                            className="w-12 h-12 rounded-lg object-contain bg-zinc-950 border border-zinc-900/80 p-1"
                          />

                          <div className="space-y-1 min-w-0">
                            <h4 className="font-bold text-white uppercase truncate max-w-sm">
                              {partner.name}
                            </h4>
                            <p className="text-[10px] font-mono text-zinc-400">
                              {partner.category} •{" "}
                              <span className="text-emerald-400 font-medium">
                                {partner.projectHistory}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPartner(partner);
                              setPName(partner.name);
                              setPLogo(partner.logo);
                              setPCategory(partner.category);
                              setPProjectHistory(partner.projectHistory);
                              setPDetails(partner.collaborationDetail);
                            }}
                            className="bg-zinc-950 hover:bg-zinc-900 text-zinc-300 p-2 rounded-lg border border-zinc-900 cursor-pointer"
                            title="Edit Sponsor Partner details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePartner(partner.id)}
                            className="bg-red-950/20 hover:bg-red-900/40 text-red-400 p-2 rounded-lg border border-red-905/20 cursor-pointer"
                            title="Delete Partner profile permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CMS HEADER HERO & GALLERY ASSETS MANAGER */}
        {activeAdminTab === "cms-media" && (
          <div className="space-y-8 animate-fadeIn">
            {!canEditMedia ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-zinc-900 text-zinc-500 font-mono text-xs">
                ⚠️ ACCESS DENIED: Your selected security role [{currentRole}]
                has no Header & Media modifying permissions.
              </div>
            ) : (
              <div className="space-y-8 text-xs">
                {/* PART 1: HEADER & BILLBOARD CMS */}
                <div className="bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-6">
                  <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
                    <h3 className="text-xs font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase">
                      — HOMEPAGE HERO BILLBOARD CUSTOMIZATION
                    </h3>
                    <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                      SYSTEM ROOT METRICS EDIT
                    </span>
                  </div>

                  <form
                    onSubmit={handleSaveHeroCustomization}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                  >
                    <div className="lg:col-span-7 space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">
                            Hero Main HeadTitle:
                          </label>
                          <input
                            required
                            type="text"
                            className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-white font-bold"
                            value={heroTitle}
                            onChange={(e) => setHeroTitle(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">
                            Sub Title / Ticker:
                          </label>
                          <input
                            required
                            type="text"
                            className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-white"
                            value={heroSub}
                            onChange={(e) => setHeroSub(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Hero Narratives descriptions:
                        </label>
                        <textarea
                          required
                          className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full h-20 text-white leading-normal"
                          value={heroDesc}
                          onChange={(e) => setHeroDesc(e.target.value)}
                        />
                      </div>

                      <button
                        type="submit"
                        className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold font-mono px-6 py-3 rounded-lg uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>APPLY HERO BILLBOARD PARAMETERS</span>
                      </button>
                    </div>

                    <div className="lg:col-span-5 bg-black p-4 rounded-xl border border-zinc-900/60">
                      <ImageUpload
                        label="Hero Billboard Background Header Image"
                        onUpload={(base64) => setHeroImage(base64)}
                        currentImage={heroImage}
                        id="hero-img-picker"
                      />
                    </div>
                  </form>
                </div>

                {/* PART 2: GALLERY CREATION & REMOVALS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Create Gallery Asset */}
                  <div className="lg:col-span-5 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4 h-fit">
                    <h3 className="text-xs font-mono tracking-widest text-zinc-300 font-bold uppercase pb-2 border-b border-zinc-900">
                      — ADD GALLERY MEDIA ASSET
                    </h3>

                    <form
                      onSubmit={handleCreateGalleryItem}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Asset Title:
                        </label>
                        <input
                          required
                          type="text"
                          className="bg-black border border-zinc-900 focus:border-emerald-500 p-2.5 rounded-xl w-full text-white"
                          placeholder="e.g. Crowd Circle Pentas Irama 14"
                          value={gTitle}
                          onChange={(e) => setGTitle(e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block">
                            Media Type:
                          </label>
                          <select
                            className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-zinc-300"
                            value={gType}
                            onChange={(e) => setGType(e.target.value)}
                          >
                            <option value="image">Photo Image</option>
                            <option value="video">Digital Video</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block">
                            Category:
                          </label>
                          <select
                            className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-zinc-300"
                            value={gCategory}
                            onChange={(e) => setGCategory(e.target.value)}
                          >
                            <option value="Gigs">Gigs</option>
                            <option value="Studio">Studio</option>
                            <option value="Backstage">Backstage</option>
                            <option value="Promotion">Promotion</option>
                          </select>
                        </div>
                      </div>

                      {gType === "video" ? (
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400">
                            Stream Video URL Source:
                          </label>
                          <input
                            required
                            type="text"
                            className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full text-white"
                            placeholder="e.g. https://www.w3schools.com/html/movie.mp4"
                            value={gUrl}
                            onChange={(e) => setGUrl(e.target.value)}
                          />
                        </div>
                      ) : (
                        <ImageUpload
                          label="Upload Photo Image (Base64 file)"
                          onUpload={(base64) => setGUrl(base64)}
                          currentImage={gUrl}
                          id="gallery-img-upload-field"
                        />
                      )}

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">
                          Brief Descriptions:
                        </label>
                        <textarea
                          required
                          className="bg-black border border-zinc-900 p-2.5 rounded-xl w-full h-16 text-white"
                          value={gDesc}
                          onChange={(e) => setGDesc(e.target.value)}
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono font-bold py-3 rounded-xl transition uppercase flex justify-center items-center gap-1.5 cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>DEPLOY ASSET TO FRONT-GALLERY</span>
                      </button>
                    </form>
                  </div>

                  {/* List of Gallery items to remove */}
                  <div className="lg:col-span-7 bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-4 max-h-[700px] overflow-y-auto">
                    <h3 className="text-xs font-mono tracking-widest text-zinc-500 font-bold uppercase mb-2">
                      — CURRENT RUNNING MEDIA ASSETS (
                      {galleryItems.length || "Standard 6 loaded"})
                    </h3>

                    <div className="space-y-3">
                      {galleryItems.map((item) => (
                        <div
                          key={item.id}
                          className="bg-black border border-zinc-900/60 p-3 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            {item.type === "image" ? (
                              <img
                                src={item.url}
                                alt={item.title}
                                className="w-12 h-12 rounded object-cover bg-zinc-950 border border-zinc-900"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded bg-zinc-950 border border-zinc-900 flex items-center justify-center text-red-500">
                                <Play className="w-4 h-4 fill-current" />
                              </div>
                            )}

                            <div className="space-y-1 min-w-0">
                              <h4 className="font-bold text-white uppercase truncate max-w-sm">
                                {item.title}
                              </h4>
                              <p className="text-[9px] font-mono text-zinc-500 uppercase">
                                {item.type} • {item.category}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryItem(item.id)}
                            className="bg-red-950/20 hover:bg-red-900/40 text-red-400 p-2.5 rounded-lg border border-red-905/20 cursor-pointer"
                            title="Delete this asset permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: ROLE ACCESS CONTROL MATRIX (RBAC) */}
        {activeAdminTab === "rbac" && (
          <div className="space-y-8 animate-fadeInBox text-xs">
            {!canManageRbac ? (
              <div className="text-center py-16 bg-zinc-950 rounded-xl border border-zinc-900 text-zinc-500 font-mono text-xs">
                ⚠️ ACCESS DENIED: Only a certified 'Super Admin' can inspect or
                reconfigure administrative identities.
              </div>
            ) : (
              <div className="bg-[#09090b] border border-zinc-900 rounded-xl p-6 space-y-6">
                <div>
                  <h3 className="text-xs font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase mb-1">
                    — SYSTEM ADMINISTRATIVE ROLE CREDENTIAL MATRIX
                  </h3>
                  <p className="text-zinc-500 text-[10px] font-mono uppercase tracking-wider">
                    Securing backoffice and CMS data integrity using
                    attribute-based role configurations
                  </p>
                </div>

                <div className="overflow-x-auto rounded-xl border border-zinc-900">
                  <table className="w-full text-left font-sans border-collapse">
                    <thead>
                      <tr className="bg-black text-[10px] font-mono text-zinc-400 border-b border-zinc-900 uppercase">
                        <th className="p-4 font-bold">Display Name</th>
                        <th className="p-4 font-bold">Email</th>
                        <th className="p-4 font-bold">Clearance Level</th>
                        <th className="p-4 font-bold text-right">
                          Operation Key
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900 bg-black/40">
                      {usersList.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="p-8 text-center text-zinc-500 font-mono text-xs"
                          >
                            — NO OTHER ACTIVE STAFF PROFILES FOUND IN THE
                            REGISTRY (YOU ARE LOGGED IN AS SUPER ADMIN) —
                          </td>
                        </tr>
                      ) : (
                        usersList.map((usr) => (
                          <tr
                            key={usr.uid}
                            className="hover:bg-zinc-950/40 text-xs text-zinc-300"
                          >
                            <td className="p-4 font-medium text-white">
                              {usr.displayName || "Anonymous Staff"}
                            </td>
                            <td className="p-4 font-mono text-zinc-400">
                              {usr.email || "No email profile config"}
                            </td>
                            <td className="p-4">
                              <span className="bg-zinc-900 text-[#ff4d00] px-2.5 py-1 text-[9px] font-bold font-mono rounded border border-zinc-800">
                                {usr.role}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              <select
                                className="bg-black border border-zinc-900 p-1.5 rounded-lg text-xs font-mono text-zinc-300 outline-none"
                                value={usr.role}
                                onChange={(e) =>
                                  handleUpdateUserRole(usr.uid, e.target.value)
                                }
                              >
                                {[
                                  "Super Admin",
                                  "Event Manager",
                                  "Finance",
                                  "Merchandise Manager",
                                  "Content Editor",
                                  "Ticket Checker",
                                  "Viewer",
                                ].map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Secure matrix key mapping table */}
                <div className="bg-black p-4 rounded-xl border border-zinc-900/60 space-y-3 font-mono text-[10px]">
                  <h4 className="text-zinc-500 uppercase font-bold">
                    — ROLES ACCESS CLEARENCES DESCRIPTION MAP
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-zinc-400 leading-relaxed">
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-900">
                      <span className="text-emerald-400 font-bold block">
                        Super Admin LEVEL 0
                      </span>
                      Unchecked system authorizations, permission switches,
                      database edits, and role delegation matrices.
                    </div>
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-900">
                      <span className="text-amber-400 font-bold block">
                        Event / Merchandise Manager LEVEL 1
                      </span>
                      Authorizations restricted strictly to Gigs management CMS
                      or Apparel merchandise stock catalogue updates.
                    </div>
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-900">
                      <span className="text-zinc-400 block">
                        Content Editor / Checker LEVEL 2
                      </span>
                      Authorizations to post gallery media elements or perform
                      wristband-changer QR scanner admission verifications.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
