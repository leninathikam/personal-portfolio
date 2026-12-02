"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronDown, Search, X } from "lucide-react";
import { projects, type Project } from "@/lib/data";
import { trackEvent } from "@/lib/analytics";
import { TECH_FILTER_EVENT } from "./skills";

const categories = ["All", ...new Set(projects.map((project) => project.category))];

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function ProjectCard({ project }: { project: Project }) {
  const path = `/projects/${project.slug}`;
  return (
    <article className="project-card flex flex-col rounded-xl border border-border bg-surface p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="folio-label text-accent">{project.category}</span>
        {project.featured && <span className="text-xs text-text-secondary">Featured</span>}
      </div>
      <h3 className="mt-4 text-2xl font-semibold tracking-tight"><Link href={path}>{project.title}</Link></h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-text-secondary">{project.summary}</p>
      <p className="mt-4 font-mono text-xs leading-relaxed text-text-secondary">{project.stack.join(" · ")}</p>
      <details className="mt-5 border-t border-border pt-3" onToggle={(event) => {
        if (event.currentTarget.open) trackEvent("project_expand", { project: project.slug });
      }}>
        <summary className="flex cursor-pointer items-center justify-between py-1 text-sm font-medium">Project overview <ChevronDown aria-hidden="true" size={15} /></summary>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{project.problem}</p>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{project.results}</p>
      </details>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link href={path} onClick={() => trackEvent("project_one_pager_click", { project: project.slug })} className="folio-inline font-semibold text-accent"><BookOpen size={15} /> Case study</Link>
        {project.resources.length > 0 && <Link href={`${path}#documents`} className="folio-inline text-text-secondary">Project files <ArrowUpRight size={14} /></Link>}
        {project.source && <a href={project.source} onClick={() => trackEvent("project_github_click", { project: project.slug })} className="folio-inline text-text-secondary">Source <ArrowUpRight size={14} /></a>}
        {project.demo && <a href={project.demo} onClick={() => trackEvent("project_demo_click", { project: project.slug })} className="folio-inline text-text-secondary">Demo <ArrowUpRight size={14} /></a>}
      </div>
    </article>
  );
}

export default function Projects() {
  const [category, setCategory] = useState("All");
  const [skill, setSkill] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    function filterBySkill(event: Event) {
      setCategory("All");
      setQuery("");
      setSkill((event as CustomEvent<string>).detail);
    }
    window.addEventListener(TECH_FILTER_EVENT, filterBySkill);
    return () => window.removeEventListener(TECH_FILTER_EVENT, filterBySkill);
  }, []);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = projects.filter((project) => {
    const searchable = [project.title, project.summary, project.category, ...project.stack,
      ...project.resources.flatMap((item) => [item.title, item.format])].join(" ").toLowerCase();
    return (category === "All" || category === project.category)
      && (!skill || project.stack.some((name) => normalize(name).includes(normalize(skill)) || normalize(skill).includes(normalize(name))))
      && words.every((word) => searchable.includes(word));
  });

  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div><h2 className="folio-heading">Project library</h2>
          <p className="mt-2 text-text-secondary">Case studies, architecture notes, and files from my projects.</p></div>
        <label className="flex w-full items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 sm:w-72">
          <Search size={16} className="text-text-secondary" />
          <input type="search" aria-label="Search projects and files" placeholder="Search projects and files" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm" />
        </label>
      </div>
      <div className="mt-7 flex flex-wrap gap-2">
        {categories.map((name) => <button key={name} type="button" aria-pressed={category === name && !skill}
          className="library-filter" onClick={() => { setCategory(name); setSkill(""); }}>{name}</button>)}
        {skill && <button className="library-filter inline-flex items-center gap-2" aria-label={`Clear skill filter: ${skill}`} onClick={() => setSkill("")}>{skill} <X size={13} /></button>}
      </div>
      <p role="status" className="my-4 text-xs text-text-secondary">{filtered.length} {filtered.length === 1 ? "project" : "projects"}</p>
      {filtered.length ? <div className="grid items-start gap-4 md:grid-cols-2">{filtered.map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
        : <div className="rounded-lg border border-border p-6"><p>No projects match these filters.</p><button className="mt-2 text-sm font-semibold text-accent" onClick={() => { setSkill(""); setCategory("All"); setQuery(""); }}>Clear filters</button></div>}
    </section>
  );
}
