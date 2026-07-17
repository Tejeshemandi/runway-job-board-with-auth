-- Optional: seed a few sample jobs so the board isn't empty on first run.
-- Run this after schema.sql in the Supabase SQL editor.

insert into jobs (role, company, location, work_mode, job_type, salary_min, salary_max, currency, tags, description, requirements, company_site, posted_at, closes_at)
values
(
  'Frontend Engineer', 'Northwind Labs', 'Bengaluru, IN', 'Hybrid', 'Full-time',
  1200000, 1800000, 'INR',
  array['React', 'TypeScript', 'Tailwind'],
  'Own the customer-facing dashboard end to end — from component architecture to shipping polished, accessible UI.',
  array['2+ years building production React/TypeScript apps', 'Comfort with design systems', 'Solid accessibility fundamentals'],
  'https://example.com', current_date - 5, current_date + 20
),
(
  'Backend Engineer — Node.js', 'Hitech Systems', 'Hyderabad, IN', 'Onsite', 'Full-time',
  1000000, 1600000, 'INR',
  array['Node.js', 'PostgreSQL', 'REST APIs'],
  'Design and maintain the services that power our job-matching engine.',
  array['Strong Node.js/Express experience', 'Hands-on PostgreSQL experience', 'CI/CD familiarity'],
  'https://example.com', current_date - 3, current_date + 14
),
(
  'Data Analyst', 'Lumen Analytics', 'Remote', 'Remote', 'Full-time',
  800000, 1300000, 'INR',
  array['Python', 'SQL', 'Power BI'],
  'Turn messy operational data into dashboards leadership actually trusts.',
  array['Strong SQL + one BI tool', 'Python for data cleaning', 'Clear stakeholder communication'],
  'https://example.com', current_date - 7, current_date + 10
);
