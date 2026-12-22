import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { toISODate, weekAheadISO, type ProjectStatus } from "@/lib/project-rules";

export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type ProjectWithClient = Project & { clients: { id: string; name: string } | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const clientsListOptions = (q: string) =>
  queryOptions({
    queryKey: ["clients", "list", q],
    queryFn: async () => {
      let query = supabase
        .from("clients")
        .select("id, name, company, email, projects(count)")
        .order("name")
        .order("id")
        .limit(1000);
      if (q) query = query.ilike("name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
      const { data, error } = await query;
      if (error) throw error;
      return data.map((c) => ({
        id: c.id,
        name: c.name,
        company: c.company,
        email: c.email,
        projectCount: c.projects[0]?.count ?? 0,
      }));
    },
  });

export const clientOptionsOptions = () =>
  queryOptions({
    queryKey: ["clients", "options"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("id, name")
        .order("name")
        .order("id")
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });

export const clientDetailOptions = (id: string) =>
  queryOptions({
    queryKey: ["clients", "detail", id],
    queryFn: async () => {
      if (!UUID.test(id)) throw notFound();
      const [client, projects] = await Promise.all([
        supabase.from("clients").select("*").eq("id", id).maybeSingle(),
        supabase
          .from("projects")
          .select("*")
          .eq("client_id", id)
          .order("deadline")
          .order("id")
          .limit(1000),
      ]);
      if (client.error) throw client.error;
      if (projects.error) throw projects.error;
      if (!client.data) throw notFound();
      return { client: client.data, projects: projects.data };
    },
  });

export const projectsListOptions = (status: ProjectStatus | "All", sort: "asc" | "desc") =>
  queryOptions({
    queryKey: ["projects", "list", status, sort],
    queryFn: async (): Promise<ProjectWithClient[]> => {
      let query = supabase
        .from("projects")
        .select("*, clients(id, name)")
        .order("deadline", { ascending: sort === "asc" })
        .order("id")
        .limit(1000);
      if (status !== "All") query = query.eq("status", status);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

export const dashboardOptions = () =>
  queryOptions({
    queryKey: ["projects", "dashboard"],
    queryFn: async () => {
      const today = toISODate(new Date());
      const count = { count: "exact", head: true } as const;
      const [clients, inProgress, delivered, upcoming] = await Promise.all([
        supabase.from("clients").select("id", count),
        supabase.from("projects").select("id", count).eq("status", "In progress"),
        supabase.from("projects").select("id", count).eq("status", "Delivered"),
        // Due within 7 days, plus anything still in progress whose deadline already passed.
        supabase
          .from("projects")
          .select("*, clients(id, name)")
          .lte("deadline", weekAheadISO(today))
          .or(`deadline.gte.${today},status.eq."In progress"`)
          .order("deadline")
          .order("id")
          .limit(100),
      ]);
      for (const r of [clients, inProgress, delivered, upcoming]) if (r.error) throw r.error;
      return {
        today,
        clientCount: clients.count ?? 0,
        inProgressCount: inProgress.count ?? 0,
        deliveredCount: delivered.count ?? 0,
        upcoming: (upcoming.data ?? []) as ProjectWithClient[],
      };
    },
  });

export type ClientInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
};

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

export async function saveClient(input: ClientInput, id?: string): Promise<string> {
  const row = {
    name: input.name.trim(),
    company: orNull(input.company),
    email: orNull(input.email),
    phone: orNull(input.phone),
    notes: orNull(input.notes),
  };
  const request = id
    ? supabase.from("clients").update(row).eq("id", id).select("id").single()
    : supabase.from("clients").insert(row).select("id").single();
  const { data, error } = await request;
  if (error) throw error;
  return data.id;
}

export async function deleteClient(id: string) {
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw error;
}

export type ProjectInput = {
  client_id: string;
  title: string;
  video_type: string;
  deadline: string;
  status: string;
  price: string;
  notes: string;
};

export async function saveProject(input: ProjectInput, id?: string) {
  const price = input.price.trim();
  const row = {
    client_id: input.client_id,
    title: input.title.trim(),
    video_type: input.video_type,
    deadline: input.deadline,
    status: input.status,
    price: price === "" ? null : Number(price.replace(",", ".")),
    notes: orNull(input.notes),
  };
  const { error } = id
    ? await supabase.from("projects").update(row).eq("id", id)
    : await supabase.from("projects").insert(row);
  if (error) throw error;
}

export async function setProjectStatus(id: string, status: ProjectStatus) {
  const { error } = await supabase.from("projects").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function deleteProject(id: string) {
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}
