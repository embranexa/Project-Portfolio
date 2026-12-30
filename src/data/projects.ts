export interface Project {
  slug: string; // page URL: /projects/<slug>
  title: string;
  year: string;
  summary: string;
  body: string[]; // one string per paragraph
  tools: string[];
  image?: string; // file in public/, e.g. '/project-one.jpg'
  link?: string; // live site, video or repo
}

export const projects: Project[] = [
  {
    slug: 'project-one',
    title: 'Project One',
    year: 'Year',
    summary: 'Short description.',
    body: ['What it is and why you made it.', 'How it works and what you did.'],
    tools: ['Tool', 'Tool'],
  },
  {
    slug: 'project-two',
    title: 'Project Two',
    year: 'Year',
    summary: 'Short description.',
    body: ['What it is and why you made it.', 'How it works and what you did.'],
    tools: ['Tool', 'Tool'],
  },
  {
    slug: 'project-three',
    title: 'Project Three',
    year: 'Year',
    summary: 'Short description.',
    body: ['What it is and why you made it.', 'How it works and what you did.'],
    tools: ['Tool', 'Tool'],
  },
];
