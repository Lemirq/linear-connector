import {
  MCP_HTTP_ENDPOINT,
  LINEAR_MCP_DEFAULT_HEADERS,
} from "@/app/config/mcp";

type McpRequest = {
  method: string;
  params?: unknown;
};

export async function callLinearMcp<T>(
  userLinearToken: string,
  tool: string,
  params?: unknown
): Promise<T> {
  const body: McpRequest = { method: tool, params };
  const res = await fetch(MCP_HTTP_ENDPOINT, {
    method: "POST",
    headers: {
      ...LINEAR_MCP_DEFAULT_HEADERS,
      Authorization: `Bearer ${userLinearToken}`,
    },
    body: JSON.stringify(body),
    // next: { revalidate: 0 } // always fresh for MCP
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`MCP error ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}
