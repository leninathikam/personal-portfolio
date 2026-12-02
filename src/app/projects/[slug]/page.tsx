import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download, FileText } from "lucide-react";
import { projects, siteConfig } from "@/lib/data";
import PrintButton from "./print-button";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} — ${siteConfig.name}`,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
  };
}

export default async function CaseStudy({ params }: PageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <main className="case-study mx-auto max-w-5xl px-6 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/#projects" className="folio-inline text-sm text-text-secondary"><ArrowLeft size={15} /> Project library</Link>
        <PrintButton slug={slug} />
      </div>
      <header className="mt-10 border-b border-border pb-7">
        <p className="folio-label text-accent">{project.category} · {project.role}</p>
        <h1 className="folio-heading mt-4 max-w-3xl">{project.title}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-text-secondary">{project.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.metrics.map((metric) => <li className="rounded border border-border px-2.5 py-1 text-xs" key={metric}>{metric}</li>)}
        </ul>
      </header>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-[12rem_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-2 border-b border-border pb-5 text-sm md:sticky md:top-8 md:flex-col md:border-0 print:hidden">
          <span className="folio-label w-full text-text-secondary">On this page</span>
          <a href="#overview">Overview</a><a href="#architecture">Architecture</a><a href="#documents">Project files</a>
        </nav>
        <div className="space-y-9">
          <section id="overview">
            <h2>Overview</h2>
            <dl className="mt-4 space-y-4">
              {[["Problem", project.problem], ["Approach", project.solution], ["Results", project.results]].map(([label, value]) =>
                <div key={label}><dt className="font-semibold">{label}</dt><dd className="mt-1 leading-relaxed text-text-secondary">{value}</dd></div>)}
            </dl>
          </section>
          <section id="architecture">
            <h2>Architecture</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-6 text-text-secondary marker:font-mono marker:text-accent">
              {project.architecture.map((step) => <li key={step} className="pl-2">{step}</li>)}
            </ol>
            <p className="mt-4 font-mono text-xs leading-relaxed text-text-secondary">{project.stack.join(" · ")}</p>
          </section>
          <section id="documents">
            <h2>Project files</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {project.resources.map((file) =>
                <li key={file.url} className="flex items-center gap-3"><a className="file-row flex-1" href={file.url}>
                  <FileText size={17} /><span>{file.title}</span><small>{file.format}</small><ArrowUpRight size={15} />
                </a>
                  {file.format === "PDF" && <a className="folio-button print:hidden" href={file.url} download aria-label={`Download ${project.title} report as PDF`}><Download size={15} /> PDF</a>}
                </li>)}
              <li><a href={`/projects/${slug}/brief.md`} download={`${slug}-brief.md`} className="file-row">
                <FileText size={17} /><span>Download project brief</span><small>Markdown</small><Download size={15} />
              </a></li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3 print:hidden">
              {project.source && <a className="folio-button" href={project.source}>View source <ArrowUpRight size={15} /></a>}
              {project.demo && <a className="folio-button primary" href={project.demo}>Open demo <ArrowUpRight size={15} /></a>}
              {project.videoUrl && <a className="folio-button" href={project.videoUrl}>Watch walkthrough <ArrowUpRight size={15} /></a>}
            </div>
          </section>
        </div>
      </div>
      <footer className="mt-12 flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-sm text-text-secondary">
        <span>{siteConfig.name}</span><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
      </footer>
    </main>
  );
}
