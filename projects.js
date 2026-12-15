/* ==========================================================================
   projects.js — the single source of truth for the portfolio.
   Both Explore mode and Professional mode render from this file.

   Edit freely. Anything left as "" / [] / null is hidden on the site
   automatically. Fields listed in `review` are flagged in the Studio
   (#/studio) as "needs confirming" — remove a name from `review` once
   you have checked it. See README.md → "Adding a project".

   PRIVACY: this file is shipped to every visitor. Never put confidential
   employer data, internal URLs, colleague names or proprietary
   screenshots in here — not even on a project marked "private".
   ========================================================================== */

window.PORTFOLIO = {
  profile: {
    name: "Farah Almejadi",
    short: "Farah",          // used in "Farah's Workshop", greetings, page titles
    handle: "farah",         // terminal prompt: farah@workshop
    roles: "Robotics enthusiast · Frontend developer",
    title: "Computer Engineering student · American University of Kuwait",
    headline: "From ideas to working systems.",
    intro:
      "I build, experiment and solve problems across software, hardware and artificial intelligence. My work combines engineering fundamentals, rapid prototyping and AI-assisted development to turn ideas into functional solutions.",
    bio: [
      "I'm a Computer Engineering student at the American University of Kuwait and an executive member of ACM, where I lead and build hands-on technical projects: robots, 3D-printed machines and the projects behind our workshops.",
      "Before engineering I earned a diploma in Computer Maintenance, which is where I learned to take hardware apart, troubleshoot it and put it back together working.",
      "Today most of my work sits where code meets something physical: microcontrollers driving servos, browser interfaces talking to hardware, and web apps built with a frontend developer's eye. I use AI-assisted development deliberately, and I'm honest about which parts are mine."
    ],
    interests: [
      "Robotics & embedded systems",
      "Frontend development",
      "AI for real-world operations",
      "Software quality assurance",
      "3D design & printing"
    ],
    languages: ["Arabic (native)", "English (fluent)"],
    education: [
      { degree: "Bachelor of Engineering (BE) in Computer Engineering", school: "American University of Kuwait", dates: "Sept 2020 – present" },
      { degree: "Diploma in Computer Maintenance", school: "The Higher Institute of Telecommunication and Navigation, PAAET", dates: "Sept 2017 – Dec 2019", note: "GPA 3.1 / 4.0" }
    ],
    about: {
      leadership: [
        "Active member and executive of ACM (Association for Computing Machinery) at the American University of Kuwait.",
        "Builds projects for ACM hands-on workshops, including the rotating Smart Sprout."
      ],
      programmes: [
        "KFAS Korea AI in Action 2026, in collaboration with Korea University. The programme sprint produced Well-Known."
      ],
      competitions: [
        "Best Design Award, Kuwait National Robotics Competition (KNRC), VEX Robotics Division, representing AUK.",
        "NASA Space Apps Challenge participant, 2024 and 2025."
      ],
      experience: [
        { role: "Volunteer", org: "IEEE EDUCON 2023 Conference", dates: "2023", note: "Received a Certificate of Appreciation from the Dean of Engineering and Applied Sciences, AUK" },
        { role: "Usher", org: "LOYAC (February Concerts)", dates: "Feb – Mar 2023" },
        { role: "Front Desk Assistant", org: "Public Authority for Applied Education and Training HQ, Adiliya", dates: "Jun – Aug 2019" }
      ],
      certificates: [
        "Certificate of Appreciation: ACM, American University of Kuwait",
        "Certificate of Appreciation: IEEE EDUCON 2023, Dean of Engineering and Applied Sciences, AUK",
        "Certificate of Participation: NASA Space Apps Challenge 2024 and 2025",
        "Certificate of Participation: EEG Dubai",
        "Certificate of Participation: Kuwait National Robotics Competition (KNRC)"
      ],
      hobbies: ["Painting & sketching", "Graphic design", "Typing", "Learning languages", "Robotics", "Gaming"]
    },
    links: {
      email: "farah.almejadi@gmail.com",
      linkedin: "",          // TODO: paste your LinkedIn URL
      github: "",            // TODO: paste your GitHub profile URL
      resume: "assets/resume.pdf" // TODO: drop your CV PDF at this path
    }
  },

  /* Capabilities: level = "applied" (used in a project) | "studied" | "learning" */
  capabilities: [
    { group: "Programming & Web Development", items: [
      { name: "C++", level: "applied", note: "Arduino & ESP32 firmware" },
      { name: "HTML", level: "applied" },
      { name: "CSS", level: "applied" },
      { name: "JavaScript", level: "applied", note: "browser apps, offline prototypes" },
      { name: "Python", level: "studied" },
      { name: "Java", level: "studied" },
      { name: "SQL", level: "studied" },
      { name: "Figma", level: "applied" },
      { name: "Canva (advanced)", level: "applied" }
    ]},
    { group: "Embedded Systems", items: [
      { name: "Arduino", level: "applied" },
      { name: "ESP32 / ESP32-C3", level: "applied" },
      { name: "Raspberry Pi", level: "applied" },
      { name: "Sensors & actuators", level: "applied" },
      { name: "Servo motor control", level: "applied", note: "SG90, MG90S continuous" },
      { name: "Microcontroller programming", level: "applied" },
      { name: "Wi-Fi communication", level: "applied", note: "ESP32 access point" },
      { name: "Hardware–software integration", level: "applied" },
      { name: "RFID (RC522)", level: "applied" }
    ]},
    { group: "Artificial Intelligence", items: [
      { name: "Machine learning", level: "studied" },
      { name: "Computer vision", level: "studied" },
      { name: "Large language models", level: "studied" },
      { name: "Retrieval-augmented generation", level: "learning" },
      { name: "Agentic AI", level: "learning" },
      { name: "Prompt engineering", level: "applied" },
      { name: "AI-assisted software development", level: "applied" }
    ]},
    { group: "Engineering & Prototyping", items: [
      { name: "CAD & 3D design", level: "applied" },
      { name: "3D printing", level: "applied" },
      { name: "Electronics prototyping", level: "applied" },
      { name: "PCB assembly", level: "applied" },
      { name: "Soldering", level: "applied" },
      { name: "Mechanical design", level: "applied" },
      { name: "Rapid prototyping", level: "applied" },
      { name: "Computer hardware repair & maintenance", level: "applied", note: "diploma" },
      { name: "Network design & testing", level: "applied" },
      { name: "Operating system management", level: "applied" }
    ]},
    { group: "Software Quality Assurance", items: [
      { name: "Functional testing", level: "applied" },
      { name: "Regression testing", level: "applied" },
      { name: "Role-based access control testing", level: "applied" },
      { name: "Data validation", level: "applied" },
      { name: "Bug reporting", level: "applied" },
      { name: "Technical documentation", level: "applied" }
    ]}
  ],

  /* Debugging Diaries — short, true lessons. Add your own. */
  diaries: [
    { project: "well-known", text: "The same number showed three different values on three screens. Fix: one WELLS array as the single source of truth, everything else derived from it." },
    { project: "well-known", text: "Reassessing after approval correctly sends a recommendation back to Pending. Great for the logic, awkward for a demo that should end on Approved. Order of the demo matters." },
    { project: "smart-sprout", text: "Students had no coding background, so the upload step had to be one button in Chrome. Firmware is compiled in CI and flashed from a web page." }
  ],

  projects: [
    /* ------------------------------------------------------------------ 01 */
    {
      id: "well-known",
      number: "01",
      title: "Well-Known",
      tagline: "Spotting a sick oil well nine days early.",
      summary:
        "AI-assisted predictive decision-support prototype for oilfield operations. It flags wells whose combined behaviour resembles historical pre-problem cases before any single parameter crosses a conventional alarm, then walks three engineering roles through a human-approved intervention decision.",
      status: "prototype",
      year: 2026,
      featured: true,
      visibility: "public",
      icon: "pumpjack",
      color: "gold",
      categories: ["Web Applications", "Artificial Intelligence", "AI-Assisted Development", "University Projects"],
      languages: ["HTML", "CSS", "JavaScript"],
      technologies: ["Offline single-file prototype", "In-memory state model", "Arabic RTL i18n"],
      hardware: [],
      methodology: ["AI-Assisted Development", "Rapid Prototyping"],
      context: "Built during the KFAS Korea AI in Action 2026 programme sprint (with Korea University) for an audience of Kuwaiti oil-and-gas professionals.",
      team: "team",
      role: "",
      problem:
        "Well problems are usually caught when one parameter crosses a fixed threshold, often too late to plan a cheap intervention. Abnormal combinations of values that are individually 'normal' go unnoticed.",
      objectives: [
        "Surface wells behaving like historical pre-problem cases before conventional alarms trigger",
        "Explain each prediction so engineers can trust or challenge it",
        "Keep a human-in-the-loop Approve / Modify / Reject gate. Nothing executes autonomously"
      ],
      scope: {
        implemented: [
          "Three-role workflow: Production Engineer, Well Intervention Engineer, Operations Supervisor",
          "Command center with well prioritisation and functional status filter chips",
          "Anomaly visualisation and predictive risk interface (simulated data)",
          "Intervention requirements, timing and Send for Approval flow",
          "Approve / Modify / Reject decision gate with continuous reassessment",
          "Full Arabic interface with RTL layout (unmirrored map)",
          "Dark mode, keyboard/touch-accessible map tooltips, Restore Baseline control"
        ],
        proposed: [
          "Trained multivariable anomaly-detection model on real SCADA / historian data",
          "Live prediction and explainability service",
          "Phases 2–4: operational coordination, workforce intelligence, field-wide optimisation"
        ]
      },
      architecture:
        "A single self-contained HTML file with inlined CSS, JS and assets: no backend, no network and no storage APIs. One WELLS data model is the source of truth for every KPI, badge, chip and count; all views are derived from it.",
      implementation:
        "The canonical demo traces well NK-184: values within limits but an abnormal multivariable pattern (78% probability, ~9-day window, 420 BOPD at risk), a Coiled Tubing Cleanout recommendation, and a reassessment that moves the window earlier and supersedes the original recommendation.",
      features: [
        "Multivariable anomaly detection (F-01)",
        "Prediction and explainability (F-02)",
        "Intervention recommendation and decision gate (F-03)",
        "Command center and well prioritisation (F-04)",
        "Intervention requirements and treatment (F-05)",
        "Continuous reassessment (F-06)"
      ],
      challenges: [
        "Keeping numbers consistent across three roles, many views and two languages",
        "Arabic mode with zero leftover Latin strings, including the activity log"
      ],
      debugging: [
        "Contradictory values across screens → consolidated into a single WELLS array",
        "Uneven side margins between tabs → min-width:0 on grid children plus overflow-x:clip on main"
      ],
      testing:
        "Each round ran a pipeline: JS syntax check → stub-DOM render harness across every role × view × language → data reconciliation → dark-mode / RTL / accessibility and offline checks.",
      contributions: ["Requirements definition", "Concept development", "Prompt engineering", "User experience design", "Debugging", "Functional testing", "Technical validation"],
      lessons: [
        "A single source of truth is worth more than any visual polish",
        "Demo order is storytelling: reassess before approving if the demo should end on Approved"
      ],
      future: ["Connect a real model and data pipeline behind the existing interface"],
      notes: "the demo is exactly 15 clicks",
      media: { images: [], videos: [] },
      links: { github: "", live: "", source: "" },
      demo: { type: "iframe", src: "demos/well-known/WellKnown.html" },
      review: ["role", "contributions", "year"]
    },

    /* ------------------------------------------------------------------ 02 */
    {
      id: "photo-booth",
      number: "02",
      title: "Interactive Photo Booth",
      tagline: "Say cheese, then print (pretend).",
      summary:
        "A browser-based photo booth: live webcam preview, countdown, multi-shot capture, greyscale filters, customisable photo strips with stickers, a virtual printing animation, sound effects and image export.",
      status: "complete",
      year: null,
      featured: true,
      visibility: "public",
      icon: "camera",
      color: "lavender",
      categories: ["Web Applications", "Software Development", "Personal Experiments"],
      languages: ["HTML", "CSS", "JavaScript"],
      technologies: ["Webcam (browser media APIs)", "Image export"],
      hardware: [],
      methodology: [],
      context: "",
      team: null,
      role: "",
      problem: "",
      objectives: [],
      features: [
        "Webcam integration",
        "Countdown timer",
        "Multiple photo capture",
        "Greyscale filters",
        "Customisable photo strips",
        "Stickers",
        "Virtual printing animation",
        "Sound effects",
        "Image export"
      ],
      challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] },
      links: { github: "", live: "", source: "" },
      demo: { type: "iframe", src: "demos/photo-booth/gtw_photo_booth.html", camera: true, sameOrigin: true }, /* e.g. { type: "iframe", src: "demos/photo-booth/index.html" } */
      review: ["status", "year", "methodology", "team", "role"]
    },

    /* ------------------------------------------------------------------ 03 */
    {
      id: "code-your-memories",
      number: "03",
      title: "Code Your Memories",
      tagline: "A scrapbook that teaches you HTML.",
      summary:
        "An interactive digital scrapbook and beginner coding app. Visitors decorate multi-page scrapbooks while learning HTML, CSS and JavaScript through small activities, then export the result.",
      status: "complete",
      year: null,
      featured: false,
      visibility: "public",
      icon: "scrapbook",
      color: "butter",
      categories: ["Web Applications", "Software Development"],
      languages: ["HTML", "CSS", "JavaScript"],
      technologies: [],
      hardware: [],
      methodology: [],
      features: [
        "Multiple scrapbook pages",
        "Visual customisation",
        "HTML, CSS and JavaScript learning activities",
        "Interactive memory elements",
        "Export functionality"
      ],
      context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] },
      links: { github: "", live: "", source: "" },
      demo: { type: "iframe", src: "demos/code-your-memories/code-your-memories.html", sameOrigin: true },
      review: ["status", "year", "context", "methodology"]
    },

    /* ------------------------------------------------------------------ 04 */
    {
      id: "smart-sprout",
      number: "04",
      title: "Smart Sprout",
      tagline: "A little plant that dances on your head.",
      summary:
        "A programmable rotating-sprout wearable. An ESP32-C3 Super Mini drives an MG90S continuous-rotation servo inside a custom 3D-printed enclosure, controlled from a browser over the board's own Wi-Fi access point.",
      status: "prototype",
      year: 2026,
      featured: true,
      visibility: "public",
      icon: "sprout",
      color: "sage",
      categories: ["Embedded Systems", "IoT", "Electronics", "CAD & 3D Printing", "Personal Experiments"],
      languages: ["C++"],
      technologies: ["Wi-Fi access point", "Browser-based control interface", "ESP Web Tools", "GitHub Actions", "GitHub Pages"],
      hardware: ["ESP32-C3 Super Mini", "MG90S continuous-rotation servo (signal on GPIO 4)", "Custom 3D-printed enclosure"],
      methodology: ["Hardware-Software Integration", "AI-Assisted Development"],
      context:
        "Also adapted into an ACM workshop for students with no coding background: each student builds a sprout and flashes one of four motion patterns straight from a web page.",
      team: null,
      role: "",
      problem:
        "Beginners need to see their code move something, without installing toolchains or understanding serial ports.",
      objectives: [
        "Smooth, characterful motion from a continuous-rotation servo",
        "Pattern selection with zero software installation"
      ],
      architecture:
        "Workshop variant: four Arduino sketches → compiled to firmware by a GitHub Actions workflow → a GitHub Pages site using ESP Web Tools flashes the chosen firmware over USB from Chrome or Edge. Wearable variant: the ESP32-C3 hosts a Wi-Fi access point and a control page.",
      implementation:
        "Four patterns (Twirl, Sway, Dance & Rest, Surprise Me), each with a distinct servo motion and an LED blink count so students can tell which one is loaded.",
      features: [
        "Four selectable motion patterns",
        "One-click browser flashing (no IDE)",
        "LED blink code identifies the active pattern",
        "Wi-Fi access point control page (wearable)"
      ],
      challenges: [
        "Writing upload instructions simple enough for a first-time maker"
      ],
      debugging: [],
      testing: "",
      contributions: ["Concept development", "Requirements definition", "Hardware assembly", "Integration", "User experience design", "Functional testing"],
      lessons: ["The friendliest interface for hardware is often a web page"],
      future: [],
      notes: "patterns: twirl · sway · dance & rest · surprise me",
      media: { images: [], videos: [] },
      links: { github: "", live: "", source: "" },
      demo: null,
      review: ["year", "status", "contributions", "context"]
    },

    /* ------------------------------------------------------------------ 05 */
    {
      id: "butterfly-clip",
      number: "05",
      title: "Flapping Butterfly Hair Clip",
      tagline: "Wings that ease in and ease out.",
      summary:
        "A programmable motorised wearable: an SG90 servo flaps a butterfly's wings with eased, natural-looking motion using the ServoEasing library on an Arduino.",
      status: "prototype",
      year: null,
      featured: false,
      visibility: "public",
      icon: "butterfly",
      color: "lavender",
      categories: ["Embedded Systems", "Electronics", "Personal Experiments"],
      languages: ["C++"],
      technologies: ["Arduino", "ServoEasing library"],
      hardware: ["Arduino", "SG90 servo motor"],
      methodology: ["Hardware-Software Integration", "Rapid Prototyping"],
      features: ["Smooth eased wing motion", "Wearable form factor"],
      context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Mechanical prototyping"], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] },
      links: { github: "", live: "", source: "" },
      demo: null,
      review: ["status", "year"]
    },

    /* ------------------------------------------------------------------ 06 */
    {
      id: "reaction-game",
      number: "06",
      title: "Reaction Time Game",
      tagline: "How fast can you hit the big button?",
      summary: "A physical game that measures reaction speed using an arcade button and a microcontroller.",
      status: "complete",
      year: null, featured: false, visibility: "public",
      icon: "button", color: "butter",
      categories: ["Embedded Systems", "Electronics", "Game Development"],
      languages: [], technologies: [], hardware: ["Arcade button", "Microcontroller"],
      methodology: ["Hardware-Software Integration"],
      features: [], context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["status", "year", "languages", "hardware"]
    },

    /* ------------------------------------------------------------------ 07 */
    {
      id: "arcade",
      number: "07",
      title: "DIY Arcade Machine",
      tagline: "Retro games, in a cabinet I built.",
      summary:
        "A fully functional arcade gaming machine built around a Raspberry Pi, combining hardware assembly, physical controls, enclosure design and software configuration for a retro gaming experience.",
      status: "complete",
      year: null, featured: true, visibility: "public",
      icon: "joystick", color: "blue",
      categories: ["Embedded Systems", "Electronics", "Game Development", "Personal Experiments"],
      languages: [], technologies: ["Raspberry Pi"],
      hardware: ["Raspberry Pi", "Arcade controls", "Custom enclosure"],
      methodology: ["Hardware-Software Integration"],
      context: "ACM project, American University of Kuwait.",
      features: ["Physical arcade controls", "Retro gaming software setup", "Standalone enclosure"],
      team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Hardware assembly", "Integration"], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["year", "team", "technologies"]
    },

    /* ------------------------------------------------------------------ 08 */
    {
      id: "meteor-game",
      number: "08",
      title: "NASA Space Apps Meteor Game",
      tagline: "Learning about meteors by dodging them.",
      summary: "An educational game developed for the NASA Space Apps Challenge.",
      status: "complete",
      year: null, featured: false, visibility: "public",
      icon: "meteor", color: "blue",
      categories: ["Game Development", "Software Development"],
      languages: [], technologies: [], hardware: [], methodology: [],
      context: "NASA Space Apps Challenge (participated in 2024 and 2025).",
      features: [], team: "team", role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["status", "year", "team", "languages"]
    },

    /* ------------------------------------------------------------------ 09 */
    {
      id: "astronaut-box",
      number: "09",
      title: "NASA Astronaut Activity Box",
      tagline: "A mission control you can hold.",
      summary: "An interactive educational hardware prototype combining electronics and physical construction.",
      status: "prototype",
      year: null, featured: false, visibility: "public",
      icon: "box", color: "gold",
      categories: ["Electronics", "Embedded Systems"],
      languages: [], technologies: [], hardware: [], methodology: ["Hardware-Software Integration"],
      features: [], context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["status", "year", "context", "hardware"]
    },

    /* ------------------------------------------------------------------ 10 */
    {
      id: "simon-says",
      number: "10",
      title: "Simon Says",
      tagline: "Remember the colours. Then remember more.",
      summary: "A microcontroller memory game using LEDs, buttons and programmed sequences.",
      status: "complete",
      year: null, featured: false, visibility: "public",
      icon: "simon", color: "sage",
      categories: ["Embedded Systems", "Electronics", "Game Development"],
      languages: [], technologies: [], hardware: ["LEDs", "Push buttons", "Microcontroller"],
      methodology: ["Hardware-Software Integration"],
      features: ["Growing random sequences", "LED + button feedback"],
      context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["status", "year", "languages"]
    },

    /* ------------------------------------------------------------------ 11 */
    {
      id: "rfid",
      number: "11",
      title: "RFID Prototype",
      tagline: "Tap a card, see who it is.",
      summary: "An experimental RFID system using an RC522 reader and a microcontroller.",
      status: "experiment",
      year: null, featured: false, visibility: "public",
      icon: "rfid", color: "blue",
      categories: ["Embedded Systems", "Electronics", "IoT", "Personal Experiments"],
      languages: [], technologies: ["RFID"], hardware: ["RC522 RFID reader", "Microcontroller"],
      methodology: ["Experimental Development"],
      features: [], context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["year", "languages"]
    },

    /* ------------------------------------------------------------------ 12 */
    {
      id: "flag-robot",
      number: "12",
      title: "Flag-Waving Robot",
      tagline: "A robot that waves on cue.",
      summary:
        "An automated flag-waving robot designed and built as a team, integrating mechanical design with programming to produce synchronised movements.",
      status: "complete",
      year: null, featured: false, visibility: "public",
      icon: "flag", color: "gold",
      categories: ["Robotics", "Embedded Systems"],
      languages: [], technologies: [], hardware: [],
      methodology: ["Hardware-Software Integration"],
      context: "ACM project, American University of Kuwait.",
      team: "team",
      role: "",
      features: ["Automated, repeatable flag-waving motion", "Synchronised movement across the mechanism"],
      problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Mechanical design", "Integration"], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["year", "role", "hardware"]
    },

    /* ------------------------------------------------------------------ 13 */
    {
      id: "gachapon",
      number: "13",
      title: "Gachapon Machine",
      tagline: "From CAD file to capsule toys.",
      summary:
        "A capsule-toy dispensing machine taken from a complete 3D model in CAD software through printing to a working, assembled machine: a full design-to-production workflow.",
      status: "complete",
      year: null, featured: true, visibility: "public",
      icon: "capsule", color: "lavender",
      categories: ["CAD & 3D Printing", "Personal Experiments"],
      languages: [], technologies: ["CAD software", "3D printing"],
      hardware: ["3D-printed parts"],
      methodology: ["Rapid Prototyping"],
      context: "ACM project, American University of Kuwait.",
      problem: "",
      features: ["Complete 3D model designed in CAD", "Printed and assembled dispensing mechanism", "Functional capsule dispensing"],
      challenges: [],
      team: null, role: "", objectives: [], debugging: [], testing: "", contributions: ["Concept development", "Mechanical design", "Hardware assembly"], lessons: [], future: [],
      notes: "designed → printed → assembled",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["year", "team", "technologies"]
    },

    /* ------------------------------------------------------------------ 14 */
    {
      id: "digital-camera",
      number: "14",
      title: "DIY Digital Camera",
      tagline: "A pocket camera, from parts.",
      summary:
        "An experimental compact digital camera concept combining a Raspberry Pi, camera hardware and a display, with customisable photography features.",
      status: "wip",
      year: null, featured: false, visibility: "public",
      icon: "pi-camera", color: "sage",
      categories: ["Embedded Systems", "Electronics", "Personal Experiments"],
      languages: [], technologies: ["Raspberry Pi"], hardware: ["Raspberry Pi", "Camera module", "Display"],
      methodology: ["Experimental Development"],
      features: [], context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: [], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["status", "year", "hardware"]
    },

    /* ------------------------------------------------------------------ 15 */
    {
      id: "competition-robotics",
      number: "15",
      title: "Competition Robotics",
      tagline: "Best Design, built against a clock.",
      summary:
        "VEX robotics competition work representing the American University of Kuwait at the Kuwait National Robotics Competition (KNRC), covering mechanical design, programming, system integration and technical presentation. The team won the Best Design Award for robot design and documentation.",
      status: "complete",
      year: null, featured: true, visibility: "public",
      icon: "robot", color: "blue",
      categories: ["Robotics", "Embedded Systems"],
      languages: [], technologies: ["VEX Robotics"], hardware: [], methodology: ["Hardware-Software Integration"],
      context: "Kuwait National Robotics Competition (KNRC), VEX Robotics Division, representing AUK.",
      team: "team",
      features: ["Best Design Award: KNRC, VEX Robotics Division", "Robot design and engineering documentation", "Technical presentation to judges"],
      role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Mechanical design", "System design"], lessons: [], future: [],
      notes: "best design award",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["year", "role", "contributions"]
    },

    /* ------------------------------------------------------------------ 16 */
    {
      id: "hrs-qa",
      number: "16",
      title: "HRS Software Quality Assurance",
      tagline: "Breaking things on purpose, politely.",
      summary:
        "Professional software testing of an HR system: functional validation, regression testing, permissions and role-based access, organisational hierarchy, data imports and technical reporting.",
      status: "professional",
      year: null, featured: false,
      visibility: "private", /* hidden from public views by default */
      icon: "clipboard", color: "sage",
      categories: ["Software Quality Assurance"],
      languages: [], technologies: [], hardware: [],
      methodology: ["Technical Quality Assurance"],
      features: ["Functional validation", "Regression testing", "Permissions & RBAC testing", "Organisational hierarchy checks", "Data import validation", "Technical reporting"],
      context: "", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Functional testing", "Technical validation"], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["visibility", "year"]
    },

    /* ------------------------------------------------------- planned ideas */
    {
      id: "nfc-child-safety",
      number: "17",
      title: "NFC Child Safety Platform",
      tagline: "An idea on the whiteboard.",
      summary: "Planned: an AI-enhanced, NFC-based child safety platform, developed as a project idea in the KFAS Korea AI in Action programme.",
      status: "planned",
      year: null, featured: false, visibility: "public",
      icon: "nfc", color: "lavender",
      categories: ["Artificial Intelligence", "IoT"],
      languages: [], technologies: ["NFC"], hardware: [], methodology: [],
      features: [], context: "KFAS Korea AI in Action programme idea.", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Concept development"], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["visibility"]
    },
    {
      id: "soil-irrigation-ai",
      number: "18",
      title: "Soil & Irrigation AI",
      tagline: "Food security, one sensor at a time.",
      summary: "Planned: a soil-monitoring and irrigation AI system aimed at food security, developed as a project idea in the KFAS Korea AI in Action programme.",
      status: "planned",
      year: null, featured: false, visibility: "public",
      icon: "plant", color: "sage",
      categories: ["Artificial Intelligence", "IoT", "Embedded Systems"],
      languages: [], technologies: [], hardware: [], methodology: [],
      features: [], context: "KFAS Korea AI in Action programme idea.", team: null, role: "", problem: "", objectives: [], challenges: [], debugging: [], testing: "", contributions: ["Concept development"], lessons: [], future: [],
      notes: "",
      media: { images: [], videos: [] }, links: { github: "", live: "", source: "" }, demo: null,
      review: ["visibility"]
    }
  ]
};
