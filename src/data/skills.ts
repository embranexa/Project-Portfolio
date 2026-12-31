export interface Layer {
  id: string;
  title: string;
  skills: string[];
  evidence: { label: string; detail: string; href: string }[];
}

const nexa = (id: string) => `/projects/embra-nexa/#${id}`;
const resume = (id: string) => `/resume/#${id}`;

// Top of the stack first.
export const layers: Layer[] = [
  {
    id: 'people',
    title: 'People and interfaces',
    skills: ['UI/UX', 'Customer interviews', 'Public speaking', 'Technical briefings'],
    evidence: [
      { label: 'Naval Surface Warfare Center', detail: 'Briefing senior officers on supply chain findings', href: resume('nswc') },
      { label: 'Seraph', detail: 'Selected to present a plant assessment', href: resume('seraph') },
      { label: 'Ford accelerator', detail: 'Customer discovery with community groups', href: resume('ford') },
      { label: 'Embra Nexa', detail: 'Gesture controls, performed live', href: nexa('machine-vision') },
    ],
  },
  {
    id: 'ai',
    title: 'AI and machine learning',
    skills: ['PyTorch', 'Online learning', 'Computer vision', 'Audio models', 'Signal classification'],
    evidence: [
      { label: 'Audio decompositor', detail: 'A chain of models that takes songs apart', href: nexa('audio-decompositor') },
      { label: 'Machine vision', detail: 'Real-time hand tracking on stage', href: nexa('machine-vision') },
      { label: 'Army Research Laboratory', detail: 'Online learning to reduce network overload', href: resume('arl') },
      { label: 'Good Vibrations Challenge', detail: 'Classifying vehicles from sound and vibration', href: resume('good-vibrations') },
    ],
  },
  {
    id: 'data',
    title: 'Data',
    skills: ['Python', 'SQL', 'Dashboards', 'Data pipelines', 'Predictive analytics', 'Web scraping'],
    evidence: [
      { label: 'Naval Surface Warfare Center', detail: 'Dashboards and pipelines for ship construction', href: resume('nswc') },
      { label: 'Lineage Logistics', detail: 'Energy efficiency of warehouse refrigeration', href: resume('lineage') },
      { label: 'Advanced Power and Energy Program', detail: 'Power demand of an electric bus fleet', href: resume('apep') },
    ],
  },
  {
    id: 'software',
    title: 'Software',
    skills: ['React', 'Three.js', 'FastAPI', 'Docker', 'CI/CD', 'Cloud migration', 'GLSL'],
    evidence: [
      { label: 'Adventure Engine', detail: '3D web app with a 72-endpoint API', href: resume('adventure-engine') },
      { label: 'Golden Road Guild', detail: 'Scrapers, Docker services and desktop builds', href: resume('golden-road') },
      { label: 'Audio decompositor', detail: 'Modular pipeline with a dry-run mode', href: nexa('audio-decompositor') },
    ],
  },
  {
    id: 'embedded',
    title: 'Embedded and systems integration',
    skills: ['C/C++', 'ESP32', 'FreeRTOS', 'I2C', 'Linux', 'Latency tuning'],
    evidence: [
      { label: 'Step sensor', detail: 'Firmware for motion and pressure sensing', href: nexa('step-sensor') },
      { label: 'Live performance system', detail: 'Sensors, vision, music and visuals running together', href: nexa('live-system') },
      { label: 'El Segundo hackathon', detail: 'Data fusion for drone detection', href: resume('el-segundo') },
    ],
  },
  {
    id: 'electrical',
    title: 'Electrical',
    skills: ['KiCad', 'Board bring-up', 'Soldering', 'Crimping', 'Fault finding', 'Power wiring'],
    evidence: [
      { label: 'Step sensor', detail: 'From hand wiring to custom circuit boards', href: nexa('step-sensor') },
      { label: 'Camping Power Station', detail: 'Wiring and fusing for 2.5 kWh', href: '/projects/power-station/' },
    ],
  },
  {
    id: 'mechanical',
    title: 'Mechanical',
    skills: ['CAD in build123d', '3D printing', 'Panel fabrication', 'Hand drilling', 'Assembly'],
    evidence: [
      { label: 'Cyberdeck', detail: 'Folding console with printed rails and hinges', href: nexa('cyberdeck') },
      { label: 'Seraph', detail: 'Assessing an automotive plant', href: resume('seraph') },
      { label: 'Industrial Assessment Center', detail: 'Energy audits at manufacturers', href: resume('iac') },
    ],
  },
];
