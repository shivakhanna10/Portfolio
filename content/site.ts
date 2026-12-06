// THE single source of personal content. Edit this file to rebrand the site.
// Components never hard-code names, dates, links or copy.
import type { SiteConfig } from "./types";

export const site: SiteConfig = {
  name: "Shiva Khanna",
  shortName: "Shiva",
  role: "Full Stack Developer",
  tagline: "I design and build full-stack web apps, from the database to the last animation, and ship them to production.",
  location: { city: "Indore", country: "India", timezone: "Asia/Kolkata" },
  availability: { open: true, label: "Open to full-time roles and freelance work" },
  email: "khannasam591@gmail.com",
  url: "https://shivakhanna.netlify.app",
  resumeUrl: "/shiva-khanna-resume.pdf",
  careerStartYear: 2025, // first internship; "years of experience" is always computed from this
  socials: {
    github: "https://github.com/shivakhanna10",
    linkedin: "https://linkedin.com/in/shiva-khanna1010",
    x: "", // empty string = hide the link entirely
    dribbble: "",
  },
  bio: [
    "I'm a full-stack developer and B.Tech Information Technology student at SGSITS, Indore. Across four internships and freelance client work I've designed REST APIs, built React and Next.js interfaces, modelled data in PostgreSQL, MongoDB and SQLite, and deployed more than ten web apps.",
    "My latest client is Jatan Ujala Seva Sanstha, an NGO in Shivpuri: a website they run entirely themselves, on infrastructure that costs them nothing but the domain. I also build agentic AI: Nexus, my LangGraph research assistant, grades its own retrieval, falls back to the web when documents fall short and remembers what each user tells it.",
  ],
  currently: {
    building: "Freelance websites for NGOs and small businesses",
    reading: "",
    learning: "Agentic AI with LangGraph, RAG and multi-agent systems",
  },
  stats: [
    { label: "Deployed apps", value: 10, suffix: "+" },
    { label: "Internships", value: 4 },
    { label: "SIH finals", value: 2 }, // Smart India Hackathon 2024 & 2025
    { label: "Hackathon prizes", value: 2 },
  ],
  projects: [
    {
      slug: "jatan-ujala-ngo", title: "Jatan Ujala Seva Sanstha", year: 2026,
      role: "Freelance full-stack developer", client: "Jatan Ujala Seva Sanstha, Shivpuri", kind: "Client work",
      summary: "A website for a rural-development NGO, with an admin panel that edits every page and a dashboard for supporters.",
      outcome: "The NGO runs the whole site itself; hosting costs nothing but the domain",
      stack: ["Next.js 16", "React 19", "TypeScript", "Cloudflare Workers", "D1", "Drizzle ORM", "R2"],
      accent: "#E09A2D", cover: "/work/jatan-ujala-ngo/cover.png",
      liveUrl: "https://ngo-website.ngo-website.workers.dev/",
      featured: true,
      highlights: [
        "Delivered a public site, an admin panel and a supporter dashboard for a Shivpuri NGO, from requirements to deployment.",
        "Built a content registry that generates every admin form, list and validation from one definition, so the NGO edits all text, photos, events and stories without a developer.",
        "Runs on Cloudflare's free plan (Workers, D1, R2) via OpenNext; the client's only running cost is the domain.",
        "Hardened auth with PBKDF2 hashing, HTTP-only sessions, rate-limited sign-in, sanitised rich text and CSV-injection-safe exports.",
      ],
    },
    {
      slug: "nexus", title: "Nexus", year: 2026,
      role: "AI engineer & full-stack developer", client: "Personal project", kind: "AI agent",
      summary: "An agentic AI research assistant with Corrective RAG, MCP tools and long-term memory.",
      outcome: "A retrieval costs 2 to 4 LLM calls instead of about 20",
      stack: ["Python", "LangGraph", "LangChain", "FAISS", "PostgreSQL", "SQLite", "MCP", "OpenAI", "Gemini", "LangSmith", "Streamlit"],
      accent: "#9B7BFF", cover: "/work/nexus/cover.png", coverAlt: "Nexus, a new chat with suggested questions",
      liveUrl: "https://nexus-assistantgit-9dss4erfsnjxspzkbr6ek8.streamlit.app/",
      repoUrl: "https://github.com/shivakhanna10/nexus-assistant", featured: true,
      highlights: [
        "Built a LangGraph AI agent using LLM tool calling for web search, RAG document retrieval and MCP tools, with streaming.",
        "Implemented Corrective RAG with relevance grading, query rewriting, web-search fallback and parallel retrieval evaluation.",
        "Designed two-tier memory: rolling chat summaries plus persistent long-term user memory with duplicate detection.",
      ],
    },
    {
      slug: "mystery-message", title: "Mystery Message", year: 2025,
      role: "Full-stack developer", client: "Personal project", kind: "Product",
      summary: "An anonymous messaging platform: share a profile link, receive messages from hidden senders.",
      outcome: "Live, with verified sign-up and AI-suggested messages",
      stack: ["Next.js", "TypeScript", "Node.js", "MongoDB", "NextAuth.js", "OpenAI", "Resend", "Zod", "Tailwind CSS", "shadcn/ui"],
      accent: "#5B8CFF", cover: "/work/mystery-message/cover.png",
      liveUrl: "https://mystery-messages-pi.vercel.app/",
      repoUrl: "https://github.com/Anuragkhanna24/Mystery-Message", featured: true,
      highlights: [
        "Built a full-stack anonymous messaging platform: users share a unique profile link and receive messages from hidden senders.",
        "Secured REST API routes with NextAuth.js and JWT, email verification via Resend, and type-safe Zod input validation.",
        "Integrated OpenAI for AI message suggestions with rate limiting, plus a responsive dashboard to manage messages.",
      ],
    },
    {
      slug: "reelspro", title: "ReelsPro", year: 2025,
      role: "Full-stack developer", client: "Personal project", kind: "Product",
      summary: "A Reels-style short-video platform: upload, manage and browse videos in a responsive feed.",
      outcome: "Live, with videos optimised and delivered through ImageKit's CDN",
      stack: ["Next.js", "React", "TypeScript", "Node.js", "NextAuth.js", "MongoDB", "Mongoose", "ImageKit", "DaisyUI"],
      accent: "#3DD6C4", cover: "/work/reelspro/login.png", coverAlt: "ReelsPro, sign-in page",
      liveUrl: "https://reelspro-rosy.vercel.app/",
      repoUrl: "https://github.com/Anuragkhanna24/Reels-Pro", featured: true,
      highlights: [
        "Built a Reels-style short-video platform where users upload, manage and browse videos in a responsive feed.",
        "Secured authentication and API routes with NextAuth.js, and modelled user and video data with MongoDB and Mongoose.",
        "Integrated ImageKit for cloud video storage, real-time optimisation and CDN delivery for smooth playback on any device.",
      ],
    },
    {
      slug: "indore-news-portal", title: "Indore's News Portal", year: 2026,
      role: "Full-stack developer", client: "Maven Cluster Software (internship)", kind: "Internship",
      summary: "A production MERN news portal with an admin dashboard for content, categories and users.",
      outcome: "Live in production on Cloudflare CDN and NeevCloud",
      stack: ["React", "Node.js", "Express", "MongoDB", "Cloudflare"],
      accent: "#FF4D4D", cover: "/work/indore-news-portal/cover.png",
      liveUrl: "https://indorelatest.com/",
      repoUrl: "https://github.com/shivakhanna10/indorelatest", featured: true,
      highlights: [
        "Shipped production features across the frontend, backend and deployment of a MERN news platform with an admin dashboard.",
        "Designed secure REST APIs in Express.js with JWT and role-based access control; served pages and media through Cloudflare CDN.",
      ],
    },
  ],
  experience: [
    { company: "Jatan Ujala Seva Sanstha", role: "Freelance Full Stack Developer", type: "Freelance", start: "2026-11", end: null, location: "Remote · Shivpuri",
      highlights: [
        "Sole developer on the NGO's website, admin panel and supporter dashboard, from brief to launch",
        "Built it on Next.js 16 and Cloudflare Workers, D1 and R2, so the client pays only for the domain",
        "Wrote a plain-language admin guide so staff update every page without a developer",
      ] },
    { company: "ThinkFlow Media", role: "Frontend Developer Intern", type: "Internship", start: "2026-07", end: "2026-09",
      highlights: [
        "Developed SEO-friendly, responsive websites using HTML, CSS and JavaScript",
        "Optimised site structure and page performance",
      ] },
    { company: "Maven Cluster Software", role: "Full Stack Developer Intern", type: "Internship", start: "2026-05", end: "2026-07", location: "Indore",
      highlights: [
        "Shipped production features across all three layers (frontend, backend and deployment) of a MERN news platform",
        "Designed secure REST APIs in Express.js with JWT and RBAC, and optimised MongoDB data models for 3 core entities",
      ] },
    { company: "BoltLabs", role: "Full Stack Developer Intern", type: "Internship", start: "2025-05", end: "2025-08", location: "Indore",
      highlights: [
        "Built admin REST APIs with Node.js, Express.js and Prisma ORM, cutting response time 25% through PostgreSQL indexing",
        "Built reusable React and Tailwind CSS components, cutting page load time 20% and reaching a 92 Lighthouse score",
        "Managed Supabase (PostgreSQL) schemas and migrated 10+ of them with zero downtime",
        "Debugged backend issues and resolved bugs through code review, reducing production incidents",
      ] },
    { company: "Innovation House Technologies", role: "Software Developer Intern", type: "Internship", start: "2025-05", end: "2025-07", location: "New Delhi",
      highlights: [
        "Developed key modules of a Hostel Management System, including React dashboards and backend REST APIs",
        "Handled testing, debugging and technical documentation to keep deployments stable",
      ] },
  ],
  toolbox: {
    "Languages": ["TypeScript", "JavaScript", "Python", "Java", "SQL", "HTML5", "CSS3"],
    "Frontend": ["React", "Next.js", "Tailwind CSS", "GSAP", "Three.js", "Motion", "shadcn/ui", "DaisyUI"],
    "Backend": ["Node.js", "Express", "FastAPI", "REST APIs", "Server Actions", "Rate limiting"],
    "Databases": ["PostgreSQL", "MongoDB", "MySQL", "SQLite / D1", "Supabase", "Prisma", "Drizzle", "Mongoose"],
    "Auth & Security": ["JWT", "NextAuth.js", "OAuth 2.0", "RBAC", "Session auth"],
    "Cloud & DevOps": ["Cloudflare Workers", "AWS S3", "ImageKit", "GitHub Actions", "Vercel", "Netlify", "Git", "Postman"],
    "AI & Agents": ["LangGraph", "LangChain", "LangSmith", "RAG", "Corrective RAG", "MCP", "Tool calling", "OpenAI", "Hugging Face", "FAISS"],
  },
  testimonials: [], // add real quotes here and the "Kind words" section appears
  education: [
    { degree: "B.Tech in Information Technology", school: "Shri Govindram Seksaria Institute of Technology and Science (SGSITS)", location: "Indore", start: 2023, end: 2027, grade: "CGPA 8.2" },
  ],
  achievements: [
    { metric: "2×", title: "Smart India Hackathon finalist", detail: "2024 and 2025, finalist among 500+ teams; a local government piloted our solution." },
    { metric: "95.14", title: "Naukri Campus Young Turks 2025", detail: "Scored in the 95.14 percentile of India's largest skill contest." },
    { metric: "8", title: "Led the YAN Club drone team", detail: "Led an eight-member autonomous drone team at SGSITS, mentored 20+ juniors and organised 3 workshops." },
    { metric: "5+", title: "Hackathon apps shipped", detail: "Five-plus full-stack apps shipped at hackathons, and two prizes won." },
  ],
  resume: {
    phone: "+91-9644789396",
    summary:
      "Full Stack Developer and final-year B.Tech (IT) student with four internships, freelance client work and 10+ deployed apps. Builds React and Next.js frontends, Node.js and Python backends with REST APIs, and PostgreSQL and MongoDB databases. Hands-on with agentic AI and RAG using LangGraph, LangChain, LLM tool calling, MCP and vector search.",
  },
};
