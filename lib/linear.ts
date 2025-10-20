import { createSupabaseServerClient } from "@/app/server/supabase";
import { decryptString } from "@/app/server/crypto";
import { LinearClient } from "@linear/sdk";

/**
 * Creates a Linear client for the current authenticated user
 * Retrieves and decrypts the access token from user metadata
 */
export async function getLinearClient(): Promise<LinearClient | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.user_metadata?.linear_token_encrypted) {
    return null;
  }

  try {
    const accessToken = await decryptString(
      user.user_metadata.linear_token_encrypted
    );

    return new LinearClient({
      accessToken,
    });
  } catch (error) {
    console.error("Failed to decrypt Linear token:", error);
    return null;
  }
}
