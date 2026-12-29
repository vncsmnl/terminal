/**
 * Command System for Terminal Portfolio
 *
 * Design Philosophy:
 * - Modular command structure for easy extension
 * - Async support for future API integrations
 * - Hyper theme colors and formatting
 * - Error handling with descriptive messages
 */

import {
  type FormattedOutput,
  text,
  createHeader,
  createLink,
  createListItem,
  createBullet,
  combine,
} from "./formatting";
import { PORTRAIT, PORTRAIT_WIDTH } from "./portrait";

interface CommandOutput {
  content: string | FormattedOutput;
  error: boolean;
  secretId?: SecretId;
  /** Reveal whole segments instead of characters, for large outputs. */
  revealBySegment?: boolean;
}

const SECRET_IDS = ["signal", "root", "rwx", "bigon"] as const;
export type SecretId = (typeof SECRET_IDS)[number];
const SECRET_STORAGE_KEY = "terminal-portfolio:secrets";

const PC_INFO = {
  os: "Fedora Workstation 44 x86_64",
  host: "DESKTOP-1234567",
  kernel: "Linux 6.5.0-1009.1.2.fc44.x86_64",
  uptime: "11 hours, 18 mins",
  packages: "1585 (dnf)",
  shell: "fish 4.8.1",
  display: "1920x1080, 60 Hz",
  wm: "WSLg 1.0.73.2 (Wayland)",
  theme: "Yaru [GTK3]",
  icons: "Yaru [GTK3]",
  terminal: "VTE 0.70.0 / GNOME Terminal 3.74.0",
  cpu: "Intel(R) Xeon(R) E5-2680 v4 (28) @ 2.39 GHz",
  gpu: "NVIDIA GeForce RTX 5060 Ti @ 3.09 GHz (15.68 GiB) [Discrete]",
  memory: "2.31 GiB / 15.54 GiB (15%)",
  swap: "0 B / 4.00 GiB (0%)",
  diskRoot: "33.77 GiB / 1006.85 GiB (3%) - ext4",
  diskC: "870.39 GiB / 953.12 GiB (91%) - 9p",
  diskD: "735.70 GiB / 953.87 GiB (77%) - 9p",
  diskE: "295.37 GiB / 474.35 GiB (62%) - 9p",
  localIp: "172.17.131.94/20",
  locale: "C.UTF-8",
} as const;

const PC_SETUP_SECTIONS = [
  {
    title: "SYSTEM",
    fields: [
      ["OS", PC_INFO.os],
      ["Host", PC_INFO.host],
      ["Kernel", PC_INFO.kernel],
      ["Uptime", PC_INFO.uptime],
      ["Packages", PC_INFO.packages],
      ["Shell", PC_INFO.shell],
    ],
  },
  {
    title: "DESKTOP",
    fields: [
      ["Display", PC_INFO.display],
      ["WM", PC_INFO.wm],
      ["Theme", PC_INFO.theme],
      ["Icons", PC_INFO.icons],
      ["Terminal", PC_INFO.terminal],
    ],
  },
  {
    title: "HARDWARE",
    fields: [
      ["CPU", PC_INFO.cpu],
      ["GPU", PC_INFO.gpu],
      ["Memory", PC_INFO.memory],
      ["Swap", PC_INFO.swap],
    ],
  },
  {
    title: "STORAGE",
    fields: [
      ["Disk (/) ", PC_INFO.diskRoot],
      ["Disk (/mnt/c)", PC_INFO.diskC],
      ["Disk (/mnt/d)", PC_INFO.diskD],
      ["Disk (/mnt/e)", PC_INFO.diskE],
    ],
  },
  {
    title: "NETWORK",
    fields: [["Local IP (eth0)", PC_INFO.localIp]],
  },
  {
    title: "LOCALE",
    fields: [["Locale", PC_INFO.locale]],
  },
] as const;

function getDiscoveredSecrets(): SecretId[] {
  try {
    const stored: unknown = JSON.parse(
      window.localStorage.getItem(SECRET_STORAGE_KEY) ?? "[]"
    );
    return Array.isArray(stored)
      ? [
          ...new Set(
            stored.filter((id): id is SecretId => SECRET_IDS.includes(id))
          ),
        ]
      : [];
  } catch {
    return [];
  }
}

export function getSecretProgress() {
  return getDiscoveredSecrets();
}

export function registerSecret(id: SecretId) {
  const found = getDiscoveredSecrets();
  if (found.includes(id)) {
    return {
      newlyFound: false,
      count: found.length,
      complete: found.length === SECRET_IDS.length,
    };
  }

  const updated = [...found, id];
  try {
    // react-doctor-disable-next-line auth-token-in-web-storage -- this stores only public achievement IDs, never credentials
    window.localStorage.setItem(SECRET_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Keep the discovery playable when browser storage is unavailable.
  }
  return {
    newlyFound: true,
    count: updated.length,
    complete: updated.length === SECRET_IDS.length,
  };
}

const PORTFOLIO_DATA = {
  name: "Vinícius Manoel Ribeiro",
  email: "viniciusmanoel@duck.com",
  about: {
    description: `I'm a PhD student in Computer Science, specializing in Biotechnology 
    with expertise in modern technologies. I love creating elegant solutions to complex
    problems and building beautiful, performant applications.`,
    skills: "Python, C++, Rust, JavaScript, Go, Ruby",
    location: "Brasília, Brazil",
  },
  social: {
    github: "https://github.com/vncsmnl",
    linkedin: "https://linkedin.com/in/vncsmnl",
    twitter: "https://twitter.com/vncsmnl",
    portfolio: "https://vini.thedev.id/",
    linktree: "https://vinicius.is-a.dev/",
  },
  projects: [
    {
      name: "PA-Star 3",
      description:
        "A C++ parallel A* implementation for multiple sequence alignment, with SIMD and workload distribution for asymmetric processors.",
      link: "https://github.com/vncsmnl/astar_msa",
    },
    {
      name: "pa-star-rv",
      description:
        "An interactive 3D visualization tool for analyzing execution logs from the PA-Star (Parallel A-Star) algorithm applied to the Multiple Sequence Alignment (MSA) problem.",
      link: "https://github.com/vncsmnl/pa-star-rv",
    },
    {
      name: "msa_app",
      description:
        "A web-based interface for running Multiple Sequence Alignment (MSA) using A-Star and PA-Star algorithms.",
      link: "https://github.com/vncsmnl/msa_app",
    },
    {
      name: "rwx",
      description:
        "A Rust terminal app for inspecting and editing Unix permissions and ownership, with safe recursive operations.",
      link: "https://github.com/vncsmnl/rwx",
    },
    {
      name: "BigON",
      description:
        "A VS Code extension that estimates time and space complexity through static AST analysis and explains the result.",
      link: "https://github.com/vncsmnl/BigON",
    },
    {
      name: "romodoro",
      description:
        "Romodoro is a desktop clock, stopwatch, and Pomodoro timer built with Avalonia for Windows, macOS, and Linux.",
      link: "https://github.com/vncsmnl/romodoro",
    },
  ],
  stack: [
    { category: "Frontend", tech: "React, TypeScript, Tailwind CSS" },
    { category: "Backend", tech: "Node.js, Bun, FastAPI, Flask" },
    {
      category: "Frameworks",
      tech: "LangChain, CrewAI, OpenAI API, Hugging Face",
    },
    { category: "Database", tech: "PostgreSQL, SQLite, ChromaDB, DuckDB" },
    {
      category: "DevOps",
      tech: "Docker, GitHub Actions, CI/CD, AWS, Kubernetes",
    },
    { category: "Tools", tech: "Git, LaTeX, Ollama, Llama.cpp, vLLM" },
  ],
  resume: "https://vinicius.is-a.dev/cv/pdf",
};

const SITE_DESTINATIONS = {
  portfolio: { label: "Portfolio", url: PORTFOLIO_DATA.social.portfolio },
  linktree: { label: "Linktree", url: PORTFOLIO_DATA.social.linktree },
  github: { label: "GitHub", url: PORTFOLIO_DATA.social.github },
  linkedin: { label: "LinkedIn", url: PORTFOLIO_DATA.social.linkedin },
  twitter: { label: "Twitter", url: PORTFOLIO_DATA.social.twitter },
  blog: { label: "Blog", url: "https://vini.thedev.id/blog/" },
  videos: { label: "YouTube", url: "https://youtube.com/@vncsmnl" },
  podcasts: { label: "Spotify", url: "https://spotify.com/vncsmnl" },
  resume: { label: "Resume", url: PORTFOLIO_DATA.resume },
};

const DESTINATIONS: Record<string, { label: string; url: string }> = {
  ...SITE_DESTINATIONS,
  ...Object.fromEntries(
    PORTFOLIO_DATA.projects.map(project => [
      project.name.toLowerCase(),
      { label: project.name, url: project.link },
    ])
  ),
};

function openDestination(slug: string | undefined): CommandOutput {
  const destinationName = slug?.trim().toLowerCase();
  const destination =
    destinationName && Object.hasOwn(DESTINATIONS, destinationName)
      ? DESTINATIONS[destinationName]
      : undefined;
  if (!destination) {
    return {
      content: [
        text.error("Unknown destination. "),
        text.default("Run "),
        text.primary("map", true),
        text.default(" to see valid names.\n"),
      ],
      error: true,
    };
  }

  window.open(destination.url, "_blank", "noopener,noreferrer");
  return {
    content: combine(
      createHeader(`OPENING ${destination.label}`),
      createLink("Destination:", destination.url)
    ),
    error: false,
  };
}

const PROFILE_WIDTH = 62;

function profileHeader(title: string): FormattedOutput {
  return [
    text.accent(title, true),
    text.muted(` ${"─".repeat(PROFILE_WIDTH - title.length - 1)}`),
  ];
}

/** One `. Key: ..... value` row; dot leaders are dropped on narrow screens. */
function profileRow(
  label: string,
  value: string,
  isWide: boolean,
  url?: string
): FormattedOutput {
  const dots = Math.max(PROFILE_WIDTH - label.length - value.length - 5, 1);
  return [
    text.muted(". "),
    text.primary(`${label}:`, true),
    text.muted(isWide ? ` ${".".repeat(dots)} ` : " "),
    url ? { text: value, color: "secondary", url } : text.default(value),
  ];
}

async function fetchGitHubStats() {
  const api = "https://api.github.com/users/vncsmnl";
  try {
    const signal = AbortSignal.timeout(2500);
    const [user, repos] = await Promise.all(
      [api, `${api}/repos?per_page=100`].map(async url => {
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error(`GitHub API: ${response.status}`);
        return response.json();
      })
    );
    return {
      repos: String(user.public_repos),
      stars: String(
        (repos as { stargazers_count: number }[]).reduce(
          (total, repo) => total + repo.stargazers_count,
          0
        )
      ),
      followers: String(user.followers),
    };
  } catch {
    // Offline or rate limited: the card is still complete without live stats.
    return undefined;
  }
}

const commands: Record<string, (args: string[]) => Promise<CommandOutput>> = {
  help: async () => {
    const output = combine(createHeader("AVAILABLE COMMANDS"), [
      text.primary("about       ", true),
      text.default("- Learn about me\n"),
      text.primary("whoami      ", true),
      text.default("- See my profile card\n"),
      text.primary("work        ", true),
      text.default("- Trace my current work\n"),
      text.primary("research    ", true),
      text.default("- Follow the research thread\n"),
      text.primary("secrets     ", true),
      text.default("- Check discovered traces\n"),
      text.primary("fastfetch   ", true),
      text.default("- Inspect this node\n"),
      text.primary("setup       ", true),
      text.default("- Inspect my workstation setup\n"),
      text.primary("fortune     ", true),
      text.default("- Consult the archive\n"),
      text.primary("matrix      ", true),
      text.default("- Catch a passing signal\n"),
      text.primary("blog        ", true),
      text.default("- View my blog posts\n"),
      text.primary("social      ", true),
      text.default("- Display social network links\n"),
      text.primary("projects    ", true),
      text.default("- View my coding projects\n"),
      text.primary("map         ", true),
      text.default("- Map sites and projects\n"),
      text.primary("open <name> ", true),
      text.default("- Open a mapped destination\n"),
      text.primary("stack       ", true),
      text.default("- View my current tech stack\n"),
      text.primary("videos      ", true),
      text.default("- View my YouTube videos\n"),
      text.primary("podcasts    ", true),
      text.default("- View my Spotify podcast episodes\n"),
      text.primary("resume      ", true),
      text.default("- Get my online resume link\n"),
      text.primary("history     ", true),
      text.default("- View command history\n"),
      text.primary("email       ", true),
      text.default("- See my email address\n"),
      text.primary("gui         ", true),
      text.default("- Check my website\n"),
      text.primary("clear       ", true),
      text.default("- Clear terminal screen\n"),
      text.primary("reload      ", true),
      text.default("- Reload page and clear history\n"),
      text.primary("help        ", true),
      text.default("- Show this help message\n"),
      text.default("\n"),
      text.muted("Type any command to execute it.\n"),
    ]);
    return { content: output, error: false };
  },

  about: async () => {
    const output = combine(createHeader("ABOUT ME"), [
      text.default(PORTFOLIO_DATA.about.description + "\n\n"),
      text.primary("Skills: ", true),
      text.accent(PORTFOLIO_DATA.about.skills + "\n"),
      text.primary("Location: ", true),
      text.default(PORTFOLIO_DATA.about.location + "\n"),
    ]);
    return { content: output, error: false };
  },

  whoami: async () => {
    const stats = await fetchGitHubStats();
    const isWide = window.innerWidth >= 1000;
    const row = (label: string, value: string, url?: string) =>
      profileRow(label, value, isWide, url);
    const stack = (category: string) =>
      PORTFOLIO_DATA.stack.find(item => item.category === category)?.tech ?? "";
    const { social } = PORTFOLIO_DATA;

    const info: FormattedOutput[] = [
      isWide
        ? profileHeader("vinic@vncsmnl")
        : [text.accent("vinic@vncsmnl", true)],
      row("OS", PC_INFO.os),
      row("Host", "Aequitas Tech"),
      row("Kernel", "Senior Developer"),
      row("Shell", PC_INFO.shell),
      row("Location", PORTFOLIO_DATA.about.location),
      [],
      row("Languages", PORTFOLIO_DATA.about.skills),
      row("Stack.Frontend", stack("Frontend")),
      row("Stack.Backend", stack("Backend")),
      row("Stack.Database", stack("Database")),
      [],
      row("Research.Degree", "PhD student, Computer Science"),
      row("Research.Topics", "Bioinformatics, MSA, parallel search"),
      [],
      isWide ? profileHeader("- Contact") : [text.accent("- Contact", true)],
      row("Email", PORTFOLIO_DATA.email, `mailto:${PORTFOLIO_DATA.email}`),
      row("GitHub", "vncsmnl", social.github),
      row("LinkedIn", "vncsmnl", social.linkedin),
      row("Website", "vini.thedev.id", social.portfolio),
      ...(stats
        ? [
            isWide
              ? profileHeader("- GitHub Stats")
              : [text.accent("- GitHub Stats", true)],
            row("Repos", stats.repos),
            row("Stars", stats.stars),
            row("Followers", stats.followers),
          ]
        : []),
    ];

    if (!isWide) {
      return {
        content: [
          // Phones fit about 34 columns, so crop the shoulders, not the face.
          ...PORTRAIT.map(line => text.default(`${line.slice(8, 41)}\n`)),
          text.default("\n"),
          ...info.flatMap(line => [...line, text.default("\n")]),
        ],
        error: false,
        revealBySegment: true,
      };
    }

    const height = Math.max(PORTRAIT.length, info.length);
    return {
      content: Array.from({ length: height }, (_, index) => [
        text.default((PORTRAIT[index] ?? "").padEnd(PORTRAIT_WIDTH + 3)),
        ...(info[index] ?? []),
        text.default("\n"),
      ]).flat(),
      error: false,
      revealBySegment: true,
    };
  },

  work: async () => ({
    content: combine(createHeader("CURRENT NODE"), [
      text.default("Senior Developer at Aequitas Tech.\n"),
      text.muted(
        "Data architecture, service integration, cataloging pipelines, and local LLM workflows.\n"
      ),
    ]),
    error: false,
  }),

  research: async () => ({
    content: combine(createHeader("RESEARCH THREAD"), [
      text.default(
        "Computer Science shaped by a Biomedicine background: bioinformatics, multiple sequence alignment, parallel search, and algorithm optimization.\n\n"
      ),
      ...createLink("PA-Star3:", "https://github.com/vncsmnl/astar_msa"),
      text.muted("The path continues through `projects`.\n"),
    ]),
    error: false,
  }),

  secrets: async () => {
    const found = getSecretProgress();
    const traces: [SecretId, string][] = [
      ["signal", "UNKNOWN SIGNAL"],
      ["root", "ROOT NOTE"],
      ["rwx", "PERMISSION MANUAL"],
      ["bigon", "COMPLEXITY MANUAL"],
    ];
    return {
      content: combine(createHeader("TRACE INDEX"), [
        text.accent(
          `${found.length}/${SECRET_IDS.length} traces recovered\n\n`,
          true
        ),
        ...traces.flatMap(([id, label], index) => [
          text.muted(`${String(index + 1).padStart(2, "0")} `),
          found.includes(id)
            ? text.primary(`${label} [RECOVERED]\n`, true)
            : text.muted(`${label} [SEALED]\n`),
        ]),
        ...(found.length === SECRET_IDS.length
          ? [
              text.default("\n"),
              text.accent("ACHIEVEMENT UNLOCKED: CARTOGRAPHER\n", true),
            ]
          : []),
      ]),
      error: false,
    };
  },

  fastfetch: async () => {
    const logo = [
      "      /\\",
      "     /  \\",
      "    / /\\ \\",
      "   / /  \\ \\",
      "  / /____\\ \\",
      " /__________\\",
    ];
    const details: [string, string][] = [
      ["OS", PC_INFO.os],
      ["Host", PC_INFO.host],
      ["Kernel", PC_INFO.kernel],
      ["Uptime", PC_INFO.uptime],
      ["Packages", PC_INFO.packages],
      ["Shell", PC_INFO.shell],
      ["Display", PC_INFO.display],
      ["WM", PC_INFO.wm],
      ["Terminal", PC_INFO.terminal],
      ["CPU", PC_INFO.cpu],
      ["GPU", PC_INFO.gpu],
      ["Memory", PC_INFO.memory],
      ["Locale", PC_INFO.locale],
    ];
    const isWide = typeof window === "undefined" || window.innerWidth >= 780;

    if (isWide) {
      const account = "vinic@vncsmnl";
      const rows: FormattedOutput = [
        text.accent(`${logo[0].padEnd(18)}  ${account}\n`, true),
        text.accent(
          `${logo[1].padEnd(18)}  ${"-".repeat(account.length)}\n`,
          true
        ),
      ];
      const lines = Math.max(logo.length, details.length + 2);

      for (let index = 2; index < lines; index++) {
        const logoLine = logo[index] ?? "";
        const detail = details[index - 2];
        rows.push(
          text.accent(`${logoLine.padEnd(18)}  `, true),
          ...(detail
            ? [
                text.primary(`${detail[0].padEnd(10)} `, true),
                text.default(`${detail[1]}\n`),
              ]
            : [text.default("\n")])
        );
      }
      return { content: rows, error: false };
    }

    return {
      content: [
        ...logo.map(line => text.accent(line + "\n", true)),
        text.accent("vinic@vncsmnl\n", true),
        text.muted("-------------\n"),
        ...details.flatMap(([label, value]) => [
          text.primary(`${label.padEnd(10)} `, true),
          text.default(`${value}\n`),
        ]),
      ],
      error: false,
    };
  },

  setup: async () => ({
    content: combine(
      createHeader("VNCSMNL WORKSTATION"),
      [
        text.muted(
          "This node is a Fedora Workstation 44 x86_64 running with GPU acceleration.\n\n"
        ),
      ],
      ...PC_SETUP_SECTIONS.map(section =>
        combine(
          [text.default("\n")],
          [text.primary(`${section.title}\n`, true)],
          ...section.fields.map(([label, value]) =>
            combine(
              [text.primary(`  ${label.padEnd(15)}`, true)],
              [text.default(`${value}\n`)]
            )
          )
        )
      )
    ),
    error: false,
  }),

  fortune: async () => {
    const fortunes = [
      "A* finds paths. Curiosity finds doors.",
      "Every permission bit keeps a story.",
      "Not every model needs a cloud.",
      "A better heuristic can change the whole search.",
      "The map is a suggestion.",
      "Parallelism depends on the shape of the work.",
      "Some complexity only appears after you inspect it.",
      "The terminal is only pretending to be a shell.",
    ];
    const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
    return {
      content: combine(createHeader("ARCHIVE FRAGMENT"), [
        text.accent(`“${fortune}”\n`),
      ]),
      error: false,
    };
  },

  matrix: async () => {
    const symbols = "0123456789ABCDEF";
    const rain = Array.from({ length: 10 }, () =>
      Array.from(
        { length: 42 },
        () => symbols[Math.floor(Math.random() * symbols.length)]
      ).join("")
    ).join("\n");
    return {
      content: combine(createHeader("MATRIX SIGNAL"), [
        text.accent(rain + "\n"),
        text.muted("\nSignal lost.\n"),
      ]),
      error: false,
    };
  },

  email: async () => {
    const output = [
      text.primary("📧 Email: ", true),
      text.secondary(PORTFOLIO_DATA.email),
      text.default("\n"),
    ];
    return { content: output, error: false };
  },

  social: async () => {
    const output = combine(
      createHeader("SOCIAL NETWORKS"),
      createLink("GitHub:", PORTFOLIO_DATA.social.github),
      createLink("LinkedIn:", PORTFOLIO_DATA.social.linkedin),
      createLink("Twitter:", PORTFOLIO_DATA.social.twitter),
      createLink("Portfolio:", PORTFOLIO_DATA.social.portfolio),
      createLink("Linktree:", PORTFOLIO_DATA.social.linktree)
    );
    return { content: output, error: false };
  },

  projects: async () => {
    const projectItems = PORTFOLIO_DATA.projects.flatMap((project, idx) =>
      createListItem(idx + 1, project.name, project.description, project.link)
    );

    const output = combine(createHeader("MY PROJECTS"), projectItems);
    return { content: output, error: false };
  },

  map: async () => {
    const siteLinks = Object.entries(SITE_DESTINATIONS).flatMap(
      ([slug, destination]) => createLink(`${slug}:`, destination.url)
    );
    const projectLinks = PORTFOLIO_DATA.projects.flatMap(project =>
      createLink(`${project.name}:`, project.link)
    );

    return {
      content: combine(createHeader("NETWORK MAP"), [
        text.primary("SITES\n", true),
        ...siteLinks,
        text.default("\n"),
        text.primary("PROJECTS\n", true),
        ...projectLinks,
        text.muted("\nUNKNOWN NODE: signal detected. Try `scan`.\n"),
        text.default("Use `open <name>` to jump to a destination.\n"),
      ]),
      error: false,
    };
  },

  open: async args => openDestination(args.join(" ")),

  // Hidden command: the map's unknown node leaves this trail.
  scan: async () => ({
    content: combine(createHeader("SIGNAL FOUND"), [
      text.muted("The root left a note for curious guests.\n"),
      text.primary("Try `sudo -i`.\n"),
    ]),
    error: false,
    secretId: "signal",
  }),

  man: async args => {
    const topic = args.join(" ");
    if (topic === "rwx") {
      return {
        content: combine(createHeader("MANUAL FRAGMENT: RWX"), [
          text.default("Three bits decide what a file can do.\n"),
          text.muted("The same symbols name a tool in this network.\n\n"),
          text.primary("Another manual may explain how code grows.\n"),
          text.muted("Try `man bigon`.\n"),
          ...createLink("Project:", "https://github.com/vncsmnl/rwx"),
        ]),
        error: false,
        secretId: "rwx",
      };
    }
    if (topic === "bigon") {
      return {
        content: combine(createHeader("MANUAL FRAGMENT: BIGON"), [
          text.default("Static analysis found a live signal.\n"),
          text.muted("No source was executed to reach this point.\n\n"),
          text.primary("All traces converge. Check `secrets`.\n"),
          ...createLink("Project:", "https://github.com/vncsmnl/BigON"),
        ]),
        error: false,
        secretId: "bigon",
      };
    }
    return {
      content: [text.error(`No manual entry for ${topic || "that topic"}.\n`)],
      error: true,
    };
  },

  stack: async () => {
    const stackItems = PORTFOLIO_DATA.stack.flatMap(item =>
      createBullet(item.category, item.tech)
    );

    const output = combine(createHeader("TECH STACK"), stackItems);
    return { content: output, error: false };
  },

  blog: async () => {
    const output = combine(
      createHeader("MY BLOG"),
      [
        text.default("Check my articles about web\n"),
        text.default("development, best practices, and tech insights.\n\n"),
      ],
      createLink("Blog:", DESTINATIONS.blog.url)
    );
    return { content: output, error: false };
  },

  videos: async () => {
    const output = combine(
      createHeader("YOUTUBE VIDEOS"),
      [
        text.default("Subscribe to my channel for tutorials and\n"),
        text.default("tech content.\n\n"),
      ],
      createLink("YouTube:", DESTINATIONS.videos.url)
    );
    return { content: output, error: false };
  },

  podcasts: async () => {
    const output = combine(
      createHeader("SPOTIFY PODCASTS"),
      [
        text.default(
          "Coming soon! Listen to my podcast episodes on Spotify.\n\n"
        ),
      ],
      createLink("Spotify:", DESTINATIONS.podcasts.url)
    );
    return { content: output, error: false };
  },

  resume: async () => {
    const output = combine(
      createHeader("RESUME"),
      createLink("Download:", PORTFOLIO_DATA.resume),
      createLink("View online:", "https://vinicius.is-a.dev/cv/")
    );
    return { content: output, error: false };
  },

  history: async () => {
    const output = combine(createHeader("COMMAND HISTORY"), [
      text.default("Use arrow keys "),
      text.primary("(↑ ↓)", true),
      text.default(" to navigate through command history.\n"),
    ]);
    return { content: output, error: false };
  },

  gui: async () => {
    return openDestination("portfolio");
  },

  sudo: async (args: string[]) => {
    if (args.join(" ").toLowerCase() === "-i") {
      return {
        content: combine(
          createHeader("ROOT ACCESS GRANTED"),
          [
            text.accent("You found the hidden node.\n", true),
            text.default("No root here. Just another door.\n"),
            text.primary("Try `man rwx`.\n\n"),
          ],
          createLink("Next node:", PORTFOLIO_DATA.projects[0].link)
        ),
        error: false,
        secretId: "root",
      };
    }

    const packages = [
      "react",
      "typescript",
      "vite",
      "tailwindcss",
      "nodejs",
      "npm",
      "webpack",
      "babel",
      "eslint",
      "prettier",
      "jest",
      "cypress",
      "docker",
      "kubernetes",
      "postgresql",
      "mongodb",
      "redis",
      "nginx",
      "apache",
      "git",
      "github-cli",
      "python",
      "pip",
      "django",
      "flask",
      "fastapi",
      "express",
      "nestjs",
      "nextjs",
      "gatsby",
      "nuxt",
      "vue",
      "angular",
      "svelte",
      "solid",
      "prisma",
      "graphql",
      "apollo",
      "trpc",
      "zod",
      "yup",
      "formik",
      "axios",
      "fetch",
      "websocket",
      "socket.io",
      "webrtc",
      "pwa",
      "electron",
      "tauri",
      "capacitor",
      "react-native",
      "expo",
      "flutter",
    ];

    // Generate random fake update output
    const generateUpdateLines = () => {
      const lines: FormattedOutput = [];
      const numPackages = Math.floor(Math.random() * 8) + 5; // 5-12 packages

      for (let i = 0; i < numPackages; i++) {
        const pkg = packages[Math.floor(Math.random() * packages.length)];
        const oldVersion = `${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 20)}.${Math.floor(Math.random() * 10)}`;
        const newVersion = `${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 20)}.${Math.floor(Math.random() * 10)}`;
        const size = Math.floor(Math.random() * 500) + 50;

        lines.push(
          text.default("Get:" + (i + 1) + " "),
          text.accent("stable/main ", true),
          text.default(pkg + " "),
          text.muted(oldVersion + " -> "),
          text.primary(newVersion, true),
          text.default(" [" + size + " kB]\n")
        );
      }

      const totalSize = Math.floor(Math.random() * 5000) + 1000;
      const speed = Math.floor(Math.random() * 3000) + 500;
      const time = Math.floor(totalSize / speed);

      lines.push(
        text.default("\nFetched "),
        text.primary(totalSize + " kB", true),
        text.default(" in "),
        text.accent(time + "s", true),
        text.default(" ("),
        text.secondary(speed + " kB/s"),
        text.default(")\n\n")
      );

      lines.push(
        text.default("Reading package lists... "),
        text.accent("Done\n", true)
      );

      lines.push(
        text.default("Building dependency tree... "),
        text.accent("Done\n", true)
      );

      lines.push(
        text.default("Reading state information... "),
        text.accent("Done\n", true)
      );

      lines.push(text.accent("\n✓ All packages are up to date!\n", true));

      return lines;
    };

    // Detect if it's an update command
    const fullCommand = args.join(" ").toLowerCase();
    const isUpdateCommand =
      fullCommand.includes("update") ||
      fullCommand.includes("upgrade") ||
      fullCommand.includes("install") ||
      args.length === 0;

    if (isUpdateCommand) {
      const output = combine(
        [text.primary("[sudo] ", true), text.default("password for user: ")],
        [text.muted("***************\n\n")],
        [text.accent("Reading package lists... Done\n", true)],
        [text.default("Building dependency tree\n")],
        [text.default("Reading state information... Done\n\n")],
        generateUpdateLines()
      );

      return { content: output, error: false };
    } else {
      return {
        content: [
          text.primary("[sudo] ", true),
          text.default("password for user: "),
          text.muted("***************\n\n"),
          text.error(`sudo: ${args[0]}: command not found\n`),
        ],
        error: false,
      };
    }
  },

  clear: async () => {
    // This command is handled specially in the Terminal component
    return { content: "CLEAR", error: false };
  },

  reload: async () => {
    // This command is handled specially in the Terminal component
    return { content: "RELOAD", error: false };
  },
};

export async function getCommandOutput(input: string): Promise<CommandOutput> {
  const trimmed = input.trim().toLowerCase();
  const [command, ...args] = trimmed.split(/\s+/);

  // Handle special commands
  if (command === "clear") {
    return { content: "CLEAR", error: false };
  }

  if (command === "reload") {
    return { content: "RELOAD", error: false };
  }

  // Execute command
  if (Object.hasOwn(commands, command)) {
    try {
      return await commands[command](args);
    } catch (error) {
      return {
        content: [
          text.error("Error executing command: "),
          text.error(error instanceof Error ? error.message : "Unknown error"),
          text.default("\n"),
        ],
        error: true,
      };
    }
  }

  // Unknown command
  return {
    content: [
      text.error(`Command not found: ${command}. `),
      text.default("Type "),
      text.primary("help", true),
      text.default(" for available commands.\n"),
    ],
    error: true,
  };
}
