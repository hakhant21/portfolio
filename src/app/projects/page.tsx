"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FiArrowUpRight, FiSearch } from "react-icons/fi";
import type { Project } from "@/types/project";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/projects")
      .then(async (response) => {
        if (!response.ok)
          throw new Error("The project archive is unavailable.");
        const data = (await response.json()) as { projects: Project[] };
        setProjects(data.projects);
      })
      .catch((reason: unknown) =>
        setError(
          reason instanceof Error ? reason.message : "Could not load projects.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(projects.map((project) => project.category))],
    [projects],
  );
  const visible = useMemo(
    () =>
      projects.filter((project) => {
        const matchesText =
          `${project.title} ${project.summary} ${project.description} ${project.technologies.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase());
        return (
          matchesText && (category === "All" || project.category === category)
        );
      }),
    [category, projects, query],
  );

  return (
    <section className="archive page-width">
      <header className="archive-head">
        <p className="eyebrow">The project archive</p>
        <h1>
          Ideas made
          <br />
          <span>operational.</span>
        </h1>
        <p>
          A selection of products, platforms, and tools—built to do their job in
          the real world.
        </p>
      </header>
      <div className="archive-controls">
        <label className="archive-search">
          <FiSearch />
          <span className="sr-only">Search projects</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the archive"
          />
        </label>
        <div
          className="category-filters"
          aria-label="Filter projects by category">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={
                category === item ? "category-chip selected" : "category-chip"
              }
              onClick={() => setCategory(item)}
              aria-pressed={category === item}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <p className="archive-count">
        {loading
          ? "Loading portfolio data…"
          : `${visible.length} ${visible.length === 1 ? "project" : "projects"} in the archive`}
      </p>
      {error && (
        <p className="api-message" role="alert">
          {error}
        </p>
      )}
      <div className="archive-grid">
        {visible.map((project, index) => (
          <article
            className="archive-card"
            key={project.id}
            style={{ "--card-order": index } as React.CSSProperties}>
            <Link
              className="archive-card-image"
              href={`/projects/${project.slug}`}>
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(max-width: 650px) 100vw, 50vw"
                unoptimized
              />
              <span>{project.category}</span>
              <i>
                <FiArrowUpRight />
              </i>
            </Link>
            <div className="archive-card-copy">
              <p className="eyebrow">
                {project.featured ? "Featured work" : project.category}
              </p>
              <h2>
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
              </h2>
              <p>{project.summary}</p>
              <div className="technology-line">
                {project.technologies.slice(0, 4).map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
      {!loading && !error && visible.length === 0 && (
        <div className="empty-archive">
          <h2>Nothing in this orbit.</h2>
          <p>Try a different search or category.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}>
            Clear filters <FiArrowUpRight />
          </button>
        </div>
      )}
    </section>
  );
}
