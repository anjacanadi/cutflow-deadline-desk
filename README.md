# Cutflow Deadline Desk

Build a web app called "CutBoard" – a simple project tracker for freelance video editors.

GOAL
A freelance video editor uses CutBoard to keep track of their clients and the video projects they edit for them: what is in progress, what is delivered, and which deadlines are coming up. Each editor sees only their own clients and projects.

USERS
- One user type: the video editor (registered user).
- Visitors who are not logged in can only see the Home, Login and Register pages.

AUTHENTICATION (Supabase Auth)
- Register with email and password (password minimum 6 characters, confirm password field).
- Login with email and password.
- Logout button in the navigation bar.
- All pages except Home, Login and Register are protected. If a user is not logged in, redirect them to Login.
- After login, redirect to the Dashboard. After logout, redirect to Home.
- Show clear error messages (wrong password, email already registered, etc.).

DATABASE (Supabase)
Table "clients":
- id (uuid, primary key)
- user_id (uuid, references auth.users, the editor who owns this client)
- name (text, required)
- company (text, optional)
- email (text, optional)
- phone (text, optional)
- notes (text, optional)
- created_at (timestamp, default now)

Table "projects":
- id (uuid, primary key)
- user_id (uuid, references auth.users)
- client_id (uuid, references clients.id, on delete cascade)
- title (text, required)
- video_type (text, one of: "Promo / Ad", "Interview", "Social media reel", "YouTube video", "Event", "Other")
- deadline (date, required)
- status (text, one of: "In progress", "Delivered", default "In progress")
- price (numeric, optional, in EUR)
- notes (text, optional)
- created_at (timestamp, default now)

Enable Row Level Security on both tables so that users can only select, insert, update and delete rows where user_id = auth.uid().

PAGES AND NAVIGATION
Top navigation bar (visible on all pages): logo "CutBoard", links Dashboard, Clients, Projects, New Project, and Logout. When logged out, show only Home, Login, Register. On mobile, the navigation collapses into a hamburger menu.

1. Home (/) – public landing page with a short hero section ("Keep every cut on schedule"), 3 feature cards (Manage clients, Track projects, Never miss a deadline) and buttons "Get started" (to Register) and "Login".

2. Register (/register) and Login (/login) – simple centered forms.

3. Dashboard (/dashboard) – stat cards: total clients, projects in progress, delivered projects, and a list of projects with a deadline in the next 7 days. Overdue projects (deadline passed and status "In progress") are highlighted in red.

4. Clients (/clients) – list of all clients as cards or a table (name, company, number of projects). Search by name. "Add client" button opens a form (name required, company, email, phone, notes). Clicking a client opens the Client details page.

5. Client details (/clients/:id) – shows the client's information and a list of ALL projects for that client (title, video type, deadline, status, price). Buttons: edit client, delete client (with confirmation), and "Add project for this client".

6. Projects (/projects) – table of all projects with columns: title, client name, video type, deadline, status, price. Filter by status (All / In progress / Delivered) and sort by deadline. Each row has a button to toggle status between "In progress" and "Delivered", plus edit and delete (with confirmation). Clicking the client name opens Client details.

7. New Project (/projects/new) – form with fields: client (dropdown of the user's clients, required), title (required), video type (dropdown), deadline (date picker, required), status, price, notes. If the user has no clients yet, show a message with a link to add a client first. After saving, redirect to the Projects page.

FORMS AND STATES
- Validate required fields and show error messages under each field.
- Show a loading state while data is being fetched or saved.
- Show success and error toast notifications (e.g. "Project saved", "Something went wrong").
- Show friendly empty states (e.g. "No clients yet – add your first client").
- No errors in the browser console.

DESIGN
- Modern, clean dark theme inspired by video editing software: dark gray background (#121212), slightly lighter cards (#1E1E1E), white text, accent color orange (#FF6B35) for buttons and highlights.
- Status badges: "In progress" = yellow/amber, "Delivered" = green, overdue = red.
- Rounded corners, subtle shadows, good spacing, clear typography (Inter font).
- Fully responsive for desktop and mobile.

LANGUAGE
All text in the app is in English.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://cutflow-deadline-desk.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/802d506d-313a-5fbe-9623-e16968cb4984).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
