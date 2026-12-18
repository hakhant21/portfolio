'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { FiArrowDownRight, FiArrowUpRight, FiArrowRight } from 'react-icons/fi'
import SkillNetwork from '@/components/SkillNetwork'
import ExperienceTimeline from '@/components/ExperienceTimeline'
import DeployScene from '@/components/DeployScene'
import type { Project } from '@/types/project'
import type { PortfolioData } from '@/types/portfolio'

const emptyPortfolio: PortfolioData = { skills: [], experiences: [] }

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioData>(emptyPortfolio)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetch('/api/projects'), fetch('/api/portfolio')])
      .then(async ([projectResponse, portfolioResponse]) => {
        if (!projectResponse.ok || !portfolioResponse.ok) throw new Error('Portfolio data is unavailable right now.')
        const [projectData, portfolioData] = await Promise.all([projectResponse.json(), portfolioResponse.json()]) as [{ projects: Project[] }, PortfolioData]
        setProjects(projectData.projects)
        setPortfolio(portfolioData)
      })
      .catch(() => setError('Portfolio data could not be loaded. Check that the database is set up.'))
      .finally(() => setLoading(false))
  }, [])

  const featured = useMemo(() => projects.find((project) => project.featured) ?? projects[0], [projects])
  const latest = useMemo(() => projects.filter((project) => project.id !== featured?.id).slice(0, 3), [projects, featured])

  return (
    <div className="home-page">
      <section className="hero-section page-width">
        <div className="hero-copy">
          <p className="eyebrow">Backend engineering · Yangon, Myanmar</p>
          <h1>From code<br />to <em>production.</em></h1>
          <p className="hero-intro">I build APIs, backend platforms, and connected products that keep working when the real world gets complicated.</p>
          <div className="hero-buttons"><Link href="/projects" className="button-bright">See selected work <FiArrowUpRight /></Link><Link href="/contact" className="quiet-link">Start a project <FiArrowRight /></Link></div>
          <div className="hero-footnote">Laravel <span className="footnote-rule" /> APIs <span className="footnote-rule" /> IoT & cloud systems</div>
        </div>
        <div className="hero-art deploy-art" role="img" aria-label="3D animation showing code moving through an API and container into deployment">
          <div className="deploy-art-top"><span>One path, from code to cloud</span><span>BUILD / SHIP</span></div>
          <DeployScene />
          <div className="deploy-art-bottom"><span>CODE</span><i /><span>API</span><i /><span>CONTAINER</span><i /><span>DEPLOY</span></div>
        </div>
        <a className="scroll-hint" href="#skill-network"><FiArrowDownRight /> Explore skills & experience</a>
      </section>

      <section className="network-section page-width" id="skill-network">
        <div className="section-head"><div><p className="eyebrow">Skills in context</p><h2>Connected by<br />the work.</h2></div><p className="section-intro">Each line connects skills used in one role. Select a node to see the work behind it. Scroll the skill list below to explore more.</p></div>
        {loading && <div className="project-loading" role="status">Loading skills and work history…</div>}
        {error && <div className="api-message" role="alert">{error}</div>}
        {!loading && !error && <SkillNetwork skills={portfolio.skills} experiences={portfolio.experiences} />}
      </section>

      <section className="featured-section page-width" id="selected-work">
        <div className="section-head"><div><p className="eyebrow">Selected work</p><h2>Built for<br />the real world.</h2></div><Link className="section-link" href="/projects">Browse the full archive <FiArrowUpRight /></Link></div>
        {loading && <div className="project-loading" role="status">Connecting to the project archive…</div>}
        {!loading && error && <div className="api-message" role="alert">{error}</div>}
        {!loading && !error && !featured && <div className="api-message">No published projects yet. Add projects with Prisma Studio.</div>}
        {featured && <Link href={`/projects/${featured.slug}`} className="feature-project"><div className="feature-image"><Image src={featured.image} alt={featured.title} fill sizes="(max-width: 650px) 100vw, 55vw" unoptimized /><span className="feature-index">FEATURED / {featured.category}</span><span className="feature-image-arrow"><FiArrowUpRight /></span></div><div className="feature-details"><p className="eyebrow">{featured.category}</p><h3>{featured.title}</h3><p>{featured.summary}</p>{featured.technologies.length > 0 && <div className="technology-line">{featured.technologies.slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}</div>}<span className="feature-cta">Read the story <FiArrowUpRight /></span></div></Link>}
        {!!latest.length && <div className="project-rail">{latest.map((project, index) => <Link className="rail-project" key={project.id} href={`/projects/${project.slug}`}><span className="rail-number">{String(index + 2).padStart(2, '0')}</span><span className="rail-info"><span>{project.category}</span><strong>{project.title}</strong><small>{project.summary}</small></span><FiArrowUpRight className="rail-arrow" /></Link>)}</div>}
      </section>

      <section className="experience-home page-width" id="experience"><div className="section-head"><div><p className="eyebrow">Where the work happened</p><h2>Experience,<br />in sequence.</h2></div><Link className="section-link" href="/about#experience">Full experience <FiArrowUpRight /></Link></div>{loading ? <div className="project-loading">Loading experience…</div> : <ExperienceTimeline experiences={portfolio.experiences} compact />}</section>

      <section className="principles-section page-width"><div><p className="eyebrow">What I care about</p><h2>Complexity on my side.<br /><span>Clarity on yours.</span></h2></div><div className="principle-copy"><p>Thoughtful software starts beneath the surface. I work across APIs, cloud infrastructure, and connected devices to make the visible product feel simple and dependable.</p><Link className="quiet-link" href="/about">A little more about me <FiArrowUpRight /></Link></div></section>
      <section className="contact-strip page-width"><div><p className="eyebrow">Have a worthwhile challenge?</p><h2>Let’s build it<br />with care.</h2></div><Link href="/contact" className="contact-orbit" aria-label="Contact Htet Aung Khant"><FiArrowUpRight /></Link></section>
    </div>
  )
}
