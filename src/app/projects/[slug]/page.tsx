"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import type { Project } from "@/types/project";

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params.slug) return;
    fetch(`/api/projects/${encodeURIComponent(params.slug)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("This project could not be found.");
        const result = (await response.json()) as { project: Project };
        setProject(result.project);
      })
      .catch((reason: unknown) =>
        setError(
          reason instanceof Error
            ? reason.message
            : "This project could not be found.",
        ),
      )
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading)
    return <div className="detail-state page-width">Loading project…</div>;
  if (error || !project)
    return (
      <div className="detail-state page-width">
        <p className="eyebrow">Not found</p>
        <h1>{error || "Project unavailable."}</h1>
        <Link className="quiet-link" href="/projects">
          <FiArrowLeft /> Back to the archive
        </Link>
      </div>
    );

  return (
    <article className="project-detail page-width">
      <Link className="back-link" href="/projects">
        <FiArrowLeft /> Project archive
      </Link>
      <header className="detail-heading">
        <p className="eyebrow">{project.category}</p>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
      </header>
      <div className="detail-image">
        <Image src={project.image} alt={project.title} fill sizes="100vw" unoptimized />
      </div>
      <div className="detail-body">
        <div>
          <p className="eyebrow">The approach</p>
          <p className="detail-description">{project.description}</p>
        </div>
        <aside>
          <p className="eyebrow">Built with</p>
          <div className="technology-line">
            {project.technologies.map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>
          {project.liveUrl && (
            <a
              className="detail-external"
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer">
              Visit project <FiArrowUpRight />
            </a>
          )}
          {project.sourceUrl && (
            <a
              className="detail-external"
              href={project.sourceUrl}
              target="_blank"
              rel="noreferrer">
              View source <FiArrowUpRight />
            </a>
          )}
        </aside>
      </div>
    </article>
  );
}
