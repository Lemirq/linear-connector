import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/server/supabase";
import { encryptString } from "@/app/server/crypto";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const stateCookie = await req.cookies.get("linear_oauth_state")?.value;
  if (!code || !state || !stateCookie || state !== stateCookie) {
    return NextResponse.json({ error: "invalid_state" }, { status: 400 });
  }

  const form = new URLSearchParams();
  form.set("grant_type", "authorization_code");
  form.set("code", code);
  form.set(
    "redirect_uri",
    `${process.env.NEXT_PUBLIC_APP_URL}/api/linear/oauth/callback`
  );
  form.set("client_id", process.env.LINEAR_OAUTH_CLIENT_ID || "");
  form.set("client_secret", process.env.LINEAR_OAUTH_CLIENT_SECRET || "");

  const tokenRes = await fetch("https://api.linear.app/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: form.toString(),
  });
  if (!tokenRes.ok) {
    return NextResponse.json(
      { error: "token_exchange_failed" },
      { status: 400 }
    );
  }
  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token as string;

  const encrypted = await encryptString(accessToken);

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();

  if (authErr || !user) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/login?err=auth`
    );
  }

  // Store Linear token in user metadata
  const { error: updateErr } = await supabase.auth.updateUser({
    data: { linear_token_encrypted: encrypted },
  });

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/chat`);
}
