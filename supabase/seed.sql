-- ============================================================================
-- seed.sql
-- Initial content for Carl C. Ronquillo's portfolio (all editable in admin)
-- ============================================================================

-- Site Settings (singleton)
insert into public.site_settings (id, show_experience, show_certificates, resume_path, resume_updated_at)
values (true, true, true, null, null)
on conflict (id) do nothing;

-- Profile (singleton)
insert into public.profile (id, full_name, headline, bio, location, photo_path, photo_alt)
values (
  true,
  'Carl C. Ronquillo',
  'Full stack web developer building ML and LLM applications.',
  'Fourth-year Computer Science student at Pamantasan ng Lungsod ng Pasig. I build full stack web apps and connect machine learning and LLM features to real interfaces.',
  'Pasig City, Philippines',
  null,
  null
)
on conflict (id) do nothing;

-- Contacts (singleton)
insert into public.contacts (id, email, linkedin_url, github_url)
values (
  true,
  'carlronquillo05@gmail.com',
  'https://www.linkedin.com/in/carl-ronquillo',
  'https://github.com/carl-ronquillo'
)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Skill Categories & Skills
-- ----------------------------------------------------------------------------
do $$
declare
  cat_lang uuid;
  cat_backend uuid;
  cat_frontend uuid;
  cat_db uuid;
  cat_ml uuid;
  cat_tools uuid;
begin
  if not exists (select 1 from public.skill_categories) then
    insert into public.skill_categories (name, sort_order) values ('Languages', 1) returning id into cat_lang;
    insert into public.skill_categories (name, sort_order) values ('Backend', 2) returning id into cat_backend;
    insert into public.skill_categories (name, sort_order) values ('Frontend', 3) returning id into cat_frontend;
    insert into public.skill_categories (name, sort_order) values ('Databases', 4) returning id into cat_db;
    insert into public.skill_categories (name, sort_order) values ('Machine Learning & AI', 5) returning id into cat_ml;
    insert into public.skill_categories (name, sort_order) values ('Developer Tools', 6) returning id into cat_tools;

    -- Languages
    insert into public.skills (category_id, name, sort_order) values
      (cat_lang, 'PHP', 1),
      (cat_lang, 'Python', 2),
      (cat_lang, 'JavaScript', 3),
      (cat_lang, 'TypeScript', 4),
      (cat_lang, 'Java', 5),
      (cat_lang, 'SQL', 6),
      (cat_lang, 'Dart', 7),
      (cat_lang, 'GLSL', 8);

    -- Backend
    insert into public.skills (category_id, name, sort_order) values
      (cat_backend, 'Laravel', 1),
      (cat_backend, 'Node.js', 2),
      (cat_backend, 'Express.js', 3),
      (cat_backend, 'Flask', 4),
      (cat_backend, 'FastAPI', 5),
      (cat_backend, 'Supabase Edge Functions', 6),
      (cat_backend, 'Deno', 7),
      (cat_backend, 'Zod', 8);

    -- Frontend
    insert into public.skills (category_id, name, sort_order) values
      (cat_frontend, 'React', 1),
      (cat_frontend, 'Next.js', 2),
      (cat_frontend, 'InertiaJS', 3),
      (cat_frontend, 'Bootstrap', 4),
      (cat_frontend, 'Tailwind CSS', 5),
      (cat_frontend, 'Chart.js', 6),
      (cat_frontend, 'Flutter', 7),
      (cat_frontend, 'Riverpod', 8),
      (cat_frontend, 'WebGL', 9);

    -- Databases
    insert into public.skills (category_id, name, sort_order) values
      (cat_db, 'PostgreSQL', 1),
      (cat_db, 'MySQL', 2),
      (cat_db, 'MongoDB', 3),
      (cat_db, 'Supabase', 4),
      (cat_db, 'SQLite', 5),
      (cat_db, 'Drift', 6),
      (cat_db, 'SQLCipher', 7);

    -- Machine Learning & AI
    insert into public.skills (category_id, name, sort_order) values
      (cat_ml, 'TensorFlow', 1),
      (cat_ml, 'Keras', 2),
      (cat_ml, 'PyTorch Geometric', 3),
      (cat_ml, 'Scikit-learn', 4),
      (cat_ml, 'Pandas', 5),
      (cat_ml, 'NumPy', 6),
      (cat_ml, 'HuggingFace sentence-transformers', 7),
      (cat_ml, 'LangChain', 8),
      (cat_ml, 'Groq API', 9),
      (cat_ml, 'OpenAI GPT-OSS', 10),
      (cat_ml, 'OpenRouter API', 11),
      (cat_ml, 'Cloudflare Workers AI', 12);

    -- Developer Tools
    insert into public.skills (category_id, name, sort_order) values
      (cat_tools, 'Git', 1),
      (cat_tools, 'GitHub', 2),
      (cat_tools, 'Docker', 3),
      (cat_tools, 'Docker Hub', 4),
      (cat_tools, 'Postman', 5),
      (cat_tools, 'Jira', 6),
      (cat_tools, 'Figma', 7),
      (cat_tools, 'Draw.io', 8),
      (cat_tools, 'Jupyter Notebooks', 9),
      (cat_tools, 'Google Sheets API', 10),
      (cat_tools, 'PayMongo API', 11),
      (cat_tools, 'Arduino/HC-05 Bluetooth (IoT)', 12),
      (cat_tools, 'Cursor', 13),
      (cat_tools, 'GitHub Copilot', 14),
      (cat_tools, 'Claude', 15),
      (cat_tools, 'Google Antigravity', 16),
      (cat_tools, 'Vercel', 17),
      (cat_tools, 'GitHub Actions', 18),
      (cat_tools, 'Android SDK', 19);
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Projects (4 seeded projects, no media yet so placeholders display cleanly)
-- ----------------------------------------------------------------------------
insert into public.projects (
  slug, title, summary, details, highlights, role,
  start_date, end_date, is_ongoing, duration_label,
  team_type, team_size, team_members, tech_stack,
  repo_url, repo_is_private, live_url,
  is_visible, is_featured, sort_order
) values
(
  'studiosprint',
  'StudioSprint: Smart Workforce Optimization Platform',
  'Multi-tenant workforce optimization platform for startup tech companies with a Python and FastAPI ML engine for predictive project timelines and resource allocation.',
  'Built a multi-tenant workforce optimization platform tailored for startup engineering teams. The application pairs a Laravel and React/InertiaJS web interface with a Python FastAPI machine learning service that forecasts project timelines and matches developers to tasks.',
  array[
    'Integrated OpenAI GPT-OSS for intelligent workflow assistance',
    'Connected the Graph Neural Network developer-task matching engine to the interface',
    'Built an AI chatbot over WebSockets for real-time team support',
    'Implemented direct messaging across team workspaces'
  ],
  'Full Stack Developer',
  '2026-01',
  null,
  false,
  '2026',
  'team',
  3,
  array[]::text[],
  array['Laravel', 'React', 'InertiaJS', 'PostgreSQL', 'Python', 'FastAPI', 'PyTorch Geometric', 'OpenAI GPT-OSS', 'WebSockets'],
  null,
  false,
  null,
  true,
  true,
  1
),
(
  'lumora',
  'Lumora: AI-Powered E-commerce Platform for Local Artisan Merchants',
  'Two-sided marketplace for handmade and creative-arts merchants with NLP smart search and automatic product tagging.',
  'Developed a two-sided marketplace connecting local artisan merchants with buyers. Combined core storefront and merchant workflows with natural language smart search and automated product tagging powered by Python.',
  array[
    'Built core marketplace functionalities for buyers and artisan merchants',
    'Integrated NLP smart search for natural-language product discovery',
    'Added automatic product tagging to streamline merchant listings'
  ],
  'Full Stack Developer',
  '2026-01',
  null,
  false,
  '2026',
  'team',
  3,
  array[]::text[],
  array['PHP', 'JavaScript', 'Python'],
  null,
  false,
  null,
  true,
  false,
  2
),
(
  'bayt-al-qudra',
  'Bayt Al Qudra Physiotherapy Clinic Management System',
  'Three-role clinic platform for Admins, Therapists, and Patients with an AI assistant chatbot and PayMongo booking payments.',
  'Engineered a three-role physiotherapy clinic management system supporting Admin, Therapist, and Patient workflows. Streamlined appointment scheduling, clinic guidance, and online or in-person payment handling.',
  array[
    'Built an AI assistant chatbot using the Groq LLM API for FAQs, booking help, and site guidance',
    'Implemented appointment booking and payment flows with PayMongo online payments and pay-at-clinic options'
  ],
  'Full Stack Developer',
  '2026-01',
  null,
  false,
  '2026',
  'team',
  3,
  array[]::text[],
  array['Laravel', 'PHP', 'Groq API', 'PayMongo'],
  null,
  false,
  null,
  true,
  false,
  3
),
(
  'alumni-employability-tracer',
  'Alumni Employability Prediction Tracer Website',
  'Graduate tracer web app for PLP that forecasts alumni career trajectories with ARIMA, Linear Regression, and Random Forest.',
  'Built a graduate tracer web application for Pamantasan ng Lungsod ng Pasig to track alumni outcomes and forecast career trajectories. I owned the administrator side, covering the dashboard, record management, and prediction displays.',
  array[
    'Developed the administrator dashboard for institutional oversight',
    'Implemented alumni record management workflows',
    'Built prediction displays visualizing ARIMA, Linear Regression, and Random Forest outputs'
  ],
  'Full Stack Developer',
  '2026-02',
  '2026-05',
  false,
  'Feb 2026 – May 2026',
  'team',
  3,
  array[]::text[],
  array['Python', 'ARIMA', 'Scikit-learn'],
  null,
  false,
  null,
  true,
  false,
  4
),
(
  'zuno-workout-planner',
  'Zuno: Offline-First Workout Planner & Nutrition Tracker',
  'Offline-first Android fitness and nutrition app built with Flutter, encrypted Drift/SQLCipher local storage, Supabase Edge Functions, and a multi-provider AI coach.',
  E'Engineered an offline-first Android workout planner and nutrition tracker designed for experienced lifters. Local workouts, sets, rest timers, body metrics, and cached foods run entirely on device via Drift and SQLCipher with an outbox sync queue backed by Supabase Postgres and Row Level Security.\n\nBuilt a rule-based progression and recovery engine alongside optional AI coaching and meal photo estimation powered by Supabase Edge Functions, plus a floating Android overlay rest timer, barcode food scanning, and a dedicated admin approval dashboard.',
  array[
    'Built offline-first local persistence and sync outbox using Drift and encrypted SQLCipher storage',
    'Implemented an unordered workout checklist, double progression and plateau detection rules, and a floating Android overlay rest timer',
    'Created nutrition tracking with Mifflin-St Jeor macro targets, USDA FoodData Central proxy, barcode scanning, and AI meal photo estimation',
    'Developed 8 Supabase Edge Functions in Deno covering multi-provider AI coaching (Groq, OpenRouter, Cloudflare Workers AI), Gmail SMTP notifications, and GDPR data export',
    'Added a dedicated admin dashboard for user approvals, AI rate limits, exercise catalog management, and audit logging'
  ],
  'Mobile & Full Stack Developer',
  '2026-12',
  null,
  true,
  'Dec 2026 – Present',
  'solo',
  1,
  array[]::text[],
  array['Flutter', 'Dart', 'Riverpod', 'Drift', 'SQLCipher', 'Supabase', 'PostgreSQL', 'Supabase Edge Functions', 'Deno', 'Groq API', 'OpenRouter API', 'Cloudflare Workers AI', 'GitHub Actions'],
  null,
  true,
  null,
  true,
  false,
  5
),
(
  'ronquillo-portfolio',
  'Personal Developer Portfolio & Private CMS',
  'Editorial portfolio and private admin CMS built with Next.js 16, React 19, TypeScript, Supabase, and a custom zero-dependency WebGL liquid-wave and particle shader.',
  E'Designed and engineered this personal portfolio and private content management system from scratch with zero external animation or icon libraries. Public pages use Next.js 16 Cache Components and cookie-less Supabase reads for fast static delivery, paired with a custom raw WebGL background rendering liquid waves and 3D additive floating particles.\n\nBuilt a private admin dashboard protected by Supabase Auth, an admin allowlist table, Row Level Security, and server-side Zod validation for managing profile details, projects, skills, certificates, experiences, media uploads, and PDF resume storage.',
  array[
    'Authored a zero-dependency raw WebGL renderer combining a scroll-reactive liquid-wave fragment shader with 3D additive floating spark particles',
    'Built a private admin CMS with Supabase Auth, RLS policies, Zod schema validation, magic-byte PDF verification, and instant cache tag invalidation',
    'Integrated a live 365-day GitHub contribution heatmap, interactive project story modal, and scroll-driven experience timeline',
    'Deployed on Vercel with custom domain routing, strict security headers, and a GitHub Actions keep-alive cron workflow for Supabase'
  ],
  'Full Stack Developer',
  '2026-12',
  null,
  true,
  'Dec 2026 – Present',
  'solo',
  1,
  array[]::text[],
  array['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'WebGL', 'GLSL', 'Zod', 'Vercel', 'GitHub Actions'],
  'https://github.com/carl-ronquillo/ronquillo-tech',
  false,
  'https://carlronquillo.tech',
  true,
  false,
  6
)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- Certificates (7 seeded certificates, no credential URLs yet)
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from public.certificates) then
    insert into public.certificates (title, issuer, issued_on, credential_url, details, skills, is_visible, sort_order) values
    (
      'Responsive Web Design',
      'freeCodeCamp',
      null,
      null,
      'Completed projects covering semantic HTML, responsive CSS layouts, Flexbox, CSS Grid, and web accessibility.',
      array['HTML', 'CSS', 'Responsive Design', 'Flexbox', 'CSS Grid', 'Accessibility'],
      true,
      1
    ),
    (
      'Front End Development Libraries',
      'freeCodeCamp',
      null,
      null,
      'Built interactive single-page interfaces using component architecture, state management, and utility styling.',
      array['React', 'Redux', 'Bootstrap', 'jQuery', 'Sass'],
      true,
      2
    ),
    (
      'Back End Development and APIs',
      'freeCodeCamp',
      null,
      null,
      'Designed RESTful backend services and database-backed endpoints with Node.js, Express.js, and MongoDB.',
      array['Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
      true,
      3
    ),
    (
      'AI Engineer for Developers Associate',
      'DataCamp',
      null,
      null,
      'Applied LLM application patterns, embeddings, and orchestration frameworks to software development.',
      array['LLM Application Development', 'OpenAI API', 'LangChain', 'Hugging Face'],
      true,
      4
    ),
    (
      'Prompt Engineering with the OpenAI API',
      'DataCamp',
      null,
      null,
      'Structured reliable prompts, few-shot patterns, and output formatting workflows using the OpenAI API.',
      array['OpenAI API', 'Prompt Engineering Practices'],
      true,
      5
    ),
    (
      'AWS Cloud Practitioner (CLF-C02) Track',
      'DataCamp',
      null,
      null,
      'Studied core AWS cloud architecture, security, pricing, and managed infrastructure concepts.',
      array['Amazon Web Services (AWS)', 'Cloud Computing'],
      true,
      6
    ),
    (
      'Python Essentials 1',
      'Cisco Networking Academy',
      null,
      null,
      'Covered core Python syntax, data types, control flow, and modular function design.',
      array['Python', 'Programming Fundamentals', 'Data Types', 'Control Flow', 'Functions'],
      true,
      7
    );
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Experience (one placeholder row until real entries exist)
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from public.experiences) then
    insert into public.experiences (
      role, company, location, start_date, end_date, is_current, bullets, is_placeholder, is_visible, sort_order
    ) values (
      'Your first role goes here',
      'Placeholder Experience Entry',
      'Pasig City, Philippines',
      '2026',
      null,
      false,
      array[
        'Replace or hide this placeholder entry from the Experience section in the admin dashboard once you add your first internship or role.'
      ],
      true,
      true,
      1
    );
  end if;
end $$;
