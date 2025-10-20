import {
  UIMessage,
  convertToModelMessages,
  streamText,
  stepCountIs,
  experimental_createMCPClient,
} from "ai";
import { google } from "@ai-sdk/google";
import { getLinearClient } from "@/lib/linear";
import { createSupabaseServerClient } from "@/app/server/supabase";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
  }: {
    messages: UIMessage[];
  } = await req.json();

  console.log(convertToModelMessages(messages)[0].content);

  const linearClient = await getLinearClient();
  const hasLinearAccess = linearClient !== null;

  // Get the Linear access token for MCP server authentication
  let linearAccessToken: string | null = null;
  if (hasLinearAccess) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user?.user_metadata?.linear_token_encrypted) {
      const { decryptString } = await import("@/app/server/crypto");
      try {
        linearAccessToken = await decryptString(
          user.user_metadata.linear_token_encrypted
        );
      } catch (error) {
        console.error("Failed to decrypt Linear token for MCP:", error);
      }
    }
  }

  // Connect to Linear MCP server with authentication if token is available
  let mcpTools = {};

  if (linearAccessToken) {
    try {
      const httpTransport = new StreamableHTTPClientTransport(
        new URL("https://mcp.linear.app/mcp"),
        {
          requestInit: {
            headers: {
              Authorization: `Bearer ${linearAccessToken}`,
            },
          },
        }
      );
      const httpClient = await experimental_createMCPClient({
        transport: httpTransport,
      });

      mcpTools = await httpClient.tools();
      console.log("Linear MCP tools loaded:", Object.keys(mcpTools));
    } catch (error) {
      console.error("Failed to connect to Linear MCP server:", error);
    }
  }

  try {
    const result = streamText({
      model: google("gemini-2.5-flash"),
      messages: convertToModelMessages(messages),
      tools: mcpTools,
      stopWhen: stepCountIs(5), // Enable multi-step tool calls
      system: `You are a helpful AI assistant with access to Linear, a project management and issue tracking tool.

${
  hasLinearAccess
    ? `The user has connected their Linear workspace. You can use the available Linear MCP tools to:
- Search for issues
- Get detailed information about specific issues
- Create new issues
- List available teams
- And more Linear operations

When presenting Linear issues, format them nicely with their identifier, title, state, and provide links when available.`
    : `The user has NOT connected their Linear workspace yet. If they ask about Linear functionality, politely let them know they need to connect Linear first by clicking the "Connect" button or visiting the Connections page.`
}

Always summarize tool results in a clear, user-friendly way.`,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
