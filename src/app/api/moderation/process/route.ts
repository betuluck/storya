import { createClient } from "../../../../lib/supabase/server";
import { moderateStory } from "../../../../lib/ai/moderation";

export const runtime = "nodejs";
const requestLog = new Map<string, { startedAt: number; count: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  let originHost: string | null = null;
  try {
    originHost = origin ? new URL(origin).host : null;
  } catch {
    originHost = null;
  }
  if (!originHost || !host || originHost !== host) {
    return Response.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const current = requestLog.get(ip);
  if (!current || now - current.startedAt >= WINDOW_MS)
    requestLog.set(ip, { startedAt: now, count: 1 });
  else if (current.count >= MAX_REQUESTS)
    return Response.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  else current.count += 1;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return Response.json({ error: "Authentication required" }, { status: 401 });
  const { data: admin } = await supabase.rpc("is_admin");
  if (!admin)
    return Response.json(
      { error: "Administrator access required" },
      { status: 403 },
    );
  let requestedId: string | undefined;
  try {
    requestedId = (await request.json()).reviewId;
  } catch {
    /* empty body processes oldest */
  }
  let query = supabase
    .from("content_reviews")
    .select("id, story_id, retry_count, stories(title, summary)")
    .eq("ai_status", "queued")
    .lt("retry_count", 3)
    .order("created_at", { ascending: true })
    .limit(1);
  if (requestedId) query = query.eq("id", requestedId);
  const { data: rows, error } = await query;
  const review = rows?.[0];
  if (error)
    return Response.json({ error: "Unable to load review" }, { status: 500 });
  if (!review) return Response.json({ status: "empty" });
  const story = Array.isArray(review.stories)
    ? review.stories[0]
    : review.stories;
  const { data: chapters, error: chaptersError } = await supabase
    .from("chapters")
    .select("id")
    .eq("story_id", review.story_id)
    .order("position");
  if (chaptersError)
    return Response.json({ error: "Unable to load story" }, { status: 500 });
  const chapterIds = (chapters ?? []).map((chapter) => chapter.id);
  const { data: pages } = chapterIds.length
    ? await supabase
        .from("pages")
        .select("content")
        .in("chapter_id", chapterIds)
        .order("position")
    : { data: [] };
  if (!pages)
    return Response.json(
      { error: "Unable to load story content" },
      { status: 500 },
    );
  const content = pages
    .map((page) => page.content)
    .join("\n\n")
    .slice(0, 100_000);
  const { error: processingError } = await supabase
    .from("content_reviews")
    .update({ ai_status: "processing" })
    .eq("id", review.id);
  if (processingError)
    return Response.json({ error: "Unable to claim review" }, { status: 409 });
  try {
    const result = await moderateStory({
      title: story?.title ?? "",
      summary: story?.summary ?? "",
      content,
      category: undefined,
    });
    const aiStatus =
      result.category_fit === "flag" || result.format_fit === "flag"
        ? "flagged"
        : "passed";
    const { error: updateError } = await supabase
      .from("content_reviews")
      .update({
        ai_status: aiStatus,
        ai_result: result,
        updated_at: new Date().toISOString(),
      })
      .eq("id", review.id);
    if (updateError) throw updateError;
    return Response.json({ status: aiStatus, reviewId: review.id, result });
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : "Unknown provider error";
    await supabase
      .from("content_reviews")
      .update({
        ai_status: "failed",
        retry_count: review.retry_count + 1,
        ai_result: { error: message },
      })
      .eq("id", review.id);
    return Response.json(
      {
        error: "Moderation provider is temporarily unavailable",
        reviewId: review.id,
      },
      { status: 502 },
    );
  }
}
