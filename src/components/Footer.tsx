"use client";

import Link from "next/link";
import { ArrowUp, Shield } from "lucide-react";
import type { ContactSettings } from "@/lib/types";
import { RoyalDivider } from "./RoyalDivider";

const QUICK_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Schedule", href: "#schedule" },
  { label: "Gallery", href: "#gallery" },
  { label: "Our Team", href: "#team" },
  { label: "Register", href: "#register" },
  { label: "Contact", href: "#contact" },
];

export default function Footer({ contact }: { contact: ContactSettings }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#0b0705] border-t border-[#D4AF37]/30 pt-16 pb-10 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#D4AF37]/15">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/royal-emblem.jpg"
                alt="AATHIRAI '27 Royal Emblem"
                className="h-12 w-12 rounded-full object-cover border border-[#D4AF37]/40 mix-blend-lighten"
              />
              <div>
                <p className="font-tamil text-2xl font-bold text-[#D4AF37]">
                  ஆதிரை ’27
                </p>
                <p className="font-royal text-[11px] tracking-[0.26em] uppercase text-[#F5E6C8]/85">
                  The Beginning of Brilliance
                </p>
              </div>
            </div>
            <p className="text-sm text-[#F5E6C8]/70 leading-relaxed max-w-sm">
              Inspired by Tamil Heritage, Driven by Tomorrow. A grand Imperial
              Chola themed technical symposium celebrating knowledge, culture,
              and modern innovation.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-4">
            <h3 className="font-royal text-xs tracking-[0.24em] uppercase text-[#D4AF37] mb-4">
              Quick Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#F5E6C8]/75">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:text-[#D4AF37] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Admin */}
          <div className="md:col-span-3 space-y-3 text-sm text-[#F5E6C8]/75">
            <h3 className="font-royal text-xs tracking-[0.24em] uppercase text-[#D4AF37] mb-4">
              Contact &amp; Access
            </h3>
            <p className="break-all">{contact.email}</p>
            <p>{contact.phonePrimary}</p>
            <p className="text-xs text-[#D4AF37]/80 pt-1">
              {contact.eventDateDisplay}
            </p>
            <div className="pt-2">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs text-[#F5E6C8]/75 hover:text-[#D4AF37] border border-[#D4AF37]/30 px-3.5 py-2 rounded-[2px] transition-colors font-royal tracking-[0.14em] uppercase"
              >
                <Shield className="h-3.5 w-3.5 text-[#D4AF37]" />
                Admin Login
              </Link>
            </div>
          </div>
        </div>

        <RoyalDivider className="my-7" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5E6C8]/60">
          <p>
            &copy; 2027 ஆதிரை &apos;27 (AATHIRAI &apos;27). All rights reserved.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#D4AF37]/35 text-[#D4AF37] hover:bg-[#4A1018]/45 rounded-[2px] font-royal text-[10px] tracking-[0.22em] uppercase transition-colors cursor-pointer"
          >
            Back to Top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
