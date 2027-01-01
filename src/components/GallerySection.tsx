"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

export default function GallerySection({
  gallery,
}: {
  gallery: GalleryItem[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight")
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % gallery.length
        );
      if (e.key === "ArrowLeft")
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + gallery.length) % gallery.length
        );
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, gallery.length]);

  const activeItem = activeIndex !== null ? gallery[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="relative py-24 sm:py-32 bg-gradient-to-b from-[#100B08] via-[#170c0f] to-[#100B08] border-t border-[#D4AF37]/15"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Heritage & Symposium Showcase"
          title="MOMENTS OF GLORY"
          tamilSubtitle="பெருமையின் தருணங்கள்"
          description="Conceptual theme artwork is displayed below and clearly labeled. Upload authentic campus, workshop, cultural, and previous symposium photographs via the Admin Dashboard."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {gallery.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              onClick={() => setActiveIndex(idx)}
              className="group relative text-left overflow-hidden border border-[#D4AF37]/25 bg-[#140e0b] hover:border-[#D4AF37]/65 transition-all rounded-[2px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100B08]/95 via-[#100B08]/25 to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#100B08]/85 border border-[#D4AF37]/35 font-royal text-[10px] tracking-[0.18em] uppercase text-[#D4AF37]">
                  {item.category}
                </span>
                <span className="absolute top-3 right-3 h-8 w-8 flex items-center justify-center bg-[#100B08]/80 border border-[#D4AF37]/30 text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="h-3.5 w-3.5" />
                </span>
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                  <h3 className="font-royal text-base font-semibold text-[#F5E6C8]">
                    {item.title}
                  </h3>
                  {item.caption ? (
                    <p className="mt-1 text-xs text-[#F5E6C8]/70 line-clamp-2">
                      {item.caption}
                    </p>
                  ) : null}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {activeItem && activeIndex !== null ? (
          <motion.div
            key="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[95] bg-black/92 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="absolute top-5 right-5 p-2.5 border border-[#D4AF37]/40 bg-[#100B08]/80 text-[#D4AF37] hover:bg-[#4A1018] rounded-[2px] cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            {gallery.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(
                      (activeIndex - 1 + gallery.length) % gallery.length
                    );
                  }}
                  className="absolute left-3 sm:left-6 p-3 border border-[#D4AF37]/40 bg-[#100B08]/80 text-[#D4AF37] hover:bg-[#4A1018] rounded-[2px] cursor-pointer"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex + 1) % gallery.length);
                  }}
                  className="absolute right-3 sm:right-6 p-3 border border-[#D4AF37]/40 bg-[#100B08]/80 text-[#D4AF37] hover:bg-[#4A1018] rounded-[2px] cursor-pointer"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full flex flex-col items-center"
            >
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="max-h-[72vh] w-auto object-contain border border-[#D4AF37]/35 shadow-2xl"
              />
              <div className="mt-5 text-center max-w-2xl">
                <p className="font-royal text-xs tracking-[0.24em] uppercase text-[#D4AF37]">
                  {activeItem.category} • {activeIndex + 1} / {gallery.length}
                </p>
                <h3 className="mt-1 font-royal text-xl text-[#F5E6C8]">
                  {activeItem.title}
                </h3>
                {activeItem.caption ? (
                  <p className="mt-1.5 text-sm text-[#F5E6C8]/75">
                    {activeItem.caption}
                  </p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
