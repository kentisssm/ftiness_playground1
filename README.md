# Fitness Playground — Full Supabase Version

This version fixes the earlier mixed-backend issues by using **Supabase only** for:
- **Authentication**
- **Database**
- **Storage**

The frontend is still static HTML/CSS/JS, so it works on **GitHub Pages**.

## Included
- `index.html` — public website
- `admin.html` — admin login + editor
- `assets/js/supabase-config.js` — Supabase connection
- `assets/js/shared.js` — shared database and storage functions
- `assets/js/site.js` — public site loader
- `assets/js/admin.js` — admin dashboard logic
- `supabase/setup.sql` — one-time SQL setup for tables, RLS, seed data, bucket, and policies

## Supabase values already integrated
- Project URL: `https://vjhmlqatrhfphhkebqom.supabase.co`
- Publishable key: already added in `assets/js/supabase-config.js`

## One-time setup in Supabase

### 1. Create an admin user
In Supabase:
- Go to **Authentication**
- Create a user with **email + password**
- Use that same email and password to log in on `admin.html`

### 2. Run the SQL setup
In Supabase:
- Open **SQL Editor**
- Copy the whole file from `supabase/setup.sql`
- Run it

That script creates:
- `site_content`
- `services`
- `rates`
- `gallery`
- storage bucket `site-images`
- all required RLS policies
- starter content

## Upload to GitHub Pages
Upload these files to your GitHub repository root:
- `index.html`
- `admin.html`
- `assets/`
- `README.md`
- `supabase/` (optional, but useful to keep)

Then enable GitHub Pages from the repo root.

Your links will be:
- Public site: `https://YOUR_USERNAME.github.io/REPO_NAME/`
- Admin page: `https://YOUR_USERNAME.github.io/REPO_NAME/admin.html`

## How the admin works
- Login uses **Supabase Auth**
- Website content saves to `site_content`
- Services save to `services`
- Rates save to `rates`
- Gallery saves to `gallery`
- Image uploads go to **Supabase Storage** bucket `site-images`

### Upload behavior
- Folder `gallery` → uploads image and adds it directly to Gallery
- Folder `services` → uploads image and auto-fills Service Image URL
- Folder `rates` → uploads image and auto-fills Rate Front Image URL
- Folder `branding` → uploads image and auto-fills Hero Image URL

## Notes
- Public website reads directly from Supabase database tables
- Dashboard write actions require a logged-in Supabase user
- Storage write actions also require a logged-in Supabase user because the storage policies use the `authenticated` role

## Official documentation used
Supabase Auth sessions and auth event handling are supported through the JS client. citeturn599644search0turn599644search2turn599644search6

Supabase table reads and writes use the JS client methods for `select`, `insert`, `update`, and `delete`. Inserts can return rows with `.select()`. citeturn599644search1turn599644search9turn599644search11turn599644search13turn599644search19

Supabase Storage uploads use `.storage.from(bucket).upload(...)`, and public files in a public bucket can be served with `getPublicUrl(...)`. Storage uploads require RLS policies on `storage.objects`. citeturn329760search0turn329760search1turn329760search2turn329760search5turn329760search9
