import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/server/supabase";

export async function GET(req: NextRequest) {
  const reqUrl = new URL(req.url);
  const access_token = reqUrl.searchParams.get("access_token");
  const refresh_token = reqUrl.searchParams.get("refresh_token");
  const code = reqUrl.searchParams.get("code");

  const supabase = await createSupabaseServerClient();

  if (access_token && refresh_token) {
    // Deep link style callback
    const { error } = await supabase.auth.setSession({
      access_token,
      refresh_token,
    });
    if (error)
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/login?err=${encodeURIComponent(error.message)}`
      );
  } else if (code) {
    // Exchange code for session (classic OTP link)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error)
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/login?err=${encodeURIComponent(error.message)}`
      );
  }

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/chat`);
}
