import { projects, siteConfig } from "@/lib/data";

export const dynamic = "force-static";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return new Response(null, { status: 404 });

  const links = project.resources.map((file) => {
    const url = new URL(file.url, "https://leningoud.netlify.app");
    return `- [${file.title}](${url}) (${file.format})`;
  });
  if (project.source) links.push(`- [Source code](${project.source})`);
  if (project.demo) links.push(`- [Live demo](${project.demo})`);
  if (project.videoUrl) links.push(`- [Video walkthrough](${project.videoUrl})`);
  const sections = [
    `# ${project.title}`, `${siteConfig.name} · ${project.category} · ${project.role}`,
    project.summary, "## Problem", project.problem, "## Approach", project.solution,
    "## Results", project.results, "## Architecture",
    project.architecture.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    "## Technologies", project.stack.join(", "),
  ];
  if (links.length) sections.push("## Project resources", links.join("\n"));
  return new Response(sections.join("\n\n") + "\n", {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
