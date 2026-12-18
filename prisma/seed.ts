import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const projects = [
  {
    slug: 'fuel-intelligence',
    title: 'Fuel intelligence platform',
    summary: 'Live visibility for distributed fuel operations.',
    description: 'A real-time monitoring and management platform that connects field sensors, data pipelines, and operational dashboards. Built to make consumption, inventory, and device health visible as it changes.',
    category: 'Connected systems',
    image: '/images/fuel-platform.svg',
    technologies: ['Laravel', 'Next.js', 'MQTT', 'Redis', 'MySQL', 'Docker'],
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    slug: 'people-operations',
    title: 'People operations suite',
    summary: 'One reliable home for people, teams, and payroll.',
    description: 'A human resources platform covering employee records, organizational structure, attendance, and payroll workflows, with a Laravel backend designed around clear and auditable business rules.',
    category: 'Enterprise software',
    image: '/images/people-ops.svg',
    technologies: ['Laravel', 'MySQL', 'Blade', 'Bootstrap'],
    featured: false,
    published: true,
    sortOrder: 2,
  },
  {
    slug: 'mqtt-toolkit',
    title: 'MQTT toolkit for Laravel',
    summary: 'A clearer bridge between Laravel apps and MQTT brokers.',
    description: 'A reusable developer package for connecting Laravel applications to MQTT brokers, publishing messages, subscribing to topics, and managing connections with an approachable API.',
    category: 'Developer tools',
    image: '/images/mqtt-toolkit.svg',
    technologies: ['PHP', 'Laravel', 'Composer', 'MQTT'],
    featured: false,
    published: true,
    sortOrder: 3,
  },
  {
    slug: 'property-finder',
    title: 'Property finder',
    summary: 'A focused way to discover homes and commercial spaces.',
    description: 'A property discovery experience with useful filters for location, price, property type, and sale or rental status, supported by a structured API and responsive search interface.',
    category: 'Web applications',
    image: '/images/property-finder.svg',
    technologies: ['Next.js', 'Tailwind', 'Node.js', 'MySQL'],
    featured: false,
    published: true,
    sortOrder: 4,
  },
  {
    slug: 'student-services',
    title: 'Student services platform',
    summary: 'A connected workspace for students and educators.',
    description: 'A school management system for organizing student records, classes, and teacher workflows, built to bring everyday academic administration into one dependable place.',
    category: 'Public services',
    image: '/images/student-services.svg',
    technologies: ['Laravel', 'Vue', 'Inertia', 'Tailwind'],
    featured: false,
    published: true,
    sortOrder: 5,
  },
  {
    slug: 'localization-converter',
    title: 'Localization converter',
    summary: 'Small, useful conversion tools for multilingual products.',
    description: 'A lightweight PHP package for converting dates, numbers, and local identity formats between English and Myanmar representations.',
    category: 'Developer tools',
    image: '/images/localization.svg',
    technologies: ['PHP', 'Laravel', 'Composer'],
    featured: false,
    published: true,
    sortOrder: 6,
  },
  {
    slug: 'minipos',
    title: 'MiniPOS',
    summary: 'A point-of-sale experience focused on everyday retail work.',
    description: 'A focused point-of-sale experience for everyday retail work, designed to make the transaction flow clear and efficient.',
    category: 'Commerce systems',
    image: '/images/minipos.svg',
    technologies: [],
    featured: false,
    published: true,
    sortOrder: 7,
  },
  {
    slug: 'ruma-organic',
    title: 'Ruma Organic website',
    summary: 'A web experience for Ruma Organic.',
    description: 'A website for Ruma Organic, designed to give the brand a clear and considered home online.',
    category: 'Web applications',
    image: '/images/ruma-organic.svg',
    technologies: [],
    featured: false,
    published: true,
    sortOrder: 8,
  },
]

const skills = [
  { name: 'Laravel', category: 'Backend', level: 'Expert', summary: 'Building maintainable application backends and business workflows.', sortOrder: 1 },
  { name: 'API design', category: 'Backend', level: 'Expert', summary: 'Designing clear, dependable interfaces for products and integrations.', sortOrder: 2 },
  { name: 'PHP', category: 'Backend', level: 'Expert', summary: 'Application development with a focus on readable, reliable code.', sortOrder: 3 },
  { name: 'MySQL', category: 'Data', level: 'Advanced', summary: 'Modeling and tuning relational data for production systems.', sortOrder: 4 },
  { name: 'Node.js', category: 'Backend', level: 'Advanced', summary: 'Building services and tooling with the JavaScript runtime.', sortOrder: 5 },
  { name: 'Docker', category: 'Infrastructure', level: 'Advanced', summary: 'Packaging services and keeping development environments consistent.', sortOrder: 6 },
  { name: 'MQTT / IoT', category: 'Connected systems', level: 'Advanced', summary: 'Connecting devices, brokers, and real-time application services.', sortOrder: 7 },
  { name: 'Vue.js', category: 'Frontend', level: 'Advanced', summary: 'Creating practical interfaces for operational products.', sortOrder: 8 },
  { name: 'Redis', category: 'Data', level: 'Working knowledge', summary: 'Using caching and message patterns to support responsive services.', sortOrder: 9 },
  { name: 'Cloud infrastructure', category: 'Infrastructure', level: 'Advanced', summary: 'Operating the services and environments behind connected products.', sortOrder: 10 },
].map((skill) => ({ ...skill, published: true }))

const experiences = [
  {
    slug: 'solution-hubs-current',
    role: 'Senior Laravel Developer',
    company: 'Solution Hubs IT Company',
    period: 'Sep 2026 — Present',
    summary: 'Continuing to build and support backend systems and API-driven products.',
    highlights: [],
    skills: ['Laravel', 'API design', 'PHP', 'MySQL'],
    current: true,
    published: true,
    sortOrder: 1,
  },
  {
    slug: 'digital-engineering-tech',
    role: 'Senior Laravel Developer',
    company: 'Digital Engineering Tech Company',
    period: 'Jul 2024 — Sep 2026',
    summary: 'Led backend and cloud work for real-time fuel monitoring and management products.',
    highlights: ['Maintained cloud development for an existing real-time fuel monitoring system.', 'Led cloud infrastructure and backend development for the next-generation platform.'],
    skills: ['Laravel', 'API design', 'PHP', 'MySQL', 'Docker', 'MQTT / IoT', 'Cloud infrastructure', 'Redis'],
    current: false,
    published: true,
    sortOrder: 1,
  },
  {
    slug: 'solution-hubs',
    role: 'Senior Laravel Developer',
    company: 'Solution Hubs IT Company',
    period: 'Oct 2023 — May 2024',
    summary: 'Led backend delivery for public-service booking and registration platforms.',
    highlights: ['Built an online booking system for the Road and Transport Department.', 'Worked on online license registration for maritime and tower telecommunication devices.'],
    skills: ['Laravel', 'API design', 'PHP', 'MySQL'],
    current: false,
    published: true,
    sortOrder: 2,
  },
  {
    slug: 'securelink',
    role: 'Senior Laravel Developer',
    company: 'SecureLink IT Company',
    period: 'Sep 2022 — Oct 2024',
    summary: 'Delivered e-submission, education, and student-management systems.',
    highlights: ['Led FDA and LFDA e-submission platform development.', 'Built student-management and e-learning systems for public-sector teams.'],
    skills: ['Laravel', 'API design', 'PHP', 'MySQL', 'Vue.js'],
    current: false,
    published: true,
    sortOrder: 3,
  },
  {
    slug: 'linn-it-solutions',
    role: 'Junior Laravel Developer',
    company: 'Linn IT Solutions & Services',
    period: 'Feb 2021 — Aug 2022',
    summary: 'Worked across HR management, jewellery management, and customer feedback tools.',
    highlights: ['Developed and maintained an HR management system.', 'Contributed to jewellery management and customer satisfaction API projects.'],
    skills: ['Laravel', 'PHP', 'MySQL', 'API design'],
    current: false,
    published: true,
    sortOrder: 4,
  },
  {
    slug: 'sunflower-it-solutions',
    role: 'Junior Laravel Developer',
    company: 'Sunflower IT Solutions',
    period: 'Jun 2019 — Oct 2020',
    summary: 'Started my professional journey building student-management software.',
    highlights: ['Developed and maintained a student-management system.'],
    skills: ['Laravel', 'PHP', 'MySQL'],
    current: false,
    published: true,
    sortOrder: 5,
  },
]

async function main() {
  for (const project of projects) {
    const { technologies, ...data } = project
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: { ...data, technologies: JSON.stringify(technologies) },
    })
  }
  for (const skill of skills) {
    await prisma.skill.upsert({ where: { name: skill.name }, update: {}, create: skill })
  }
  for (const experience of experiences) {
    const { highlights, skills: experienceSkills, ...data } = experience
    await prisma.experience.upsert({
      where: { slug: experience.slug },
      update: {},
      create: { ...data, highlights: JSON.stringify(highlights), skills: JSON.stringify(experienceSkills) },
    })
  }
  console.log(`Seeded ${projects.length} projects, ${skills.length} skills, and ${experiences.length} experiences.`)
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
