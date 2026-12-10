"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Search,
  ShoppingCart,
  User,
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Library,
  Feather,
} from "lucide-react";

interface NavbarProps {
  active?: "home" | "catalog" | "categories" | "bestsellers" | "new" | "cart" | "library" | "seller" | "admin";
  activeCurrency?: "ETB" | "USD";
  onCurrencyChange?: (currency: "ETB" | "USD") => void;
}

interface UserSession {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
  sellerProfileId?: string | null;
}

export function Navbar({
  active,
  activeCurrency = "ETB",
  onCurrencyChange,
}: NavbarProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [currency, setCurrency] = useState<"ETB" | "USD">(activeCurrency);

  // Sync internal currency if controlled prop changes
  useEffect(() => {
    if (activeCurrency) setCurrency(activeCurrency);
  }, [activeCurrency]);

  function handleCurrencySelect(cur: "ETB" | "USD") {
    setCurrency(cur);
    if (onCurrencyChange) {
      onCurrencyChange(cur);
    } else {
      // If no callback, save to localStorage or refresh
      if (typeof window !== "undefined") {
        localStorage.setItem("preferred_currency", cur);
      }
    }
  }

  // Fetch Session & Cart on Mount
  useEffect(() => {
    async function loadSessionAndCart() {
      try {
        const authRes = await fetch("/api/auth/me");
        if (authRes.ok) {
          const authData = await authRes.json();
          setUser(authData.user || null);
        }
      } catch {
        // ignore
      }

      try {
        const cartRes = await fetch("/api/cart");
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          setCartCount(cartData.cart?.items?.length || 0);
        }
      } catch {
        // ignore
      }
    }

    loadSessionAndCart();
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/auth/login");
      router.refresh();
    } catch {
      // ignore
    }
  }

  const isSeller = user && (
    user.roles.includes("AUTHOR") ||
    user.roles.includes("PUBLISHER") ||
    user.roles.includes("ADMINISTRATOR") ||
    Boolean(user.sellerProfileId)
  );

  const isAdmin = user && user.roles.includes("ADMINISTRATOR");

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-slate-900 to-navy-900 border-b border-slate-700/40 text-white shadow-lg">
      {/* Top Banner (Editorial Notice) */}
      <div className="hidden sm:block bg-slate-800/60 backdrop-blur-sm py-2.5 px-4 text-xs text-slate-200 border-b border-slate-700/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="text-slate-300 font-medium tracking-wide">Ethiopian Digital Bookstore: Baalu Girma, Haddis Alemayehu, Academic & Tech Books</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="font-medium">Read on Web, PDF & EPUB</span>
            <span className="text-slate-600">•</span>
            <Link href="/seller/onboarding" className="text-amber-400 hover:text-amber-300 transition-colors font-semibold hover:underline">
              Publish Your Book &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/30 to-amber-600/20 border border-amber-500/50 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-amber-500/20 transition-all duration-300">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="font-serif font-black text-lg sm:text-xl tracking-tight text-white leading-tight">
              E-Book<span className="text-amber-400 font-sans font-bold text-base sm:text-lg ml-1.5">Marketplace</span>
            </div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-sans font-semibold">
              Digital Editions
            </span>
          </div>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
          <Link
            href="/"
            className={`transition-all pb-2 border-b-2 hover:text-amber-300 ${
              active === "home" ? "border-amber-400 text-white font-semibold" : "border-transparent text-slate-300"
            }`}
          >
            Home
          </Link>
          <Link
            href="/catalog"
            className={`transition-all pb-2 border-b-2 hover:text-amber-300 ${
              active === "catalog" ? "border-amber-400 text-white font-semibold" : "border-transparent text-slate-300"
            }`}
          >
            Explore Books
          </Link>
          <Link
            href="/catalog#categories"
            className={`transition-all pb-2 border-b-2 hover:text-amber-300 ${
              active === "categories" ? "border-amber-400 text-white font-semibold" : "border-transparent text-slate-300"
            }`}
          >
            Categories
          </Link>
          <Link
            href="/catalog?sort=best_selling"
            className={`transition-all pb-2 border-b-2 hover:text-amber-300 ${
              active === "bestsellers" ? "border-amber-400 text-white font-semibold" : "border-transparent text-slate-300"
            }`}
          >
            Best Sellers
          </Link>
          <Link
            href="/catalog?sort=newest"
            className={`transition-all pb-2 border-b-2 hover:text-amber-300 ${
              active === "new" ? "border-amber-400 text-white font-semibold" : "border-transparent text-slate-300"
            }`}
          >
            New Arrivals
          </Link>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Quick Search Button */}
          <Link
            href="/catalog"
            aria-label="Search Books"
            className="p-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 hover:shadow-md transition-all duration-200"
          >
            <Search className="w-5 h-5" />
          </Link>

          {/* Currency Selector */}
          <div className="flex items-center bg-slate-800/80 backdrop-blur-sm rounded-lg p-1 border border-slate-600/50 text-xs font-semibold shadow-md">
            <button
              onClick={() => handleCurrencySelect("ETB")}
              className={`px-3 py-1.5 rounded transition-all duration-200 font-semibold ${
                currency === "ETB"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              ETB (ብር)
            </button>
            <button
              onClick={() => handleCurrencySelect("USD")}
              className={`px-3 py-1.5 rounded transition-all duration-200 font-semibold ${
                currency === "USD"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/50"
              }`}
            >
              USD ($)
            </button>
          </div>

          {/* Shopping Cart Icon with Badge */}
          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className={`relative p-2.5 rounded-lg border transition-all duration-200 shadow-sm ${
              active === "cart"
                ? "bg-amber-500/20 border-amber-400/60 text-amber-300 shadow-lg shadow-amber-500/20"
                : "border-slate-600/50 bg-slate-700/40 text-slate-200 hover:text-white hover:border-slate-500/80 hover:bg-slate-700/60 hover:shadow-md"
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-900 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/50">
                {cartCount}
              </span>
            )}
          </Link>

          {/* My Library Shortcut (Desktop) */}
          <Link
            href="/library"
            className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 border shadow-sm ${
              active === "library"
                ? "bg-amber-500/20 border-amber-400/60 text-amber-300 shadow-lg shadow-amber-500/20"
                : "border-slate-600/50 bg-slate-700/40 text-slate-200 hover:text-white hover:border-slate-500/80 hover:bg-slate-700/60 hover:shadow-md"
            }`}
          >
            <Library className="w-4 h-4" />
            <span>My Library</span>
          </Link>

          {/* Author Studio Shortcut (If Seller or Admin) */}
          {isSeller && (
            <Link
              href="/seller/dashboard"
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 border shadow-sm ${
                active === "seller"
                  ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-300 shadow-lg shadow-emerald-500/20"
                  : "border-slate-600/50 bg-slate-700/40 text-slate-200 hover:text-emerald-300 hover:border-emerald-500/50 hover:bg-slate-700/60 hover:shadow-md"
              }`}
            >
              <Feather className="w-4 h-4" />
              <span>Author Studio</span>
            </Link>
          )}

          {/* Admin Shortcut (If Admin) */}
          {isAdmin && (
            <Link
              href="/admin/users"
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 border shadow-sm ${
                active === "admin"
                  ? "bg-rose-500/20 border-rose-400/60 text-rose-300 shadow-lg shadow-rose-500/20"
                  : "border-slate-600/50 bg-slate-700/40 text-slate-200 hover:text-rose-300 hover:border-rose-500/50 hover:bg-slate-700/60 hover:shadow-md"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin</span>
            </Link>
          )}

          {/* User Account / Sign In */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-200 hover:text-white transition-all duration-200"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500/30 to-amber-600/20 border border-amber-500/50 text-amber-400 flex items-center justify-center font-bold text-sm uppercase hover:shadow-lg hover:shadow-amber-500/20">
                  {user.fullName ? user.fullName[0] : "U"}
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-3 w-60 bg-white rounded-xl shadow-2xl border border-slate-200 text-slate-900 py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-5 py-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.fullName}</p>
                    <p className="text-xs text-slate-500 truncate mt-1">{user.email}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {user.roles.map((r) => (
                        <span key={r} className="text-xs font-semibold px-2 py-1 rounded-full bg-slate-200 text-slate-700">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href="/library"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <Library className="w-4 h-4 text-slate-500" />
                    <span>My Library</span>
                  </Link>

                  {isSeller && (
                    <Link
                      href="/seller/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors"
                    >
                      <Feather className="w-4 h-4 text-emerald-600" />
                      <span>Author Studio</span>
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      href="/admin/users"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-rose-600" />
                      <span>Admin Console</span>
                    </Link>
                  )}

                  <div className="border-t border-slate-200 my-2" />

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/auth/login"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-700/50 transition-all duration-200"
              >
                <User className="w-4 h-4 text-amber-400" />
                <span>Sign In</span>
              </Link>
              <Link
                href="/auth/register"
                className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-900 font-bold text-xs shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transition-all duration-200"
              >
                Join
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all duration-200"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-gradient-to-b from-slate-800/90 to-slate-900/95 backdrop-blur-sm border-t border-slate-700/40 px-5 py-6 space-y-5 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-3 text-sm font-medium">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all"
            >
              Home
            </Link>
            <Link
              href="/catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all"
            >
              Explore Books
            </Link>
            <Link
              href="/catalog#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all"
            >
              Categories
            </Link>
            <Link
              href="/catalog?sort=best_selling"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all"
            >
              Best Sellers
            </Link>
            <Link
              href="/catalog?sort=newest"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all"
            >
              New Arrivals
            </Link>
            <Link
              href="/library"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-amber-400 flex items-center gap-2.5 font-medium hover:bg-amber-500/10 transition-all"
            >
              <Library className="w-4 h-4" />
              <span>My Library</span>
            </Link>
            {isSeller && (
              <Link
                href="/seller/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg text-emerald-400 flex items-center gap-2.5 font-medium hover:bg-emerald-500/10 transition-all"
              >
                <Feather className="w-4 h-4" />
                <span>Author Studio</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/admin/users"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-lg text-rose-400 flex items-center gap-2.5 font-medium hover:bg-rose-500/10 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Console</span>
              </Link>
            )}
          </div>

          <div className="pt-5 border-t border-slate-700/40 space-y-4">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wide block">Currency</span>
            <div className="flex gap-3">
              <button
                onClick={() => handleCurrencySelect("ETB")}
                className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                  currency === "ETB" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30" : "bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700/80"
                }`}
              >
                ETB (ብር)
              </button>
              <button
                onClick={() => handleCurrencySelect("USD")}
                className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                  currency === "USD" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 shadow-lg shadow-amber-500/30" : "bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-700/80"
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
