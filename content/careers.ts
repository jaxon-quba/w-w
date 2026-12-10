import type { Provenance, Role } from './types'

export const provenance: Provenance = {
  status: 'carried',
  source: 'https://ybxlabs.com/careers',
  note: 'The open roles, carried over. When a role is filled, remove it here and remove its description from content/role-bodies.ts.',
}

/** The open roles. The full description of each is in content/role-bodies.ts, under the same slug. */
export const roles: Role[] = [
  {
    slug: "technical-business-development-manager",
    title: "Technical Business Development Manager (TBDM)",
    department: "Sales & Strategic Partnerships",
    location: "Remote",
    employmentType: "Contract",
    experience: "4-7 years",
    summary: "As our Technical Business Development Manager, you will serve as the critical bridge between our engineering capabilities and our enterprise clients' business needs.",
  },
  {
    slug: "founders-office",
    title: "Founder's Office",
    department: "Operations & strategy",
    location: "Remote",
    employmentType: "Full-time",
    experience: "3-5 years",
    summary: "Operating out of the Founder's Office, you will act as a strategic partner and force multiplier for the CEO.",
  },
  {
    slug: "ai-ml-engineer",
    title: "AI/ML Engineer",
    department: "AI & Research",
    location: "Remote",
    employmentType: "Full-time",
    experience: "2-5 years",
    summary: "Join our AI team to build, fine-tune, and deploy large language models and ML pipelines that power FlavorGPT and other AI products.",
  },
  {
    slug: "senior-full-stack-engineer",
    title: "Senior Full-Stack Engineer",
    department: "Engineering",
    location: "Remote",
    employmentType: "Full-time",
    experience: "4-7 years",
    summary: "We are looking for a Senior Full-Stack Engineer to help build and scale our core products.",
  },
  {
    slug: "business-development-intern",
    title: "Business Development Intern",
    department: "Sales & Strategic Partnerships",
    location: "Remote",
    employmentType: "Full-time",
    experience: "2 Years",
    summary: "The Business Development Intern role is designed for a highly motivated individual looking to build a foundation in enterprise tech sales.",
  },
  {
    slug: "ui-ux-design-intern",
    title: "UI/UX Design Intern",
    department: "Design",
    location: "Remote",
    employmentType: "Internship",
    experience: "0-1 years",
    summary: "We are looking for a UI/UX Design Intern who is passionate about creating beautiful and intuitive interfaces.",
  },
]
