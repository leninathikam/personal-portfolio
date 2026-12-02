import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Download, Mail } from "lucide-react";
import { projects, siteConfig } from "@/lib/data";
import { GitHubIcon, LinkedInIcon } from "./icons";

export default function Hero() {
  const twin = projects.find((project) => project.slug === "ai-digital-twin")!;

  return (
    <section id="home" className="hero-shell px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-12 py-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20 lg:py-20">
        <div>
          <p className="folio-label flex items-center gap-2 text-text-secondary">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Open to work
          </p>
          <h1 className="hero-name mt-6">Lenin Goud<br /><em>Athikam.</em></h1>
          <p className="mt-6 text-xl font-semibold tracking-tight sm:text-2xl">{siteConfig.title}</p>
          <p className="mt-3 max-w-lg leading-relaxed text-text-secondary">
            I build research agents, recommendation systems, and the data pipelines behind them.
            I hold an MS in Data Science from Michigan Tech.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className="folio-button primary" href="#projects">Explore projects <ArrowDown size={16} /></a>
            <a className="folio-button" href={siteConfig.resumeUrl} download>Résumé <Download size={15} /></a>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-text-secondary">
            <a className="folio-inline" href={siteConfig.github}><GitHubIcon width={15} height={15} /> GitHub</a>
            <a className="folio-inline" href={siteConfig.linkedin}><LinkedInIcon width={15} height={15} /> LinkedIn</a>
            <a className="folio-inline" href={`mailto:${siteConfig.email}`}><Mail size={15} /> Email</a>
          </div>
        </div>

        <Link href={`/projects/${twin.slug}`} className="twin-cover group" aria-label={`Read the case study for ${twin.title}`}>
          <div className="twin-illustration">
            <span className="folio-label absolute top-5 left-5 z-10">Featured project</span>
            <Image src="/digital-twin.webp" alt="" width={580} height={774} priority />
            <span className="twin-crosshair" aria-hidden="true">+</span>
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div><p className="folio-label text-text-secondary">{twin.category}</p><h2 className="mt-1 text-xl font-semibold">AI-powered digital twin</h2></div>
            <ArrowUpRight size={22} className="text-accent transition-transform group-hover:-translate-y-1" />
          </div>
        </Link>
      </div>
      <div className="hero-facts mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-2 border-t border-border py-4">
        <span>{siteConfig.location}</span>
        <span>MS · Michigan Technological University</span>
        <a className="folio-inline" href="#projects">{projects.length} project case studies <ArrowDown size={12} /></a>
      </div>
    </section>
  );
}
