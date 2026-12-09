-- Admin checklist: the studio's month-by-month plan (Admin > Checklist).
-- Each month has a main goal (and any extra goals the admin adds), each
-- broken into smaller tasks the admin ticks off. Admins only.
-- Idempotent: safe to re-run.

create table if not exists checklist_goals (
  id uuid primary key default gen_random_uuid(),
  -- Always the first of the month the goal belongs to.
  month date not null check (extract(day from month) = 1),
  title text not null check (length(trim(title)) between 1 and 120),
  details text check (details is null or length(details) <= 500),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists checklist_goals_month_idx on checklist_goals (month, position);

create table if not exists checklist_tasks (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references checklist_goals (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  details text check (details is null or length(details) <= 500),
  -- An admin page (/admin/...) or an outside https:// link.
  link_url text check (link_url is null or link_url ~ '^(/|https?://)'),
  position integer not null default 0,
  done_at timestamptz,
  done_by uuid references profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists checklist_tasks_goal_idx on checklist_tasks (goal_id, position);

-- Like branding (0018): only the server reads these, with the service role,
-- behind the admin layout and requireAdmin(). Nobody reaches them through
-- the data API.
alter table checklist_goals enable row level security;
alter table checklist_tasks enable row level security;
revoke all on checklist_goals from anon, authenticated;
revoke all on checklist_tasks from anon, authenticated;

-- === Starting plan: January to May 2027 =======================================
-- Only when the checklist is empty, so re-running never brings back goals
-- or tasks the admin deleted.

do $$
declare
  g uuid;
begin
  if exists (select 1 from checklist_goals) then
    return;
  end if;

  -- January
  insert into checklist_goals (month, title, details, position)
  values ('2027-01-01', 'Launch Que online', 'Get the app and the website live and taking real bookings.', 0)
  returning id into g;

  insert into checklist_tasks (goal_id, position, title, details, link_url) values
    (g, 0, 'Buy your domain', 'About $12–20 a year. The app can''t send emails until you have one.', null),
    (g, 1, 'Create your Stripe account', 'Add your business info and bank account. Approval can take a few days.', null),
    (g, 2, 'Connect the app to Supabase and Vercel', 'You create the accounts and Claude does the technical setup.', null),
    (g, 3, 'Add your studio name and logo', null, '/admin/branding'),
    (g, 4, 'Set your services and prices', 'Delete the starter services first.', '/admin/services'),
    (g, 5, 'Set your hours', 'Tuesday–Thursday, 5:30–10:30 PM.', '/admin/hours'),
    (g, 6, 'Set your deposit and cancellation window', null, '/admin/booking'),
    (g, 7, 'Set your rewards', 'Don''t reward Google reviews. Google''s rules don''t allow it.', '/admin/loyalty'),
    (g, 8, 'Test the app with 3–5 friends', 'On their phones: sign up, book, pay a test deposit, then cancel.', null),
    (g, 9, 'Switch Stripe to live payments', null, null),
    (g, 10, 'Fill in the website placeholders', 'Prices, photos, Instagram, phone, email, your story, FAQ answers and reviews.', null),
    (g, 11, 'Copy the pages into Webflow and publish', 'Point the Book buttons at the app''s /book page and Log in at /login.', null),
    (g, 12, 'Set up your Google Business Profile', 'Choose "service area" so your address stays hidden.', null),
    (g, 13, 'Post "New year, new set"', 'Feature the Abstract sets.', null),
    (g, 14, 'Launch your packages', null, null),
    (g, 15, 'Run a January referral bonus', 'Raise the referral reward for the month.', '/admin/loyalty'),
    (g, 16, 'Start posting Valentine''s sets', 'Mid-January.', null);

  -- February
  insert into checklist_goals (month, title, details, position)
  values ('2027-02-01', 'Valentine''s rush + turn on emails', 'Fill your Valentine''s nights and switch on booking emails.', 0)
  returning id into g;

  insert into checklist_tasks (goal_id, position, title, details, link_url) values
    (g, 0, 'Post Valentine''s sets 3–4 times a week', null, null),
    (g, 1, 'Fill Feb 9–11', 'Your prime Valentine''s nights. Valentine''s Day is a Sunday.', '/admin/calendar'),
    (g, 2, 'Turn on app emails', 'Booking confirmations and reminders cut no-shows. Needs your domain.', null),
    (g, 3, 'Upgrade Vercel to Pro', '$20 a month. Vercel''s rules require it once you take real payments.', null),
    (g, 4, 'Ask happy clients for Google reviews', 'Ask at the end of the appointment and text them the link.', null);

  -- March
  insert into checklist_goals (month, title, details, position)
  values ('2027-03-01', 'Grow what works', 'See what''s bringing clients in and do more of it.', 0)
  returning id into g;

  insert into checklist_tasks (goal_id, position, title, details, link_url) values
    (g, 0, 'Check your numbers', 'Slots filled (out of about 12 a week), new clients, and how many rebooked.', '/admin/clients'),
    (g, 1, 'Tally how new clients found you', 'Do more of whatever brings them in.', null),
    (g, 2, 'Team up on a giveaway', 'With a lash, brow or hair artist: follow both and tag a friend.', null),
    (g, 3, 'Design spring sets in Figma', null, null),
    (g, 4, 'Add the spring sets to the website and Trace', null, '/admin/trace'),
    (g, 5, 'Boost your best video if you have open slots', '$5–10 a day for 1–2 weeks, people within about 10 miles.', null);

  -- April
  insert into checklist_goals (month, title, details, position)
  values ('2027-04-01', 'Get ready for busy season', 'Prom, Mother''s Day and graduation are coming.', 0)
  returning id into g;

  insert into checklist_tasks (goal_id, position, title, details, link_url) values
    (g, 0, 'Post prom nails and open prom bookings', null, null),
    (g, 1, 'Sell Mother''s Day gift certificates', 'Push them in late April. Mother''s Day is May 9.', null),
    (g, 2, 'Remind regulars to book May early', null, '/admin/messages'),
    (g, 3, 'Design summer sets in Figma', null, null),
    (g, 4, 'Check your numbers', null, '/admin/clients');

  -- May
  insert into checklist_goals (month, title, details, position)
  values ('2027-05-01', 'Busy season + 6-month check-in', 'Make the most of May, then decide what''s next.', 0)
  returning id into g;

  insert into checklist_tasks (goal_id, position, title, details, link_url) values
    (g, 0, 'Fill graduation and Mother''s Day appointments', null, '/admin/calendar'),
    (g, 1, 'Release your summer sets', 'Add them to the website and Trace.', '/admin/trace'),
    (g, 2, 'If you''re fully booked: raise prices, start a waitlist or add an evening', null, null),
    (g, 3, '6-month check-in: are you near 30 regulars?', null, '/admin/clients'),
    (g, 4, 'Decide on more hours, higher prices or a second tech', 'Techs get Skill Projects and Trace in the app.', null),
    (g, 5, 'Optional: Google Calendar sync and database backups', 'Database backups are Supabase Pro, $25 a month.', null);
end $$;
