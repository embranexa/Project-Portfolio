import type { ImageMetadata } from 'astro';
import v3Workbench from '../assets/step sensor/v3/workbench.jpg';
import bench from '../assets/step sensor/v3/2026-12-20-17-39-22-097.jpg';
import delivery from '../assets/step sensor/v3/2026-12-19-16-29-52-610.jpg';
import v3CaseBattery from '../assets/step sensor/v3/enclosure-battery.jpg';
import v3CaseOpen from '../assets/step sensor/v3/enclosure-open.jpg';
import v3CaseClosed from '../assets/step sensor/v3/enclosure-closed.jpg';
import v1Sketch from '../assets/step sensor/v1/1.jpg';
import v1Bench from '../assets/step sensor/v1/2.jpg';
import v1Wiring from '../assets/step sensor/v1/3.jpg';
import v2Worn from '../assets/step sensor/v2/1.jpg';
import v2Parts from '../assets/step sensor/v2/2.jpg';
import v2Solder from '../assets/step sensor/v2/3.jpg';
import v2Socks from '../assets/step sensor/v2/socks-upgraded.jpg';
import v2Enclosure from '../assets/step sensor/v2/enclosure.jpg';
import v2Video from '../assets/step sensor/v2/output.mp4';
import imuPrototype from '../assets/imu/prototype.jpg';
import stage from '../assets/machine vision/Screenshot from 2026-12-30 12-27-43.png';
import deckOpen from '../assets/cyberdeck/2026-12-19-16-01-21-325.jpg';
import deckEarly from '../assets/cyberdeck/2026-12-06-19-19-00-655.jpg';
import pc from '../assets/cyberdeck/SFF PC build.jpg';
import network from '../assets/embra nexa/2026-09-17-23-33-18-407.jpg';
import rig from '../assets/embra nexa/2026-09-04-20-50-20-175.jpg';
import powerBench from '../assets/power station/2026-09-01-22-53-03-217.jpg';
import powerLayout from '../assets/power station/2026-07-08-22-33-15-294.jpg';
import powerInverter from '../assets/power station/2026-07-06-00-13-11-524.jpg';
import separation from '../assets/audio decompositor/separation.png';
import hubPoster from '../assets/models/unit_hub.webp';
import podPoster from '../assets/models/unit_pod.webp';

export interface Photo {
  src: ImageMetadata;
  alt: string;
  caption?: string;
}

export interface Model {
  src: string; // GLB in public/models/
  poster: ImageMetadata;
  title: string;
  caption: string;
}

export interface Media {
  photos?: Photo[];
  video?: { src: string; caption: string };
  models?: Model[];
  links?: { label: string; url: string }[];
}

export interface Generation extends Media {
  id: string; // anchor: /projects/<slug>/#<id>
  title: string;
  body: string[];
  skills: string[];
  pros: string[];
  cons: string[];
  story?: { title: string; intro: string; steps: { title: string; detail: string }[] };
}

export interface Section extends Media {
  id: string; // anchor: /projects/<slug>/#<id>
  title: string;
  skills: string[];
  cover: Photo; // tile on the home page
  body: string[];
  steps?: { title: string; detail: string }[];
  exploded?: { title: string; detail: string }[]; // steps of the cyberdeck's 3D view
  generations?: Generation[]; // successive versions, oldest first
}

export interface Project {
  slug: string; // page URL: /projects/<slug>/
  title: string;
  date?: string; // e.g. '2024' or 'In progress'
  summary: string;
  body: string[]; // one string per paragraph
  tools: string[];
  photos?: Photo[]; // the first one is also the thumbnail on the home page
  sections?: Section[];
}

const instagram = (path: string) => `https://www.instagram.com/embranexa/${path}/`;

// The first project is featured on the home page.
export const projects: Project[] = [
  {
    slug: 'embra-nexa',
    title: 'Embra Nexa',
    date: 'In progress',
    summary: 'An instrument played with the whole body, using wearable sensors, computer vision, audio models and a custom control surface.',
    body: [
      'Embra Nexa turns movement into control signals for live sound and visuals. I’m taking it from zero to one on my own, designing and building every layer: circuit boards, firmware, enclosures, vision and audio software, and the system that ties them together on stage.',
      'The use is artistic, but the engineering problems are general ones: reliable sensing on a moving body, low latency, and hardware that survives being worn and carried.',
    ],
    tools: ['ESP32', 'C', 'FreeRTOS', 'KiCad', 'build123d', 'Python', 'MediaPipe', 'Demucs', 'TouchDesigner', 'Linux'],
    sections: [
      {
        id: 'step-sensor',
        title: 'Step sensor',
        skills: ['Circuit board design', 'Electrical assembly', 'Embedded firmware'],
        cover: { src: bench, alt: 'Hub and pod boards on a desk, connected to a clear pressure insole' },
        body: [
          'A wearable sensor that reads how the foot meets the ground. I’ve built three versions, and each one fixed problems from the last and taught me a new way to build. The firmware is written in C and C++ with ESP-IDF and FreeRTOS.',
        ],
        generations: [
          {
            id: 'step-sensor-v1',
            title: 'Version 1: hand-wired',
            body: ['Off-the-shelf modules joined by cables I made myself. A small battery and voltage booster power an ESP32, which reads a pressure sensor.'],
            skills: ['Wire stripping', 'Crimping connectors', 'Soldering', 'Drawing a wiring diagram'],
            pros: ['Every module unplugs, so parts are easy to swap', 'Quick to change, with no board to design'],
            cons: ['Many loose wires and connectors, each a possible failure', 'Nothing to hold it on the body'],
            photos: [
              { src: v1Wiring, alt: 'Small battery, voltage booster and microcontroller joined by crimped connectors', caption: 'Finished wiring, powered on' },
              { src: v1Sketch, alt: 'Pencil wiring diagram on lined paper', caption: 'Wiring sketch' },
              { src: v1Bench, alt: 'Folding table with a soldering iron, wire strippers, a crimping tool and small wired modules', caption: 'Tools and wired modules on the workbench' },
            ],
            links: [{ label: 'Step sensor, version 1', url: instagram('p/DYGnRT-Gyo9') }],
          },
          {
            id: 'step-sensor-v2',
            title: 'Version 2: perfboard and sock',
            body: [
              'The first version I could wear. The ESP32 moved onto a soldered perfboard strapped to the leg, and two pressure pads were sewn onto a sock, under the heel and the ball of the foot.',
              'I then upgraded it. The pads are sealed with TPU, a flexible plastic that holds them in place and keeps water out. Metal snaps connect the wiring to the sock, and a hinged 3D printed case houses the electronics.',
            ],
            skills: ['Perfboard layout', 'Point-to-point soldering', 'Sewing sensors into clothing', 'Waterproofing with TPU', '3D printing an enclosure'],
            pros: ['Wearable, so I could test it with real steps', 'Soldered joints replaced much of the loose wiring', 'Snaps let the sock detach from the electronics'],
            cons: ['Only two pressure areas', 'Bulky, with separate battery, booster and controller modules', 'Slow to build a second one by hand'],
            photos: [
              { src: v2Worn, alt: 'Perfboard circuit strapped to a trouser leg and wired to a sock', caption: 'Worn on the leg' },
              { src: v2Parts, alt: 'Battery, voltage booster and perfboard wired to a sock with two sewn-on patches', caption: 'First sock, with sewn-on pressure pads' },
              { src: v2Socks, alt: 'Pair of black socks with glossy sealed pads and wires attached by metal snaps', caption: 'Upgraded socks, with TPU-sealed pads and snaps' },
              { src: v2Enclosure, alt: 'Open black 3D printed case with a hinged lid and strap slots', caption: '3D printed enclosure' },
              { src: v2Solder, alt: 'Close-up of solder joints and jumper wires on a perfboard', caption: 'Hand-soldered perfboard' },
            ],
            video: { src: v2Video, caption: 'Each step triggers a visual' },
            links: [{ label: 'Step sensor, version 2', url: instagram('p/DYWXboem-bx') }],
          },
          {
            id: 'step-sensor-v3',
            title: 'Version 3: custom circuit boards',
            body: [
              'Two boards I designed in KiCad. A hub on the leg holds the ESP32, battery charging and power switching. A smaller pod at the ankle reads a motion sensor and a 16-zone pressure insole, which plugs in through a flexible printed circuit (FPC) connector.',
              'The hub now has its own 3D printed case. The battery sits in the base, the board mounts above it, and the lid closes over both, with openings for the cables.',
              'I wrote a test program that checks the I2C bus, both ADCs, the motion sensor, interrupts and battery power states. It turned up a dead sensor link, which I traced to a reversed cable pinout. The harder lesson came from the battery.',
            ],
            skills: ['KiCad schematics and board layout', 'FPC connectors', 'Ordering manufactured boards', 'Board bring-up and fault finding', '3D printing an enclosure'],
            pros: ['16 pressure zones plus motion sensing', 'Compact, with battery charging built in', 'Identical copies are easy to order'],
            story: {
              title: 'The chip that smoked',
              intro: 'Going from zero to one means some parts fail on the bench. This one lasted about a second.',
              steps: [
                { title: 'What happened', detail: 'I plugged in a battery for the first time, and the charger chip started smoking.' },
                { title: 'What I found', detail: 'With the battery gone and only USB connected, the battery line still read about 4.5 V. The chip was leaking its input straight through.' },
                { title: 'Root cause', detail: 'My connector followed one common polarity convention, and the battery followed the other. The markings on the board were too small to catch it.' },
                { title: 'The redesign', detail: 'The next revision swaps the connector’s polarity, enlarges the markings and adds a transistor that blocks a reversed battery. That part is already used on the board, so it adds no new part to order.' },
              ],
            },
            cons: ['Wiring mistakes need a new board revision', 'Each revision means waiting for manufacturing', 'No protection yet against a reversed battery'],
            photos: [
              { src: bench, alt: 'Hub and pod boards on a desk, connected to a clear pressure insole', caption: 'Hub, pod and insole on the bench' },
              { src: v3Workbench, alt: 'Workbench with a soldering station, fan and solder spool behind the hub, pod and insole', caption: 'On the workbench, with the soldering station' },
              { src: delivery, alt: 'Box of bubble-wrapped circuit boards next to several unwrapped boards', caption: 'Boards back from the manufacturer' },
              { src: v3CaseBattery, alt: 'Open black 3D printed case holding a flat lithium battery, beside the hub and pod boards', caption: 'Battery in the base of the case' },
              { src: v3CaseOpen, alt: 'Hub board seated in its 3D printed case, with the lid lying beside it', caption: 'Hub board mounted above the battery' },
              { src: v3CaseClosed, alt: 'Closed black 3D printed case with a cable running to the pod board', caption: 'Case closed, with the pod connected' },
            ],
            models: [
              { src: '/models/unit_hub.glb', poster: hubPoster, title: 'Hub board', caption: 'Hub: 48 × 34 mm, two layers' },
              { src: '/models/unit_pod.glb', poster: podPoster, title: 'Pod board', caption: 'Pod: 40 × 30.5 mm, two layers, 16 analog channels' },
            ],
          },
        ],
      },
      {
        id: 'machine-vision',
        title: 'Machine vision',
        skills: ['Machine learning models', 'Python', 'Real-time video'],
        cover: { src: stage, alt: 'Performer on stage beside a large projection of two raised hands with tracking lines between the fingers' },
        body: [
          'A camera tracks both hands during a performance, so gestures in the air become controls. A Python pipeline runs a MediaPipe hand-landmark model on each frame and sends the positions to TouchDesigner over OSC.',
          'The model sometimes swaps left and right hands. I added a step that follows each hand between frames and corrects its label.',
        ],
        photos: [{ src: stage, alt: 'Performer on stage beside a large projection of two raised hands with tracking lines between the fingers', caption: 'Hand tracking in a live performance' }],
        links: [
          { label: 'Machine vision performance', url: instagram('p/DZa4bdgEnzG') },
          { label: 'Shaping patterns by hand', url: instagram('reel/Ddkv-zMC23r') },
          { label: 'Playing a tone network', url: instagram('p/Dea-BnPG2zi') },
          { label: 'Working on a first cover', url: instagram('reel/DhPTgVuCcSj') },
        ],
      },
      {
        id: 'imu',
        title: 'Motion sensor (IMU)',
        skills: ['Motion sensing', 'Rapid prototyping', 'Real-time signal mapping'],
        cover: { src: imuPrototype, alt: 'Breadboard with a microcontroller and a small motion sensor module, both lit' },
        body: [
          'A handheld synthesizer controlled by movement. An inertial measurement unit (IMU) on a breadboard senses how it is turned, and its gyroscope signals set the pitch and rhythm of the sound.',
          'I started with a proof of concept, then mapped separate axes to frequency and beat pattern. A later test uses the sensor to move a 3D model. Motion sensing is now built into the pod board of the step sensor.',
        ],
        links: [
          { label: 'Motion synth, proof of concept', url: instagram('reel/DKWHHlDxGdi') },
          { label: 'Control over pitch and rhythm', url: instagram('reel/DKqS1iYisXq') },
          { label: 'Moving a 3D model', url: instagram('reel/DPncibogovP') },
        ],
      },
      {
        id: 'audio-decompositor',
        title: 'Audio decompositor',
        skills: ['Machine learning pipelines', 'Audio source separation', 'Python'],
        cover: { src: separation, alt: 'Waveforms of a full song and its separated drums, kick, snare and cymbals, with detected beats marked' },
        body: [
          'A chain of machine learning models that takes songs apart and extracts musical features from them. The results load straight into a live set, so I can perform with individual parts of a song and keep visuals on the beat.',
          'Each stage is a separate module with one job, and the chain can start or stop at any stage. Source separation and beat detection run in separate Python environments, so their dependencies don’t clash.',
          'Songs run in batches. Every stage logs its time per song, and a failed stage stops the chain. A dry-run mode replaces the models with placeholder files, so I can test the pipeline logic on a machine that can’t run them.',
        ],
        steps: [
          { title: 'Split the song', detail: 'Demucs separates drums, bass, vocals and everything else.' },
          { title: 'Split the drums', detail: 'DrumSep separates kick, snare, toms and cymbals.' },
          { title: 'Find the beat', detail: 'Essentia estimates tempo and beat times from the kick alone.' },
          { title: 'Write MIDI', detail: 'Beat times become a MIDI track that can trigger visuals.' },
          { title: 'Store and load', detail: 'Results are cached by song, and a Reaper script loads the parts and sets the tempo.' },
        ],
        photos: [{ src: separation, alt: 'Waveforms of a full song and its separated drums, kick, snare and cymbals, with detected beats marked', caption: 'Eight seconds of real output. Each row is scaled to its own peak, and dots mark detected beats.' }],
      },
      {
        id: 'cyberdeck',
        title: 'Cyberdeck',
        skills: ['CAD', 'Mechanical assembly', '3D printing'],
        cover: { src: deckOpen, alt: 'Open briefcase-style console with a screen in the lid, a keyboard and a carry handle' },
        body: [
          'A portable control surface that folds shut like a briefcase, with a screen, keyboard and touchscreen inside.',
          'The base is a 360 × 230 mm polycarbonate panel framed by 3D printed PETG rails. I modeled the parts in Python with build123d. The front and rear rails are each printed in two pieces and joined with an interlocking lap. The hinges are printed too, and the parts fasten together with M3 hardware and heat-set inserts.',
        ],
        photos: [
          { src: deckOpen, alt: 'Open briefcase-style console with a screen in the lid, a keyboard and a carry handle', caption: 'Screen, keyboard and handle fitted' },
          { src: deckEarly, alt: 'Desk with a sketchbook, ruler and an early console frame holding a keyboard', caption: 'Early frame on the workbench' },
        ],
        exploded: [
          { title: 'Assembled', detail: 'The base as it goes together, shown without the lid and its screen.' },
          { title: 'Electronics', detail: 'Key tops sit 1 mm below the rim, so the closed lid never rests on them.' },
          { title: 'Printed rails', detail: 'The front and rear rails print in two halves that interlock. The left rail holds the power and signal inputs.' },
          { title: 'Hardware', detail: 'Hinges and handle bolt through the rails. Fourteen M3 screws come up through the panel into heat-set inserts.' },
        ],
      },
      {
        id: 'live-system',
        title: 'Live performance system',
        skills: ['Latency tuning', 'Linux', 'System integration'],
        cover: { src: network, alt: 'TouchDesigner node network routing signals between music and visuals' },
        body: [
          'On stage, sensors, hand tracking, music and visuals have to run together without noticeable delay. TouchDesigner passes signals between them, linking TidalCycles for live-coded patterns and Reaper for audio.',
          'I wrote a Python launcher that starts and monitors each program. It also tunes the Linux machine for low latency by switching the processor to performance mode and shrinking the audio buffer to 128 samples.',
        ],
        photos: [
          { src: network, alt: 'TouchDesigner node network routing signals between music and visuals', caption: 'Signal routing in TouchDesigner' },
          { src: rig, alt: 'Laptop, projector and cables set up in a bare concrete room', caption: 'Portable projection setup' },
          { src: pc, alt: 'Compact black desktop computer with a carry strap', caption: 'Small form factor PC build' },
        ],
      },
    ],
  },
  {
    slug: 'power-station',
    title: 'Camping Power Station',
    summary: 'A 2.5 kWh battery system for camping, wired from off-the-shelf parts.',
    body: [
      'I designed the wiring and fusing that connect the battery, inverter, charge controller and buses.',
      'I then crimped the power cables and assembled the full system.',
    ],
    tools: ['Power wiring', 'Fusing', 'Cable crimping'],
    photos: [
      { src: powerBench, alt: 'Battery, inverter and charger wired together on a table, with a lit power meter', caption: 'Running on the bench with a power meter' },
      { src: powerLayout, alt: 'Battery, inverter and charger laid out on the floor with red power cables' },
      { src: powerInverter, alt: 'Inverter connected to the battery by a heavy orange cable' },
    ],
  },
];
