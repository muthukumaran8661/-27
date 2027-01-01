"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Shield, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Schedule", href: "#schedule" },
  { label: "Gallery", href: "#gallery" },
  { label: "Our Team", href: "#team" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({
  isRegistrationOpen,
}: {
  isRegistrationOpen: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#100B08]/95 backdrop-blur-md border-b border-[#D4AF37]/25 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
          : "bg-gradient-to-b from-[#100B08]/90 via-[#100B08]/45 to-transparent py-4 sm:py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="#home"
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
          aria-label="AATHIRAI '27 Home"
        >
          <img
            src="/images/royal-emblem.jpg"
            alt="AATHIRAI '27 Emblem"
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-[#D4AF37]/45 mix-blend-lighten transition-transform duration-300 group-hover:scale-105"
          />
          <div className="leading-tight">
            <span className="block font-tamil text-base sm:text-lg font-semibold text-[#D4AF37]">
              ஆதிரை ’27
            </span>
            <span className="hidden sm:block font-royal text-[10px] tracking-[0.26em] text-[#F5E6C8]/75 uppercase">
              Aathirai &apos;27
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden lg:flex items-center gap-4 xl:gap-6"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap font-royal text-[11px] tracking-[0.14em] xl:tracking-[0.18em] uppercase text-[#F5E6C8]/80 hover:text-[#D4AF37] transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#D4AF37] after:transition-all hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            href="/admin/login"
            className="whitespace-nowrap royal-btn-secondary inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-2.5 text-[11px] font-royal font-medium tracking-[0.16em] uppercase text-[#D4AF37] border-[#D4AF37]/65 rounded-[2px]"
          >
            <Shield className="h-3.5 w-3.5 shrink-0" />
            Admin Login
          </Link>
          <a
            href="#register"
            className="whitespace-nowrap royal-btn-primary px-4 xl:px-5 py-2.5 text-[11px] font-royal font-semibold tracking-[0.18em] uppercase rounded-[2px]"
          >
            {isRegistrationOpen ? "Register Now" : "Reg. Closed"}
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center p-2 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#4A1018]/40 rounded-[2px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 bg-[#100B08]/98 backdrop-blur-lg border-t border-[#D4AF37]/25 px-6 py-8 flex flex-col justify-between overflow-y-auto"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => setMobileOpen(false)}
                  className="py-4 border-b border-[#D4AF37]/15 font-royal text-sm tracking-[0.22em] uppercase text-[#F5E6C8] hover:text-[#D4AF37] flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span className="text-[#D4AF37]/60 text-xs">✦</span>
                </motion.a>
              ))}
            </nav>

            <div className="pt-8 space-y-3">
              <Link
                href="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="royal-btn-secondary w-full inline-flex items-center justify-center gap-2 py-3.5 font-royal text-xs font-medium tracking-[0.22em] uppercase text-[#D4AF37] border-[#D4AF37]/65 rounded-[2px]"
              >
                <Shield className="h-4 w-4" />
                Admin Login
              </Link>
              <a
                href="#register"
                onClick={() => setMobileOpen(false)}
                className="royal-btn-primary w-full inline-flex items-center justify-center py-3.5 font-royal text-xs font-semibold tracking-[0.24em] uppercase rounded-[2px]"
              >
                {isRegistrationOpen ? "Register Now" : "Registration Closed"}
              </a>
              <p className="text-center font-royal text-[10px] tracking-[0.28em] text-[#D4AF37]/70 uppercase pt-1">
                February 1, 2027 • Asia/Kolkata
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
