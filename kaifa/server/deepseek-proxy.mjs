import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const envPath = resolve(root, ".env.local");

if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, "utf8");
  for (const line of envFile.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

const port = Number(process.env.DEEPSEEK_PROXY_PORT ?? 8787);
const baseUrl = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com";
const defaultModel = process.env.DEEPSEEK_MODEL ?? "deepseek-v4-flash";

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const server = createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/api/deepseek/chat") {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    sendJson(res, 500, { error: "Missing DEEPSEEK_API_KEY in .env.local" });
    return;
  }

  try {
    const request = JSON.parse(await readBody(req));
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: request.model ?? defaultModel,
        messages: request.messages,
        temperature: request.temperature ?? 0.3,
        max_tokens: request.max_tokens ?? 700
      })
    });

    const text = await upstream.text();
    res.writeHead(upstream.status, { "Content-Type": upstream.headers.get("content-type") ?? "application/json" });
    res.end(text);
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : "DeepSeek proxy failed" });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`DeepSeek proxy listening on http://127.0.0.1:${port}`);
});
