export type ModerationResult = {
  category_fit: "pass" | "flag";
  format_fit: "pass" | "flag";
  summary: string;
};

type ProviderResponse = { choices?: Array<{ message?: { content?: string } }> };

function parseResult(value: string): ModerationResult {
  const json = JSON.parse(value) as Partial<ModerationResult>;
  if (
    !["pass", "flag"].includes(json.category_fit ?? "") ||
    !["pass", "flag"].includes(json.format_fit ?? "") ||
    typeof json.summary !== "string"
  )
    throw new Error("AI provider returned an invalid moderation result");
  return {
    category_fit: json.category_fit as "pass" | "flag",
    format_fit: json.format_fit as "pass" | "flag",
    summary: json.summary.slice(0, 1000),
  };
}

export async function moderateStory(input: {
  title: string;
  summary: string;
  content: string;
  category?: string;
}): Promise<ModerationResult> {
  const endpoint = process.env.AI_PROVIDER_URL;
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL ?? "moderation-default";
  if (!endpoint || !apiKey) throw new Error("AI provider is not configured");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You moderate story submissions. Return only JSON with category_fit (pass|flag), format_fit (pass|flag), and summary.",
        },
        { role: "user", content: JSON.stringify(input) },
      ],
    }),
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
  const body = (await response.json()) as ProviderResponse;
  const content = body.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI provider returned no content");
  return parseResult(content);
}
