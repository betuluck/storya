import { redirect } from "next/navigation";
import { AppShell, PageIntro } from "../../components";
import { createClient } from "../../../lib/supabase/server";
import UserRoles from "./user-roles";
export default async function UsersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?next=/yonetim/kullanicilar");
  if (!(await supabase.rpc("is_admin")).data) redirect("/");
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,display_name")
    .order("display_name");
  const { data: roles } = await supabase
    .from("roles")
    .select("name")
    .order("name");
  const { data: assignments } = await supabase
    .from("profile_roles")
    .select("profile_id,roles(name)");
  return (
    <AppShell title="Kullanıcılar">
      <PageIntro
        eyebrow="Yönetim"
        title="Kullanıcı ve roller"
        description="Rolleri yalnızca mevcut admin yetkisiyle, güvenli RPC üzerinden değiştir."
      />
      <UserRoles
        profiles={profiles ?? []}
        roles={(roles ?? []).map((x) => x.name)}
        assignments={assignments ?? []}
      />
    </AppShell>
  );
}
