
"use client";

import Link from "next/link";
import { coverImage, coverPosition } from "@/lib/portfolio-covers";
import type { CoverSlotId } from "@/lib/cover-slots";
import { useEffect, useState } from "react";
import { videoCategories, type VideoCategory } from "@/lib/portfolio-categories";

type VideoProject = {
  title: string;
  subtitle?: string;
  video: string;
  year: string;
  category: VideoCategory;
  source?: "r2";
  coverId: CoverSlotId;
};

const projects: VideoProject[] = [
  {
    title: "NURRMOTORS MODELS: IAM 2026.",
    category: "event-films",
    coverId: "video-nurr-models-iam-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/nurrmotors-models-iam-2026/3bcc8a23-876c-40f9-af41-e03bfae14073-nurr-models.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "RETRO HAVOC 2026.",
    category: "automotive-films",
    coverId: "video-retro-havoc-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/retro-havoc-2026/cf9fd7a0-548b-4605-9c2e-d35511055c02-overall-1.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "NURRMOTORS MODEL.",
    category: "social-content",
    coverId: "video-nurr-model-poster",
    video: "1AVw_jMoKlRn0C6QukOBeNljydDPbIktN",
    year: "2026",
  },
  {
    title: "MOTOR MANIAC 2026.",
    category: "automotive-films",
    coverId: "video-motor-maniac-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/motor-maniac-2026/cddd62d8-2065-4c17-8282-315eb62f6268-motormaniac-2026-v2.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "NURRMOTORS IAM KL 2026.",
    category: "creative-campaigns",
    subtitle: "MERCHANDISE TEASER 01",
    coverId: "video-nurr-merch-01-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/nurrmotors-merchandise-teaser-iam-kl-2026/a45283b5-0a90-446b-9741-b7cbb9052d51-video-1-3.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "NURRMOTORS IAM KL 2026.",
    category: "creative-campaigns",
    subtitle: "MERCHANDISE TEASER 02",
    coverId: "video-nurr-merch-02-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/nurrmotors-merchandise-teaser-iam-kl-2026/31a62067-4362-4b4c-bead-8e65166a4fa4-video-2-2.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "UWB PROMO VIDEO.",
    category: "creative-campaigns",
    subtitle: "TEASER",
    coverId: "video-uwb-teaser-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/uwb-promo-video/944acdff-618b-418d-a47a-9afbd16c8380-teaser.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "UWB PROMO VIDEO.",
    category: "creative-campaigns",
    subtitle: "VIDEO 02",
    coverId: "video-uwb-video-02-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/uwb-promo-video/bf16d8ca-48de-4309-b7f5-d988f64ad71a-video-2.mp4",
    year: "2026",
    source: "r2",
  },
  {
    title: "UWB PROMO VIDEO.",
    category: "creative-campaigns",
    subtitle: "VIDEO 03",
    coverId: "video-uwb-video-03-poster",
    video: "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev/videography/uwb-promo-video/aa959dbd-09ad-4a3c-aae6-ac4f7162508a-vid-3-1.mp4",
    year: "2026",
    source: "r2",
  },
];

export default function VideographyGallery({ category }: { category?: VideoCategory }) {
  const active = videoCategories.find(item => item.id === category);
  const visibleProjects = category ? projects.filter(project => project.category === category) : projects;
  const [showNav, setShowNav] = useState(true);
  const [openedDriveVideos, setOpenedDriveVideos] = useState<string[]>([]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 50) {
        setShowNav(true);
      } else if (currentScrollY > lastScrollY + 5) {
        setShowNav(false);
      } else if (currentScrollY < lastScrollY - 5) {
        setShowNav(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <main className="min-h-screen overflow-x-hidden bg-black text-white">
      {/* NAVIGATION */}
      <header
        className={`fixed inset-x-0 top-5 z-50 flex justify-center px-4 transition-all duration-500 ease-in-out ${
          showNav
            ? "translate-y-0 opacity-100"
            : "-translate-y-32 pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex w-full max-w-[1100px] items-center justify-between rounded-full border border-white/15 bg-black/60 px-5 py-3 shadow-2xl backdrop-blur-xl md:px-7">
          <Link href="/" aria-label="Aiman Zhafly home">
            <img
              src="/logo ATAS BAWAH.PNG"
              alt="Aiman Zhafly"
              className="w-[42px] md:w-[52px]"
            />
          </Link>

          <div className="flex items-center gap-4 text-[9px] tracking-[0.2em] text-white md:gap-8 md:text-[10px] md:tracking-[0.28em]">
            {[
              { name: "WORK", href: "/work" },
              { name: "ABOUT", href: "/about" },
              { name: "CONTACT", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group relative py-2 transition-opacity duration-300 hover:opacity-60"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 h-px w-0 bg-white transition-all duration-500 group-hover:w-full" />
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* INTRO */}
      <section className="px-5 pb-12 pt-36 md:px-12 md:pb-16 md:pt-44">
        <p className="mb-8 text-[9px] tracking-[0.4em] text-white/40">
          WORK / VIDEOGRAPHY{active ? " / " + active.label.toUpperCase() : ""}
        </p>

        <h1 className={active ? "max-w-[1200px] text-[12vw] font-medium leading-[0.88] tracking-[-0.07em] md:text-[8.5vw]" : "text-[15vw] font-medium leading-[0.85] tracking-[-0.085em] md:text-[12vw]"}>
          {active ? active.label.toUpperCase() + "." : "VIDEOGRAPHY."}
        </h1>

        <div className="mt-10 flex flex-col justify-between gap-6 border-t border-white/20 pt-6 md:mt-14 md:flex-row md:items-end">
          <p className="max-w-lg text-sm leading-relaxed text-white/55">
            {active ? active.description : "A collection of moving images, cinematic visuals and stories across automotive, creative campaigns, events and social content."}
          </p>

          <p className="text-[9px] tracking-[0.3em] text-white/40">
            SELECTED FILMS · 2026
          </p>
        </div>
      </section>

      <nav aria-label="Videography categories" className="flex flex-wrap gap-2 px-5 pb-8 md:px-12">
        {[{ id: "", label: "All films" }, ...videoCategories].map(item => {
          const selected = (category ?? "") === item.id;
          return (
            <Link
              key={item.id}
              href={item.id ? "/work/videography/" + item.id : "/work/videography"}
              aria-current={selected ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.15em] transition ${selected ? "border-white bg-white text-black" : "border-white/20 text-white/60 hover:border-white/70 hover:text-white"}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* VIDEO PROJECTS */}
      <section className="px-5 pb-24 md:px-12 md:pb-32">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-[9px] tracking-[0.3em] text-white/40">
            SELECTED FILMS
          </p>

          <p className="text-[9px] tracking-[0.3em] text-white/40">
            {String(visibleProjects.length).padStart(2, "0")} {visibleProjects.length === 1 ? "PROJECT" : "PROJECTS"}
          </p>
        </div>

        {visibleProjects.length === 0 && <p className="py-14 text-sm text-white/50">New films coming soon.</p>}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleProjects.map((project) => {
            const poster = coverImage(project.coverId);
            return (
            <article
              key={project.video}
              className="overflow-hidden bg-neutral-950"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-neutral-900">
                {project.source === "r2" ? (
                  <video
                    src={project.video}
                    poster={poster}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={[project.title, project.subtitle].filter(Boolean).join(" ")}
                    className="absolute inset-0 h-full w-full bg-black object-contain"
                  />
                ) : poster && !openedDriveVideos.includes(project.video) ? (
                  <button type="button" className="group relative h-full w-full bg-black" aria-label={`Play ${project.title}`} onClick={() => setOpenedDriveVideos(old => [...old, project.video])}>
                    <img src={poster} alt="" style={{ objectPosition: coverPosition(project.coverId) }} className="h-full w-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-black/15 transition group-hover:bg-black/30"><span className="rounded-full border border-white/70 bg-black/60 px-5 py-3 text-xs tracking-widest text-white">▶ PLAY</span></span>
                  </button>
                ) : (
                  <iframe
                    src={`https://drive.google.com/file/d/${project.video}/preview`}
                    title={project.title}
                    className="absolute inset-0 h-full w-full border-0"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                    loading="lazy"
                  />
                )}
              </div>

              <div className="flex items-end justify-between gap-4 border-t border-white/10 p-6 md:p-8">
                <div className="min-w-0">
                  <h2 className="text-2xl font-medium tracking-[-0.06em] md:text-4xl">
                    {project.title}
                  </h2>

                  {project.subtitle && (
                    <p className="mt-2 text-[10px] tracking-[0.25em] text-white/50">
                      {project.subtitle}
                    </p>
                  )}
                </div>

                <span className="shrink-0 text-[9px] tracking-[0.2em] text-white/60">
                  {project.year}
                </span>
              </div>
            </article>
            );
          })}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/15 px-5 py-10 md:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[9px] tracking-[0.35em] text-white/40">
              AIMAN ZHAFLY
            </p>

            <p className="mt-3 text-xl tracking-[-0.04em]">
              MOVING IMAGES. VISUAL STORIES.
            </p>
          </div>

          <Link
            href="/work"
            className="text-[9px] tracking-[0.25em] text-white/60 transition hover:text-white"
          >
            ← BACK TO WORK
          </Link>
        </div>

        <p className="mt-10 text-[8px] tracking-[0.25em] text-white/30">
          © 2026 AIMAN ZHAFLY. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </main>
  );
}
