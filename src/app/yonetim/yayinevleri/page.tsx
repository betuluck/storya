import { redirect } from "next/navigation";
import { AppShell, PageIntro } from "../../components";
import { createClient } from "../../../lib/supabase/server";
import PublisherReviews from "./publisher-reviews";

export default async function PublisherReviewsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?next=/yonetim/yayinevleri");
  if (!(await supabase.rpc("is_admin")).data) redirect("/");
  const { data } = await supabase
    .from("publisher_applications")
    .select(
      "id, organization_name, slug, corporate_email, website_url, description, status, created_at",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  return (
    <AppShell title="Yayınevi başvuruları">
      <PageIntro
        eyebrow="Yönetim"
        title="Yayınevi başvuruları"
        description="Bekleyen kuruluş başvurularını incele ve gerekçeli karar ver."
      />
      <PublisherReviews initialItems={data ?? []} />
    </AppShell>
  );
}
