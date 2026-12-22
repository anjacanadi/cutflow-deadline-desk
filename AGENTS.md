<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Signed-in pages live under `src/routes/_authenticated/`, which is client-only (`ssr: false`) and redirects from its component, not `beforeLoad`. Why: the session is kept in the browser, and a redirect thrown during hydration breaks the router.
- Only one place navigates after an auth change: the `session` effect on Login/Register, and `logout` in `site-nav.tsx` leaves the page before signing out. Why: two competing redirects landed users on the wrong page.
- Pages read and write through the browser `supabase` client in `src/lib/data.ts`, relying on row-level security (`user_id = auth.uid()`). Why: every row is private to its owner, so no server functions are needed.
- Deadline and status rules (overdue, due within 7 days) live in `src/lib/project-rules.ts` with tests in `src/test/`. Why: one definition for the dashboard, tables and badges.
