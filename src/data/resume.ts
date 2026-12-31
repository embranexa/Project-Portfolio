export interface Entry {
  id: string; // anchor: /resume/#<id>
  title: string;
  org?: string;
  date?: string;
  points: string[];
  links?: { label: string; url: string }[];
}

export interface Group {
  title: string;
  entries: Entry[];
}

export const clearance = 'Active security clearance';

export const education = {
  title: 'B.S. in Data Science, GPA 3.54',
  org: 'University of California, Irvine',
  date: 'July 2024',
};

export const groups: Group[] = [
  {
    title: 'Experience',
    entries: [
      {
        id: 'nswc',
        title: 'Data Scientist',
        org: 'Naval Surface Warfare Center, Corona Division',
        date: 'Jan 2025 – Present',
        points: [
          'Build dashboards that show the financial health of the naval supply chain and help improve ship construction.',
          'Engineer predictive data pipelines for shipyard labor, using Earned Value Management techniques.',
          'Brief senior officers on findings and on ways to improve the supply of parts and spares.',
          'Support cloud migration, systems administration and workflow automation.',
          'Completed shipyard rotations to study shop-floor operations.',
        ],
      },
      {
        id: 'lineage',
        title: 'Data Science Intern',
        org: 'Lineage Logistics',
        date: 'July – Aug 2024',
        points: [
          'Developed a proof-of-concept algorithm to evaluate the energy efficiency of warehouse refrigeration.',
          'Presented the findings to the company’s data science team.',
        ],
      },
      {
        id: 'seraph',
        title: 'Externship Winner',
        org: 'Seraph Manufacturing Excellence Leadership Program',
        date: 'May 2024',
        points: [
          'Assessed an automotive plant in Knoxville, Tennessee with professional consultants.',
          'Selected to present the findings at the program’s banquet in Detroit.',
        ],
        links: [
          { label: 'Program video', url: 'https://www.youtube.com/watch?v=GASD528MeNA' },
          { label: 'About the program', url: 'https://seraphawards.com/student-leadership-program/' },
        ],
      },
      {
        id: 'iac',
        title: 'Program Member',
        org: 'Industrial Assessment Center, UC Irvine',
        date: 'Jan – July 2024',
        points: ['Conducted energy audits for small and medium manufacturers, using metrology equipment and utility data.'],
      },
      {
        id: 'arl',
        title: 'Machine Learning Intern',
        org: 'DEVCOM Army Research Laboratory',
        date: 'June – Sep 2023',
        points: [
          'Built a proof-of-concept online learning pipeline in PyTorch to reduce network overload in distributed systems.',
          'Co-authored the technical report and won the division’s oral presentation symposium.',
        ],
      },
      {
        id: 'xylem',
        title: 'Data Science Micro-Intern',
        org: 'Xylem',
        date: 'Nov – Dec 2022',
        points: ['Built a Python tool with geocoding and Plotly maps to clean and visualize product shipment data.'],
      },
    ],
  },
  {
    title: 'Research',
    entries: [
      {
        id: 'good-vibrations',
        title: 'Signal Processing Researcher',
        org: 'Autonomous Intelligent Cyber-Physical Systems Lab, UC Irvine',
        date: '2023 – 2024',
        points: [
          'Developed an algorithm that classifies ground vehicles from acoustic and seismic signals.',
          'Reached the semi-finals of the Good Vibrations Challenge, hosted by NSIN and the Army Research Laboratory.',
        ],
      },
      {
        id: 'apep',
        title: 'Data Science Researcher',
        org: 'Advanced Power and Energy Program, UC Irvine',
        date: 'Jan – June 2023',
        points: [
          'Scraped electric bus fleet data from a web portal into a SQL database and analyzed its power demand.',
          'Won first place for an oral presentation and second place for a poster at the undergraduate research symposium.',
        ],
      },
      {
        id: 'patterson',
        title: 'Data Science Researcher',
        org: 'Patterson Lab, Materials Research, UC Irvine',
        date: 'May – Dec 2022',
        points: ['Built an image processing pipeline with Fourier transforms to improve electron microscopy analysis.'],
      },
    ],
  },
  {
    title: 'Competitions and leadership',
    entries: [
      {
        id: 'el-segundo',
        title: 'El Segundo Defense Tech Hackathon',
        date: 'Jan 2024',
        points: ['Developed a data fusion algorithm for a multi-modal drone detection device.'],
      },
      {
        id: 'ford',
        title: 'Ford College Network Tech for Social Impact Accelerator',
        date: '2024',
        points: [
          'Researched a sensor and software pipeline that assesses driver distraction.',
          'Interviewed community organizations for customer discovery and pilot opportunities.',
        ],
      },
      {
        id: 'projectx',
        title: 'ProjectX machine learning competition, Team Lead',
        date: 'Sep 2023 – Jan 2024',
        points: ['Led a team through a paper on the computational performance of a new regularization technique, using PyTorch.'],
      },
      {
        id: 'bmes',
        title: 'Biomedical Engineering Society Hackathon, 1st place',
        date: 'March 2023',
        points: ['Turned an industry problem into a startup concept and pitched it to professionals from Medtronic.'],
      },
      {
        id: 'sep',
        title: 'Sigma Eta Pi entrepreneurship society, VP of Technology',
        points: ['Mentored members on their startups, and built and maintained the society’s websites.'],
      },
    ],
  },
  {
    title: 'Projects',
    entries: [
      {
        id: 'embra-nexa',
        title: 'Embra Nexa',
        date: 'In progress',
        points: [
          'A human augmentation suit played as an instrument, built from wearable sensors, computer vision, audio models and a custom control surface.',
          'Designed five two-layer circuit boards, three bench-tested so far, and wrote the ESP32 firmware that streams motion and 16-channel pressure data.',
        ],
        links: [{ label: 'See the project', url: '/projects/embra-nexa/' }],
      },
      {
        id: 'power-station',
        title: 'Camping Power Station',
        points: ['Designed the wiring and fusing for a 2.5 kWh battery system, crimped the cables and assembled it.'],
        links: [{ label: 'See the project', url: '/projects/power-station/' }],
      },
      {
        id: 'adventure-engine',
        title: 'Adventure Engine',
        date: 'In progress',
        points: ['A React and Three.js web app on a FastAPI back end, with 72 API endpoints, 20 database tables and live WebSocket updates.'],
      },
      {
        id: 'golden-road',
        title: 'Golden Road Guild',
        points: ['Built scrapers, ran virtualized and Docker services, and set up CI/CD and cross-platform desktop builds.'],
      },
      {
        id: 'blueprint-forge',
        title: 'Blueprint Forge',
        date: 'July – Sep 2022',
        points: ['A full-stack project management app built with MongoDB, Express, React Native and Node.js.'],
      },
    ],
  },
];

export const publications = [
  {
    authors: 'Freeman J, Dennison M, Hudson R.',
    title: 'Online Learning Approach to Predict Value of Information',
    venue: 'DEVCOM Army Research Laboratory technical report, DTIC, October 2023.',
    url: 'https://doi.org/10.21236/AD1213064',
  },
  {
    authors: 'Hurst PJ, Mulvey JT, Bone RA, Selmani S, Hudson RF, Guan Z, Green JR, Patterson JP.',
    title: 'CryoEM reveals the complex self-assembly of a chemically driven disulfide hydrogel',
    venue: 'Chemical Science, December 2023.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38239701/',
  },
];

export const awards = [
  { title: 'Chancellor’s Award, twice, Undergraduate Research Opportunities Program', date: '2023' },
  { title: 'Research Experience Fellowship, Undergraduate Research Opportunities Program', date: '2023' },
  { title: 'Distinguished Research Fellow, Undergraduate Research Opportunities Program', date: '2022' },
  { title: 'Honors in Information and Computer Sciences', date: '2021 – 2024' },
  { title: 'Regents’ Scholar', date: '2020 – 2024' },
  { title: 'Campuswide Honors Collegium', date: '2020 – 2024' },
  { title: 'Deans’ Honor List', date: '2020 – 2024' },
  { title: 'National AP Scholar', date: '2019' },
];

export const siteVisits = [
  'Naval shipyards',
  'Automotive manufacturing plant',
  'Refrigerated warehouses, including their PLC control panels and process sensors',
  'University power plant',
  'Circuit board fabrication shop',
];
