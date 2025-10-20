"use server";

import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { createStreamableValue } from "@ai-sdk/rsc";
import { createSupabaseServerClient } from "./server/supabase";

export async function generate(input: string) {
  const stream = createStreamableValue("");

  (async () => {
    const { textStream } = streamText({
      model: openai("gpt-3.5-turbo"),
      prompt: input,
    });

    for await (const delta of textStream) {
      stream.update(delta);
    }

    stream.done();
  })();

  return { output: stream.value };
}

export async function checkLinearConnection() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { connected: false, user: null };
  }

  const hasLinearToken = Boolean(user.user_metadata?.linear_token_encrypted);

  return {
    connected: hasLinearToken,
    user: {
      email: user.email,
      id: user.id,
    },
  };
}

export async function disconnectLinear() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: { linear_token_encrypted: null },
  });

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  return { success: true };
}
