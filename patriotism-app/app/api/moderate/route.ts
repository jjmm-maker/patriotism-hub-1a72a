import { moderate } from "@/lib/moderation";
import { NextResponse } from "next/server";
import { checkRateLimit, readJsonSafely } from "@/lib/api-protection";

function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: "Too many requests. Please wait before trying again." },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    },
  );
}

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const authorization = request.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Server authentication is not configured." },
        { status: 500 },
      );
    }

    if (!token) {
      return NextResponse.json(
        { error: "Please sign in again." },
        { status: 401 },
      );
    }

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!authResponse.ok) {
      return NextResponse.json(
        { error: "Your session is invalid. Please sign in again." },
        { status: 401 },
      );
    }

    const authUser = (await authResponse.json()) as { id?: string };

    if (!authUser.id) {
      return NextResponse.json(
        { error: "Unable to verify your account." },
        { status: 401 },
      );
    }

    const profileUrl = new URL("/rest/v1/profiles", supabaseUrl);
    profileUrl.searchParams.set("select", "approval_status");
    profileUrl.searchParams.set("id", `eq.${authUser.id}`);

    const profileResponse = await fetch(profileUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!profileResponse.ok) {
      return NextResponse.json(
        { error: "Unable to verify account approval." },
        { status: 503 },
      );
    }

    const profiles = (await profileResponse.json()) as Array<{
      approval_status?: string;
    }>;

    if (profiles[0]?.approval_status !== "approved") {
      return NextResponse.json(
        { error: "An approved account is required to post." },
        { status: 403 },
      );
    }

    const limit = checkRateLimit(`moderation:${authUser.id}`);

    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSeconds);
    }

    const parsed = await readJsonSafely(request);

    if (!parsed.ok) {
      return NextResponse.json(
        {
          error:
            parsed.reason === "too_large"
              ? "Request body is too large. The maximum is 16 KB."
              : "Invalid JSON request body.",
        },
        { status: parsed.reason === "too_large" ? 413 : 400 },
      );
    }

    if (
      typeof parsed.value !== "object" ||
      parsed.value === null ||
      Array.isArray(parsed.value)
    ) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const body = parsed.value as { content?: unknown };
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!content || content.length > 8000) {
      return NextResponse.json(
        { error: "Message content must be between 1 and 8000 characters." },
        { status: 400 },
      );
    }

    return NextResponse.json(await moderate(content));
  } catch (error) {
    if (error instanceof Error && error.message === "MODERATION_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Moderation is temporarily unavailable. Please try again." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Moderation could not complete. Please try again." },
      { status: 500 },
    );
  }
}
