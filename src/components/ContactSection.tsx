"use client";

import { motion } from "framer-motion";
import {
  Mail,
  MapPin,
  Phone,
  ExternalLink,
  Instagram,
  Linkedin,
  MessageCircle,
  Landmark,
} from "lucide-react";
import type { ContactSettings } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

export default function ContactSection({
  contact,
}: {
  contact: ContactSettings;
}) {
  const socialLinks = [
    {
      label: "Instagram",
      href: contact.instagramUrl,
      icon: Instagram,
    },
    {
      label: "LinkedIn",
      href: contact.linkedinUrl,
      icon: Linkedin,
    },
    {
      label: "WhatsApp",
      href: contact.whatsappUrl,
      icon: MessageCircle,
    },
  ];

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-32 bg-[#100B08] border-t border-[#D4AF37]/15"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="JOIN THE ROYAL ASSEMBLY"
          tamilSubtitle="தொடர்பு கொள்ள"
          description="Connect with the organizing committee for registration support, sponsorship inquiries, or campus directions. All contact details are editable in Admin."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details Card */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 royal-card p-7 sm:p-9 rounded-[2px] flex flex-col justify-between gap-8"
          >
            <div className="space-y-6">
              <div className="flex items-start gap-3.5">
                <Landmark className="h-5 w-5 text-[#D4AF37] shrink-0 mt-1" />
                <div>
                  <p className="font-royal text-[11px] tracking-[0.2em] uppercase text-[#D4AF37]">
                    Host Institution
                  </p>
                  <p className="mt-1 text-base font-medium text-[#F5E6C8]">
                    {contact.collegeName}
                  </p>
                  <p className="mt-1 text-sm text-[#F5E6C8]/75 leading-relaxed">
                    {contact.collegeAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="h-5 w-5 text-[#D4AF37] shrink-0 mt-1" />
                <div>
                  <p className="font-royal text-[11px] tracking-[0.2em] uppercase text-[#D4AF37]">
                    Symposium Email
                  </p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-1 inline-block text-sm sm:text-base text-[#F5E6C8] hover:text-[#D4AF37] transition-colors break-all"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-[#D4AF37] shrink-0 mt-1" />
                <div>
                  <p className="font-royal text-[11px] tracking-[0.2em] uppercase text-[#D4AF37]">
                    Contact Numbers
                  </p>
                  <p className="mt-1 text-sm text-[#F5E6C8]">
                    {contact.phonePrimary}
                  </p>
                  {contact.phoneSecondary ? (
                    <p className="text-sm text-[#F5E6C8]/80">
                      {contact.phoneSecondary}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#D4AF37]/20">
              <p className="font-royal text-[10px] tracking-[0.26em] uppercase text-[#D4AF37] mb-3.5">
                Official Channels
              </p>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  if (social.href) {
                    return (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="royal-btn-secondary px-4 py-2 text-xs inline-flex items-center gap-2 rounded-[2px]"
                      >
                        <Icon className="h-4 w-4 text-[#D4AF37]" />
                        {social.label}
                      </a>
                    );
                  }
                  return (
                    <span
                      key={social.label}
                      className="px-4 py-2 text-xs border border-[#D4AF37]/20 text-[#F5E6C8]/45 inline-flex items-center gap-2 rounded-[2px]"
                      title="Add URL in Admin Dashboard"
                    >
                      <Icon className="h-4 w-4" />
                      {social.label} [TBD]
                    </span>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Map / Venue Card */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 royal-card rounded-[2px] overflow-hidden flex flex-col"
          >
            {contact.mapsEmbedUrl ? (
              <iframe
                src={contact.mapsEmbedUrl}
                title="Symposium Campus Location"
                className="w-full h-80 lg:h-full min-h-[340px] border-0 grayscale contrast-125 opacity-85"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="relative flex-1 min-h-[340px] flex flex-col items-center justify-center p-8 text-center bg-[#140e0b]">
                <img
                  src="/images/hero-palace.jpg"
                  alt="Campus location backdrop"
                  className="absolute inset-0 h-full w-full object-cover opacity-20"
                />
                <div className="relative z-10 max-w-md space-y-4">
                  <div className="mx-auto h-14 w-14 rounded-full border border-[#D4AF37]/40 bg-[#4A1018]/60 flex items-center justify-center">
                    <MapPin className="h-6 w-6 text-[#D4AF37]" />
                  </div>
                  <h3 className="font-royal text-xl font-semibold text-[#F5E6C8]">
                    Campus Directions &amp; Map
                  </h3>
                  <p className="text-sm text-[#F5E6C8]/75">
                    {contact.venueNote}
                  </p>
                  {contact.mapsUrl ? (
                    <a
                      href={contact.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="royal-btn-primary inline-flex items-center gap-2 px-6 py-3 font-royal text-xs font-semibold tracking-[0.2em] uppercase rounded-[2px]"
                    >
                      Open Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
