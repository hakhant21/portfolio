import type { Experience } from '@/types/portfolio'

export default function ExperienceTimeline({ experiences, compact = false }: { experiences: Experience[]; compact?: boolean }) {
  const visible = compact ? experiences.slice(0, 3) : experiences
  if (!visible.length) return <p className="experience-empty">Experience history will appear here once it’s added to the database.</p>
  return (
    <div className="experience-timeline">
      {visible.map((experience) => <article className="experience-entry" key={experience.id}>
        <div className="experience-period">{experience.period}{experience.current && <span className="current-badge">Current</span>}</div>
        <div className="experience-content"><p className="experience-company">{experience.company}</p><h3>{experience.role}</h3><p className="experience-summary">{experience.summary}</p>{!compact && experience.highlights.length > 0 && <ul>{experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>}<div className="experience-skill-tags">{experience.skills.slice(0, compact ? 4 : 8).map((skill) => <span key={skill}>{skill}</span>)}</div></div>
      </article>)}
    </div>
  )
}
