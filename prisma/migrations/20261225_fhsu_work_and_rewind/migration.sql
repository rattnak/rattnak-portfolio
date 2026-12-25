-- Content for the work at FHSU, Rewind and GitHub Universe.
--
-- Changes one row and adds four:
--   ed2go-modern-campus-etl   now live in production; the GitHub link goes,
--                             because the repository is private (visitors get a 404)
--   hubspot-sync, fhsu-curriculum-mapping, rewind   new projects
--   github-universe-2026                            new program
--
-- Running it twice is safe: rows that exist are left alone.
-- legacy_project_id is what makes a row a project (see lib/database.ts), so
-- new projects take the next free numbers.

BEGIN;

UPDATE "Work" SET
  "cardBlurb" = 'Keeps 548 online courses in step between Ed2Go and FHSU''s own catalog, every day, without retyping.',
  "tldr"      = 'A Python pipeline that copies FHSU''s Ed2Go courses into Modern Campus, the system the continuing education team works in. It is live, with 548 courses, and syncs every evening.',
  "outcome"   = '548 courses live',
  "githubUrl" = NULL,
  "content"   = '<p>Ed2Go to Modern Campus is a Python pipeline that keeps the course catalog of FHSU''s Professional and Continuing Education (PCE) department the same in two systems that do not talk to each other.</p>

<h3>The Problem</h3>
<p>PCE offers courses made by Ed2Go, but runs its own catalog and enrollment in Modern Campus. Without a link between the two, someone has to retype a course every time Ed2Go adds, changes or retires one. That is slow, and mistakes are easy to make.</p>

<h3>The Solution</h3>
<p>The pipeline went live in December 2026. It loaded 548 courses, each with a section for 2026 and one for 2027, and now runs every evening.</p>
<ul>
  <li><strong>Extract</strong> asks Ed2Go for the courses it offers and the details of each one.</li>
  <li><strong>Transform</strong> reshapes those details into the fields Modern Campus expects.</li>
  <li><strong>Load</strong> creates or updates each course and its yearly sections, and deactivates courses Ed2Go no longer offers.</li>
  <li><strong>A safe mode</strong> is on by default and writes nothing. Changing the live catalog has to be confirmed on purpose.</li>
  <li><strong>A list of what is left</strong> comes out of every run, for the few steps a person still has to do.</li>
</ul>

<h3>My Contributions</h3>
<p>I built the whole pipeline: the connections to both systems, the rules that translate one catalog into the other, the tests, the safe mode, and the daily job on the university server.</p>'
WHERE "slug" = 'ed2go-modern-campus-etl';

INSERT INTO "Work" (
  "slug","name","categories","skills","kind","cardBlurb","tldr","content",
  "outcome","organizer","startDate","endDate","githubUrl","links","imageUrl",
  "featured","legacy_project_id"
) VALUES
(
  'hubspot-sync',
  'HubSpot Sync',
  ARRAY['DEVELOP']::"WorkCategory"[],
  ARRAY['Python','HubSpot API','SOAP/XML','SQLite'],
  NULL,
  'Copies student contacts from the registration system into HubSpot, so nobody has to type them twice.',
  'A one-way sync that brings student contacts from Destiny One, FHSU''s continuing education registration system, into HubSpot. The first full load handled 355 students with 0 failures.',
  '<h3>The Problem</h3>
<p>FHSU''s Professional and Continuing Education team registers students in one system, Destiny One, and keeps in touch with people in another, HubSpot. Without a link between them, someone has to copy each contact by hand.</p>

<h3>The Solution</h3>
<p>I built a sync in Python that carries contacts from Destiny One to HubSpot on a schedule.</p>
<ul>
  <li><strong>It finds the right person first.</strong> It looks for the student''s ID, then their email, before it creates anyone new.</li>
  <li><strong>It respects what people typed.</strong> It fills in blanks and does not write over a colleague''s work.</li>
  <li><strong>It asks when it is not sure.</strong> Records that conflict wait for a person to decide.</li>
  <li><strong>It is safe to repeat.</strong> Running it again does not make duplicates.</li>
</ul>

<h3>The Result</h3>
<p>It is live. The first full load handled 355 students with 0 failures.</p>',
  '355 students, 0 failures',
  'Fort Hays State University',
  '2026-09-10', NULL, NULL, NULL, NULL, FALSE, 19
),
(
  'fhsu-curriculum-mapping',
  'Curriculum Mapping',
  ARRAY['DEVELOP','DESIGN']::"WorkCategory"[],
  ARRAY['Python','FastAPI','React','PostgreSQL','MCP'],
  NULL,
  'A map of FHSU''s courses and learning outcomes that shows where the gaps are. Zoom in, click, and check.',
  'A curriculum map you can zoom and click through, from the whole university down to a single module. It shows which courses teach which outcomes, and which outcomes nobody covers yet.',
  '<h3>The Problem</h3>
<p>To keep its accreditation, a university has to show that its courses really teach what each program promises. At FHSU that work runs on a licensed tool from another company. I read real program assessment reports to learn what departments need to keep track of.</p>

<h3>What I Am Building</h3>
<p>A map of the whole curriculum: university, college, department, program, course, module. Click a part and it opens up.</p>
<ul>
  <li><strong>Gaps are easy to see.</strong> A report shows which courses cover each outcome, and marks the ones nobody covers.</li>
  <li><strong>People see their own part.</strong> Access follows the role and department of each person.</li>
  <li><strong>It gives advice.</strong> A course can be checked against the university''s own format rules, with suggestions for how to organize its modules.</li>
  <li><strong>An AI assistant can use it too.</strong> It can search the same data and answer questions about it.</li>
</ul>

<h3>Where It Stands</h3>
<p>It is a working prototype that I am still building. It holds FHSU''s real colleges and departments, and most of its courses are sample data for now.</p>',
  NULL,
  'Fort Hays State University',
  '2026-08-31', NULL,
  'https://github.com/rattnak/fhsu-curriculum-mapping-system',
  NULL, NULL, FALSE, 20
),
(
  'rewind',
  'Rewind',
  ARRAY['DEVELOP','DESIGN']::"WorkCategory"[],
  ARRAY['React Native','Expo','TypeScript','UI/UX','Accessibility','FastAPI','Claude API'],
  NULL,
  'Point your phone at a product and hear what it is, what it costs, and which card to use.',
  'A shopping helper you talk to, for older shoppers and people with low vision. Three of us built it in one weekend at Cal Hacks 13.0 in San Francisco.',
  '<h3>The Problem</h3>
<p>Small labels and price tags make shopping alone hard for older people and people with low vision. It is also not clear which items a health savings card (HSA or FSA) will pay for, and most people only find out at the register.</p>

<h3>What We Built</h3>
<p>Rewind answers while you are still in the aisle. Point the phone at a product and it says what it is, what it costs, and which card to use.</p>
<ul>
  <li><strong>You talk to it.</strong> It speaks, listens, and shows captions, with large buttons and high contrast.</li>
  <li><strong>It checks each item</strong> against a list of eligible products and the tax rules.</li>
  <li><strong>It does not guess.</strong> When it is not sure, it says: "I could not confirm eligibility."</li>
</ul>

<h3>My Part</h3>
<p>I did the app and the product design: the camera, the voice, and the screens. Tiea Hapani built the agents, the product lookup, and the eligibility data. Atharv Patil built the backend, the database, and the choice of card.</p>

<h3>Where It Stands</h3>
<p>We had a working demo by the end of the weekend. The cards, balances and payments in it are pretend, and it has not been tested with older or low-vision shoppers yet.</p>',
  NULL,
  'Cal Hacks 13.0',
  '2026-10-23', '2026-10-25',
  'https://github.com/rattnak/rewind',
  NULL, '/projects/rewind/cover.jpg', FALSE, 21
),
(
  'github-universe-2026',
  'GitHub Universe 2026',
  ARRAY['LEADERSHIP']::"WorkCategory"[],
  ARRAY['Community','MCP','AI in education'],
  'Conference',
  'My first GitHub Universe: two days of talks and a workshop on securing MCP, after two invited days at GitHub HQ.',
  'My first GitHub Universe, in San Francisco: two days of talks and workshops, after two days at GitHub headquarters as an invited guest.',
  '## Two days at GitHub headquarters

On October 26 I was invited to spend a day with educators and developers, talking about how students learn to code with AI. The next day I was invited back for GitHub Community Day, where I took a workshop on turning an idea into a GitHub Skills exercise.

## Two days at Universe

On October 28 and 29 I went to my very first GitHub Universe, at the Fort Mason Center. I heard the keynote and talks on AI, accessibility, and the GitHub command line. I also joined a workshop on securing MCP and the Women in Tech reception.

## What I took home

MCP security is still growing up. Some protections hold and some do not, and I am taking that into my own work.',
  NULL,
  'GitHub',
  '2026-10-26', '2026-10-29', NULL, NULL, NULL, FALSE, NULL
)
ON CONFLICT ("slug") DO NOTHING;

COMMIT;
