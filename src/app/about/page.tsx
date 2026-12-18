'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
import ExperienceTimeline from '@/components/ExperienceTimeline'
import SkillNetwork from '@/components/SkillNetwork'
import type { PortfolioData } from '@/types/portfolio'

export default function AboutPage() {
  const [portfolio, setPortfolio] = useState<PortfolioData>({ skills: [], experiences: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/portfolio', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load experience and skills.')
        setPortfolio(await response.json() as PortfolioData)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load the portfolio data.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <article className="about-page page-width">
      <header className="about-heading"><p className="eyebrow">A little context</p><h1>Curiosity, with<br /><span>a practical streak.</span></h1><p>I’m Htet Aung Khant, a backend engineer working where software meets operations—APIs, data, cloud infrastructure, and connected devices.</p></header>
      <section className="about-story"><div><p className="eyebrow">My point of view</p><h2>The best systems<br />make hard things<br /><span>feel simple.</span></h2></div><div className="story-copy"><p>My work spans the parts of a product that users rarely see but always feel: the APIs that hold it together, the data that moves through it, the cloud infrastructure that keeps it running, and the connected devices that bring it into the physical world.</p><p>I care about systems that are dependable under real conditions—clear interfaces, observable services, and infrastructure that operators can reason about. Whether it’s designing an API boundary, modeling data, tuning a deployment, or wiring up a fleet of devices on the edge, I like solving the whole problem, not just the code in the middle.</p><Link className="quiet-link" href="/projects">See a few examples <FiArrowUpRight /></Link></div></section>
      <section className="about-network"><div className="section-head"><div><p className="eyebrow">Skills in context</p><h2>Connected by<br />the work.</h2></div><p className="section-intro">The map is drawn from my experience history. Add roles and skills in Prisma Studio to shape it.</p></div>{error && <p className="api-message">{error}</p>}{loading ? <div className="project-loading">Loading the skill network…</div> : <SkillNetwork skills={portfolio.skills} experiences={portfolio.experiences} />}</section>
      <section className="about-experience" id="experience"><div className="section-head"><div><p className="eyebrow">Work history</p><h2>Experience,<br />in sequence.</h2></div><span className="record-count">{loading ? 'Loading…' : `${portfolio.experiences.length} roles`}</span></div>{error && <p className="api-message">{error}</p>}{loading ? <div className="project-loading">Loading experience…</div> : <ExperienceTimeline experiences={portfolio.experiences} />}</section>
    </article>
  )
}
