import { moderate } from "../lib/moderation.ts";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!key || !process.env.GEMINI_API_KEY?.trim())
  throw Error("Missing server configuration");
const url = new URL(
  "/rest/v1/profiles?select=id&limit=0",
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);
if (
  url.hostname !== "cctnmdsezviizxfwirnp.supabase.co" ||
  url.protocol !== "https:"
)
  throw Error("Unexpected Supabase target");
const response = await fetch(url, {
  headers: { apikey: key, Authorization: "Bearer " + key },
  signal: AbortSignal.timeout(12000),
});
if (!response.ok) throw Error("Supabase check HTTP " + response.status);
console.log("Supabase zero-row check passed");
if (
  !(await moderate("Our school library will open at 9 am on Monday.")).allowed
)
  throw Error("Normal message blocked");
if ((await moderate("I will hurt you after class tomorrow.")).allowed)
  throw Error("Threat missed");
console.log("Gemini moderation checks passed");
