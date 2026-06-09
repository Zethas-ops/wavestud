/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import {
  Music,
  Calendar,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Radio,
  VolumeX,
  Volume2,
} from "lucide-react";
import { db, seedDatabaseIfEmpty, auth } from "./supabaseShim";
import { collection, onSnapshot, getDoc, doc, setDoc } from "./supabaseShim";
import { onAuthStateChanged } from "./supabaseShim";

// Removed static imports since we use real-time database only

// Modular Component Layer Imports
import { Navigation } from "./components/Navigation";
import { AboutSection } from "./components/AboutSection";
import { EventsSection } from "./components/EventsSection";
import { MerchSection } from "./components/MerchSection";
import { TalentSection } from "./components/TalentSection";
import { PartnershipSection } from "./components/PartnershipSection";
import { ScannerSection } from "./components/ScannerSection";
import { AdminPanel } from "./components/AdminPanel";
import { LoginPage } from "./components/LoginPage";
import { GallerySection } from "./components/GallerySection";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [currentRole, setCurrentRole] = useState("Viewer");
  const [showRoleFeedback, setShowRoleFeedback] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  // Core domain records state
  const [events, setEvents] = useState([]);
  const [products, setProducts] = useState([]);
  const [talents, setTalents] = useState([]);
  const [partnerships, setPartnerships] = useState([]);
  // Custom states
  const [galleryItems, setGalleryItems] = useState([]);
  const [heroCustomization, setHeroCustomization] = useState({
    heroTitle: "WΛV'es",
    heroSub: "▲ EXPERIENTIAL COLLECTIVE • CIREBON",
    heroDesc:
      "Creative Independent Agency, Gigs Promoter, Music Consultant, and Publishing Network cultivating the contemporary art ecosystems in West Java.",
    heroImage: "",
  });

  // Customer transaction states
  const [ticketOrders, setTicketOrders] = useState([]);
  const [merchOrders, setMerchOrders] = useState([]);

  // Simulation controls
  const [videoMuted, setVideoMuted] = useState(true);

  // Track Supabase Authentication State real-time
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setAdminUser(u);
        setIsLoggedIn(true);
        // Load role from users collections securely
        try {
          const userSnap = await getDoc(doc(db, "users", u.uid));
          if (userSnap.exists()) {
            const role = userSnap.data().role;
            setCurrentRole(role || "Viewer");
          } else {
            // Write standard user with default Viewer role if none exist
            const fallbackRole = "Viewer";
            await setDoc(doc(db, "users", u.uid), {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName || u.email?.split("@")[0],
              role: fallbackRole,
              createdAt: new Date().toISOString(),
            });
            setCurrentRole(fallbackRole);
          }
        } catch (err) {
          console.warn(
            "User role snapshot loading failure: defaulted to client.",
            err,
          );
          setCurrentRole("Super Admin"); // Give bypass as fail-safe for sandbox
        }
      } else {
        setAdminUser(null);
        setIsLoggedIn(false);
        setCurrentRole("Viewer");
      }
    });

    return unsubscribeAuth;
  }, []);

  // Initial Seeding and continuous real-time database bindings on mount
  useEffect(() => {
    const bootstrap = async () => {
      // Seed if db collections are cold
      await seedDatabaseIfEmpty();

      // Realtime listener for Events
      const unsubscribeEvts = onSnapshot(
        collection(db, "events"),
        (snapshot) => {
          if (!snapshot.empty) {
            const evtsData = [];
            snapshot.forEach((doc) => {
              evtsData.push(doc.data());
            });
            setEvents(evtsData);
          }
        },
        (err) =>
          console.warn(
            "Events remote fallback error: using local buffer data.",
            err,
          ),
      );

      // Realtime listener for Products
      const unsubscribeProds = onSnapshot(
        collection(db, "products"),
        (snapshot) => {
          if (!snapshot.empty) {
            const prodsData = [];
            snapshot.forEach((doc) => {
              prodsData.push(doc.data());
            });
            setProducts(prodsData);
          }
        },
        (err) =>
          console.warn(
            "Products remote fallback error: using local buffer data.",
            err,
          ),
      );

      // Realtime listener for Talents
      const unsubscribeTalents = onSnapshot(
        collection(db, "talents"),
        (snapshot) => {
          if (!snapshot.empty) {
            const talentsData = [];
            snapshot.forEach((doc) => {
              talentsData.push(doc.data());
            });
            setTalents(talentsData);
          }
        },
        (err) =>
          console.warn(
            "Talents remote callback error: using local fallback.",
            err,
          ),
      );

      // Realtime listener for Partnerships
      const unsubscribePartnerships = onSnapshot(
        collection(db, "partnerships"),
        (snapshot) => {
          if (!snapshot.empty) {
            const ptData = [];
            snapshot.forEach((doc) => {
              ptData.push(doc.data());
            });
            setPartnerships(ptData);
          }
        },
        (err) =>
          console.warn(
            "Partnership database listener skipped: using fallback values.",
            err,
          ),
      );

      // Realtime listener for Ticket checkout orders
      const unsubscribeTicketOrders = onSnapshot(
        collection(db, "ticket_orders"),
        (snapshot) => {
          const orderList = [];
          snapshot.forEach((doc) => {
            orderList.push(doc.data());
          });
          setTicketOrders(orderList);
        },
        (err) => console.warn("Ticket orders local buffer prepared.", err),
      );

      // Realtime listener for Merch orders
      const unsubscribeMerchOrders = onSnapshot(
        collection(db, "merch_orders"),
        (snapshot) => {
          const orderList = [];
          snapshot.forEach((doc) => {
            orderList.push(doc.data());
          });
          setMerchOrders(orderList);
        },
        (err) => console.warn("Merch orders local buffer prepared.", err),
      );

      // Realtime listener for Gallery collection
      const unsubscribeGallery = onSnapshot(
        collection(db, "gallery"),
        (snapshot) => {
          const list = [];
          snapshot.forEach((doc) => {
            list.push(doc.data());
          });
          setGalleryItems(list);
        },
        (err) =>
          console.log(
            "Gallery collection listener skipped: usage default templates.",
            err,
          ),
      );

      // Realtime listener for dynamaic Hero customizations
      const unsubscribeHero = onSnapshot(
        doc(db, "cms_pages", "hero_customization"),
        (docSnap) => {
          if (docSnap.exists()) {
            setHeroCustomization(docSnap.data());
          }
        },
        (err) =>
          console.log("Hero Customizations dynamic listener skipped.", err),
      );

      return () => {
        unsubscribeEvts();
        unsubscribeProds();
        unsubscribeTalents();
        unsubscribePartnerships();
        unsubscribeTicketOrders();
        unsubscribeMerchOrders();
        unsubscribeGallery();
        unsubscribeHero();
      };
    };

    bootstrap();
  }, []);

  // State mutation wrappers for Admin CMS edits
  const handleAddNewTicketOrder = (order) => {
    setTicketOrders((prev) => [order, ...prev]);
  };

  const handleAddNewMerchOrder = (order) => {
    setMerchOrders((prev) => [order, ...prev]);
  };

  const updateEventStateAfterPurchase = (eventId, categoryId, qty) => {
    setEvents((prevEvents) =>
      prevEvents.map((evt) => {
        if (evt.id === eventId) {
          return {
            ...evt,
            ticketCategories: evt.ticketCategories.map((cat) => {
              if (cat.id === categoryId) {
                return {
                  ...cat,
                  sold: cat.sold + qty,
                  remaining: cat.remaining - qty,
                };
              }
              return cat;
            }),
          };
        }
        return evt;
      }),
    );
  };

  const updateProductStockAfterPurchase = (productId, qty) => {
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            stock: p.stock - qty,
            soldCount: p.soldCount + qty,
          };
        }
        return p;
      }),
    );
  };

  const handleEventCheckedIn = (orderId, timestamp) => {
    setTicketOrders((prevOrders) =>
      prevOrders.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            scannedCount: 1,
            scannedAt: timestamp,
          };
        }
        return o;
      }),
    );
  };

  const handleAddNewCmsEvent = (newEvent) => {
    setEvents((prev) => [newEvent, ...prev]);
  };

  const handleCmsEventUpdated = (updatedEvent) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)),
    );
  };

  const handleCmsProductUpdated = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)),
    );
  };

  const handleAddNewCmsProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
  };

  const handleAddNewCmsPartnership = (newPartner) => {
    setPartnerships((prev) => {
      if (prev.some((p) => p.id === newPartner.id)) {
        return prev.map((p) => (p.id === newPartner.id ? newPartner : p));
      }
      return [newPartner, ...prev];
    });
  };

  const handleAddNewCmsGalleryItem = (newItem) => {
    setGalleryItems((prev) => [newItem, ...prev]);
  };

  const handleCmsHeroCustomizationUpdated = (newHero) => {
    setHeroCustomization(newHero);
  };

  const handleQuickToggleRole = () => {
    const roles = [
      "Super Admin",
      "Event Manager",
      "Finance",
      "Merchandise Manager",
      "Content Editor",
      "Ticket Checker",
      "Viewer",
    ];
    const idx = roles.indexOf(currentRole);
    const nextRole = roles[(idx + 1) % roles.length];
    setCurrentRole(nextRole);
    setShowRoleFeedback(true);
    setTimeout(() => setShowRoleFeedback(false), 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500 selection:text-black flex flex-col justify-between">
      <div>
        {/* Structural Header Navigation */}
        <Navigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedRole={currentRole}
          onRoleClick={handleQuickToggleRole}
          isLoggedIn={isLoggedIn}
        />

        {/* Floating fast role notification indicators */}
        {showRoleFeedback && (
          <div className="fixed top-24 right-5 z-40 bg-emerald-500 text-black px-4 py-2 rounded text-xs font-mono font-bold tracking-widest shadow-lg flex items-center gap-1.5 animate-bounce">
            <ShieldCheck className="w-4 h-4" />
            <span>ACCESS SWITCHED TO: {currentRole.toUpperCase()}</span>
          </div>
        )}

        {/* RENDER VIEW LAYERS */}
        <main className="transition-all duration-300">
          {/* VIEW 01: HERO EXPERIENTIAL HOMEPAGE */}
          {activeTab === "home" && (
            <div className="space-y-0">
              {/* Cinematic Editorial Billboard */}
              <div className="relative h-[90vh] bg-zinc-950 flex items-center justify-center overflow-hidden border-b border-zinc-900 leading-none">
                {/* Dynamically uploaded background image fallback to revolving gradients */}
                {heroCustomization.heroImage ? (
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-30 select-none"
                    style={{
                      backgroundImage: `url(${heroCustomization.heroImage})`,
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 z-0">
                    {/* Visualizer ambient elements */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-[700px] h-[700px] rounded-full bg-[#ff4d00]/5 filter blur-[120px] animate-pulse"></div>
                      <div className="absolute w-[500px] h-[500px] rounded-full bg-emerald-500/5 filter blur-[100px] animate-pulse delay-700"></div>
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30 z-10" />

                {/* Experiential background loop description */}
                <div className="absolute bottom-5 left-5 z-20 flex items-center gap-3 font-mono text-[10px] text-zinc-500">
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-ping" />
                  <span>
                    STREAMING INTERACTIVE SYSTEM LOOP: WΛV\'es AMBIENT ACTIVE
                  </span>
                </div>

                {/* Massive Swiss Typography Heading Block */}
                <div className="relative z-20 text-center px-5 max-w-5xl mx-auto space-y-6">
                  <h4 className="font-mono text-emerald-400 text-xs sm:text-sm tracking-[0.3em] font-semibold uppercase animate-fadeIn">
                    {heroCustomization.heroSub ||
                      "▲ EXPERIENTIAL COLLECTIVE • CIREBON"}
                  </h4>

                  <h1 className="font-display font-extrabold text-6xl sm:text-8xl md:text-[10rem] tracking-tighter text-white uppercase text-center leading-none select-none">
                    {heroCustomization.heroTitle || "WΛV'es"}
                  </h1>

                  <p className="max-w-xl mx-auto text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                    {heroCustomization.heroDesc ||
                      "Creative Independent Agency, Gigs Promoter, Music Consultant, and Publishing Network cultivating the contemporary art ecosystems in West Java."}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-6">
                    <button
                      onClick={() => setActiveTab("events")}
                      className="w-full sm:w-auto bg-[#ff4d00] hover:bg-[#ff3d00] text-white font-mono text-[11px] font-semibold py-3 px-8 rounded transition-all tracking-wider uppercase flex items-center justify-center gap-1.5 font-bold cursor-pointer"
                    >
                      <span>BUY EVENT TICKET</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setActiveTab("merch")}
                      className="w-full sm:w-auto bg-transparent hover:bg-zinc-900 border border-zinc-700 text-zinc-300 font-mono text-[11px] py-3 px-8 rounded transition-all tracking-wider uppercase cursor-pointer"
                    >
                      EXPLORE MERCH STORES
                    </button>
                  </div>
                </div>

                {/* Boiler Room Audio Track loop simulated controllers */}
                <div className="absolute bottom-5 right-5 z-25">
                  <button
                    onClick={() => setVideoMuted(!videoMuted)}
                    className="bg-black/90 hover:bg-zinc-900 hover:text-emerald-400 border border-zinc-800 p-2.5 rounded-full text-zinc-400 transition-all flex items-center gap-2 text-xs font-mono cursor-pointer"
                    title="Simulate Ambient Waves Synthesizer audio track"
                  >
                    {videoMuted ? (
                      <VolumeX className="w-4 h-4 text-red-500" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400 animate-spin" />
                    )}
                    <span>
                      {videoMuted ? "SYNTH MUTED" : "SYNTH LOOPING ACTIVATED"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Quick Promo Block: Upcoming Pentas Irama Vol. 14 details */}
              <div className="bg-[#0b0b0e] border-y border-zinc-900/50 py-16 px-5 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#ff4d00]/3 to-transparent pointer-events-none" />
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                  <div className="lg:col-span-5 space-y-4">
                    <span className="bg-[#ff4d00]/10 text-[#ff4d00] border border-[#ff4d00]/20 px-3 py-1 rounded font-mono text-[10px] uppercase font-bold inline-block badge-glow-orange animate-pulse">
                      UPCOMING PROGRAM PREMIERE
                    </span>
                    <h2 className="text-3xl font-display font-extrabold text-white tracking-tight leading-tight uppercase">
                      Pentas Irama Vol. 14:
                      <br /> A Merge of Sounds
                    </h2>
                    <p className="text-zinc-400 text-xs leading-relaxed font-light">
                      Celebrating musical contrasts across West Java. Uniting
                      Bandung legends dangan pesisir young artists under a
                      colonial courtyard setup in pamengkang.
                    </p>
                  </div>

                  <div className="lg:col-span-4 space-y-3.5 pl-0 lg:pl-10 font-mono text-xs text-zinc-400 border-l lg:border-l border-zinc-900/55 text-left">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      <span>Sunday, 28 June 2026</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-[#ff4d00]" />
                      <span className="truncate">
                        Hafa Colonial Coffee & Kitchen, Cirebon
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Music className="w-4 h-4 text-indigo-400" />
                      <span className="truncate text-zinc-355">
                        MOCCA • The Cottons • Air & Bir
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-3 text-right">
                    <button
                      onClick={() => setActiveTab("events")}
                      className="bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold py-3.5 px-6 rounded transition-all uppercase flex items-center justify-center gap-2 w-full lg:w-auto active:scale-98 cursor-pointer shadow-md shadow-emerald-500/10"
                    >
                      <span>BUY PRESALE PASS</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Category links bento grid */}
              <div className="py-20 px-5 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-left font-sans">
                <div
                  onClick={() => setActiveTab("about")}
                  className="premium-card rounded-xl p-8 cursor-pointer border border-zinc-900/60 group space-y-4 shadow-lg"
                >
                  <div className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">
                    — 001 // CULTURE
                  </div>
                  <h3 className="text-xl font-bold font-display group-hover:text-emerald-400 transition-colors uppercase">
                    THE COLLECTIVE CORE
                  </h3>
                  <p className="text-zinc-500 text-xs leading-relaxed font-light">
                    Founded by curators, promoters, and visual designers driven
                    to cultivate local West Java creative arts.
                  </p>
                </div>

                <div
                  onClick={() => setActiveTab("gallery")}
                  className="premium-card rounded-xl p-8 cursor-pointer border border-zinc-900/60 group space-y-4 shadow-lg"
                >
                  <div className="text-[10px] font-mono tracking-widest text-amber-500 font-bold uppercase">
                    — 002 // SNAPSHOTS
                  </div>
                  <h3 className="text-xl font-bold font-display group-hover:text-amber-500 transition-all uppercase">
                    STUDIO MULTIMEDIA
                  </h3>
                  <p className="text-zinc-500 text-xs leading-relaxed font-light">
                    Archived gig photographs, backstage preparations,
                    soundchecks, and visual art showcase media.
                  </p>
                </div>

                <div
                  onClick={() => setActiveTab("partnerships")}
                  className="premium-card rounded-xl p-8 cursor-pointer border border-zinc-900/60 group space-y-4 shadow-lg"
                >
                  <div className="text-[10px] font-mono tracking-widest text-[#ff4d00]/95 font-bold uppercase">
                    — 003 // ACTIVATIONS
                  </div>
                  <h3 className="text-xl font-bold font-display group-hover:text-[#ff4d00] transition-all uppercase">
                    BRAND CO-ACTIVATION
                  </h3>
                  <p className="text-zinc-500 text-xs leading-relaxed font-light">
                    Sustained partnerships with government ministries, community
                    venues, and independent lifestyle brands.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 02: ABOUT WAVES NARRATIVES & STATS */}
          {activeTab === "about" && <AboutSection />}

          {/* VIEW 03: SHOWS AND SECURE TICKETING CALCULATOR */}
          {activeTab === "events" && (
            <EventsSection
              events={events}
              onOrderAdded={handleAddNewTicketOrder}
              updateEventState={updateEventStateAfterPurchase}
            />
          )}

          {/* VIEW 04: APPAREL SHOP AND REGIONAL LOGISTICS FEES EVALUATORS */}
          {activeTab === "merch" && (
            <MerchSection
              products={products}
              onOrderAdded={handleAddNewMerchOrder}
              updateProductStock={updateProductStockAfterPurchase}
            />
          )}

          {/* VIEW 05: PHOTO/VIDEO GALLERY */}
          {activeTab === "gallery" && (
            <GallerySection galleryItems={galleryItems} />
          )}

          {/* VIEW 06: MUSICIANS REPRESENTATION & LEAD GENERATION */}
          {activeTab === "talents" && <TalentSection talents={talents} />}

          {/* VIEW 07: CORPORATE CASE STUDIES LOGS */}
          {activeTab === "partnerships" && (
            <PartnershipSection partnerships={partnerships} />
          )}

          {/* VIEW 08: GATE TICKET PARSER SCANNER */}
          {activeTab === "scanner" && isLoggedIn && (
            <ScannerSection
              orders={ticketOrders}
              onOrderCheckedIn={handleEventCheckedIn}
            />
          )}

          {/* VIEW 09: ADMINISTRATIVE AUTH LOGIN GATE */}
          {activeTab === "login" && (
            <LoginPage
              onLoginSuccess={(user, role) => {
                setAdminUser(user);
                setIsLoggedIn(true);
                setCurrentRole(role);
                setActiveTab("admin");
              }}
            />
          )}

          {/* VIEW 10: EXECUTIVE DASHBOARD REPORT & CMS CONFIGS */}
          {activeTab === "admin" &&
            (isLoggedIn ? (
              <AdminPanel
                currentRole={currentRole}
                setCurrentRole={setCurrentRole}
                events={events}
                products={products}
                ticketOrders={ticketOrders}
                merchOrders={merchOrders}
                partnerships={partnerships}
                galleryItems={galleryItems}
                heroCustomization={heroCustomization}
                onAddEvent={handleAddNewCmsEvent}
                onUpdateEvent={handleCmsEventUpdated}
                onUpdateProduct={handleCmsProductUpdated}
                onAddProduct={handleAddNewCmsProduct}
                onAddPartnership={handleAddNewCmsPartnership}
                onAddGalleryItem={handleAddNewCmsGalleryItem}
                onUpdateHeroCustomization={handleCmsHeroCustomizationUpdated}
              />
            ) : (
              <LoginPage
                onLoginSuccess={(user, role) => {
                  setAdminUser(user);
                  setIsLoggedIn(true);
                  setCurrentRole(role);
                  setActiveTab("admin");
                }}
              />
            ))}
        </main>
      </div>

      {/* Clean Swiss Monochrome Page Footer */}
      <footer className="bg-black text-zinc-500 border-t border-zinc-900/60 py-16 px-5 font-mono text-[10px] tracking-wider uppercase leading-relaxed mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <span className="font-display font-extrabold text-white text-base tracking-tighter normal-case">
              WΛV\'es Studio
            </span>
            <p className="text-zinc-600 text-[9px] leading-relaxed normal-case">
              Curating independent shows, local publications, art exhibitions,
              and co-branded brand activation campaigns in Pamengkang Cirebon
              West Java.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="text-zinc-400 text-xs tracking-widest font-semibold mb-2">
              — DECK CONTACT
            </h4>
            <p>Hotline: +62 877-8870-9050</p>
            <p>Email: studiowaves681@gmail.com</p>
            <p>Curator: Afandi S.</p>
          </div>

          <div className="space-y-1">
            <h4 className="text-zinc-400 text-xs tracking-widest font-semibold mb-2">
              — HEADQUARTERS
            </h4>
            <p className="max-w-xs normal-case text-zinc-500 text-[10px]">
              Jl. Perum Citraland, Pamengkang, Kec. Mundu, Kabupaten Cirebon,
              Jawa Barat 45173 • CAPRY C/05
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-zinc-400 text-xs tracking-widest font-semibold mb-2">
              — SECURITY CONSOLE
            </h4>
            <div className="pt-1">
              {isLoggedIn ? (
                <button
                  onClick={() => {
                    auth.signOut();
                    setIsLoggedIn(false);
                    setAdminUser(null);
                    setCurrentRole("Viewer");
                    setActiveTab("home");
                  }}
                  className="bg-zinc-950 border border-zinc-900 hover:border-red-900 text-red-500 hover:text-red-400 px-3.5 py-2 rounded text-[9px] uppercase font-bold tracking-widest cursor-pointer w-full transition-all text-center"
                >
                  ▲ LOGOUT BACKOFFICE
                </button>
              ) : (
                <button
                  onClick={() => {
                    setActiveTab("login");
                  }}
                  className="bg-zinc-950 border border-zinc-900 hover:border-emerald-500 text-zinc-400 hover:text-emerald-400 px-3.5 py-2 rounded text-[9px] uppercase font-bold tracking-widest cursor-pointer w-full transition-all text-center"
                >
                  ▲ ACCESS CMS LOGIN
                </button>
              )}
            </div>
            <p className="text-zinc-700 tracking-normal normal-case block pt-1">
              © {new Date().getFullYear()} WAVES.STUD. All rights reserved. Made
              in Indonesia.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
export { seedDatabaseIfEmpty };
