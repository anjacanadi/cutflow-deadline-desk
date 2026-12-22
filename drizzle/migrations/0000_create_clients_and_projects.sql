CREATE TABLE public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  company text,
  email text,
  phone text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX clients_user_id_name_idx ON public.clients (user_id, name);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors read own clients" ON public.clients FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Editors add own clients" ON public.clients FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Editors update own clients" ON public.clients FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Editors delete own clients" ON public.clients FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 150),
  video_type text NOT NULL DEFAULT 'Other' CHECK (video_type IN ('Promo / Ad','Interview','Social media reel','YouTube video','Event','Other')),
  deadline date NOT NULL,
  status text NOT NULL DEFAULT 'In progress' CHECK (status IN ('In progress','Delivered')),
  price numeric(12,2) CHECK (price IS NULL OR price >= 0),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX projects_user_id_deadline_idx ON public.projects (user_id, deadline);
CREATE INDEX projects_client_id_idx ON public.projects (client_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors read own projects" ON public.projects FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Editors add own projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND client_id IN (SELECT id FROM public.clients WHERE user_id = (select auth.uid())));
CREATE POLICY "Editors update own projects" ON public.projects FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()) AND client_id IN (SELECT id FROM public.clients WHERE user_id = (select auth.uid())));
CREATE POLICY "Editors delete own projects" ON public.projects FOR DELETE TO authenticated USING (user_id = (select auth.uid()));