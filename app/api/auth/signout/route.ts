import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/server/supabase";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  return NextResponse.json({ success: true });
}
