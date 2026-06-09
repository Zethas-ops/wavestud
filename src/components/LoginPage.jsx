/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shield, Key, Mail, Lock, LogIn } from "lucide-react";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "../supabaseShim";
import { auth, db } from "../supabaseShim";
import { doc, setDoc, getDoc } from "../supabaseShim";

export const LoginPage = ({ onLoginSuccess, setActiveTab }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists in database /users
      const userDocRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userDocRef);
      let finalRole = "Viewer";
      if (userSnap.exists()) {
        finalRole = userSnap.data().role || "Viewer";
      } else {
        // If it is Fauzi, bootstrap as Super Admin
        if (user.email === "fauzizuhdi.h@gmail.com") {
          finalRole = "Super Admin";
        }
        // Save initial user profile with role
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: finalRole,
          createdAt: new Date().toISOString(),
        });
      }

      setSuccess(
        `LOGIN SUCCESSFUL: Welcome back ${user.displayName || user.email}!`,
      );
      setTimeout(() => {
        onLoginSuccess(user, finalRole);
        setActiveTab("admin");
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(
        err.message ||
          "Google Auth Failed. Please ensure configuration is correct.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (isRegistering) {
        const result = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const user = result.user;

        // Auto-register as Viewer (can edit if they change role in console)
        const userDocRef = doc(db, "users", user.uid);
        let defaultRole = "Viewer";
        if (email.toLowerCase() === "fauzizuhdi.h@gmail.com") {
          defaultRole = "Super Admin";
        }

        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: email.split("@")[0],
          role: defaultRole,
          createdAt: new Date().toISOString(),
        });

        setSuccess("REGISTRATION SUCCESSFUL! Account provisioned.");
        setTimeout(() => {
          onLoginSuccess(user, defaultRole);
          setActiveTab("admin");
        }, 1500);
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const user = result.user;

        // Fetch their role
        const userDocRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userDocRef);
        let finalRole = "Viewer";
        if (userSnap.exists()) {
          finalRole = userSnap.data().role || "Viewer";
        } else if (email.toLowerCase() === "fauzizuhdi.h@gmail.com") {
          finalRole = "Super Admin";
        }

        setSuccess(`WELCOME OUTPOST: Logged in safely!`);
        setTimeout(() => {
          onLoginSuccess(user, finalRole);
          setActiveTab("admin");
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setError(
        err.message ||
          "Authentication error. Please check your qualifications.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePinBypassSubmit = (e) => {
    e.preventDefault();
    setError("");
    // Check developer bypass PIN codes
    if (pinCode === "1989" || pinCode.toLowerCase() === "admin") {
      setSuccess("STAFF SIGN-IN BYPASS APPROVED!");
      const mockUser = {
        uid: "simulated-staff-uid",
        email: "staff@waves.studio",
        displayName: "Simulator Staff",
      };
      setTimeout(() => {
        onLoginSuccess(mockUser, "Super Admin");
        setActiveTab("admin");
      }, 1500);
    } else {
      setError("INVALID STAFF AUTHENTICATION KEY.");
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 p-8 bg-[#0b0b0e]/70 border border-zinc-900 rounded-2xl shadow-2xl relative overflow-hidden backdrop-blur-md animate-fadeIn">
      {/* Background neon visualizer glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff4d00]/5 filter blur-3xl rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/5 filter blur-3xl rounded-full"></div>

      <div className="text-center space-y-3 mb-8 relative z-10">
        <div className="mx-auto w-12 h-12 bg-zinc-950 rounded-xl border border-zinc-900 flex items-center justify-center text-[#ff4d00] shadow-md shadow-[#ff4d00]/5">
          <Shield className="w-6 h-6 animate-pulse" />
        </div>
        <h2 className="text-2xl font-display font-extrabold tracking-tight text-white uppercase sm:text-3xl">
          Waves Bureau Auth
        </h2>
        <p className="text-zinc-500 text-xs font-mono tracking-wider">
          AUTHENTICATED CLEARANCE REQUIRED FOR CMS & INTEL
        </p>
      </div>

      {error && (
        <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 text-xs font-mono text-center rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 text-xs font-mono text-center rounded-lg animate-pulse">
          {success}
        </div>
      )}

      <div className="space-y-6 relative z-10">
        {/* Email & Password Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">
              Staff Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
              <input
                required
                type="email"
                placeholder="email@waves.studio"
                className="bg-black/40 border border-zinc-900 focus:border-emerald-500/50 p-3 pl-10 rounded-xl w-full text-white text-xs font-mono transition-all outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">
              Secure Key Words
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
              <input
                required
                type="password"
                placeholder="••••••••••••"
                className="bg-black/40 border border-zinc-900 focus:border-emerald-500/50 p-3 pl-10 rounded-xl w-full text-white text-xs font-mono transition-all outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#ff4d00] hover:bg-[#ff3d00] disabled:bg-[#ff4d00]/30 text-white font-mono text-xs font-bold py-3.5 rounded-xl transition duration-300 tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {isRegistering
                ? "Provisions Staff Account"
                : "Authenticate Entry"}
            </span>
          </button>
        </form>

        {/* Toggle between Login and Register */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-[10px] font-mono text-zinc-500 hover:text-white transition-colors"
          >
            {isRegistering
              ? "— ALREADY REGISTERED? LOG IN"
              : "— DONT HAVE STAFF PROFILE? REGISTER"}
          </button>
        </div>

        <div className="relative flex items-center justify-center py-2">
          <div className="border-t border-zinc-900 w-full"></div>
          <span className="bg-[#0b0b0e] px-3 text-[9px] font-mono text-zinc-600 absolute">
            OR SYSTEM CONNECTORS
          </span>
        </div>

        {/* Google sign-in */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 hover:border-zinc-800 text-zinc-300 font-mono text-xs font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />

            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />

            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
            />

            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Connect with Google Space</span>
        </button>

        {/* Quick developer bypass section */}
        <div className="bg-zinc-950/60 rounded-xl border border-zinc-900/40 p-4 space-y-3">
          <div className="flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold tracking-wider">
              Developer Bypass (Testing Mode)
            </span>
          </div>
          <p className="text-[9px] font-mono text-zinc-600 leading-normal">
            If Google sign-in is not configured yet in your browser, enter
            <span className="text-zinc-400 font-semibold mx-1">1989</span> or
            <span className="text-zinc-400 font-semibold mx-1">admin</span> code
            below to login instantly as Super Admin.
          </p>
          <form onSubmit={handlePinBypassSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="Enter PIN Key"
              className="bg-black border border-zinc-900 focus:border-amber-500/50 p-2 rounded-lg text-center font-mono text-xs text-white max-w-[140px] outline-none"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
            />

            <button
              type="submit"
              className="bg-zinc-900 hover:bg-zinc-800 text-amber-400 border border-zinc-800 px-4 py-2 rounded-lg font-mono text-[10px] tracking-widest uppercase font-bold cursor-pointer"
            >
              BYPASS
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
