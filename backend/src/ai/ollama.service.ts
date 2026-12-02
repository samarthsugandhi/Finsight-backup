import { AppError } from "@/middlewares/error.middleware";

const DEFAULT_OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL = process.env.OLLAMA_MODEL || "qwen3:8b";

/** Normalizes OLLAMA_URL from env (strips quotes/spaces, ensures protocol and /api/chat path). */
function resolveOllamaUrl(): string {
  const raw = (process.env.OLLAMA_URL || "").trim().replace(/^["']|["']$/g, "");
  if (!raw) return DEFAULT_OLLAMA_URL;

  const withProtocol = /^https?:\/\//i.test(raw)
    ? raw
    : /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(raw)
      ? `http://${raw}`
      : `https://${raw}`;

  try {
    const parsed = new URL(withProtocol);
    if (!parsed.pathname || parsed.pathname === "/") {
      parsed.pathname = "/api/chat";
    }
    return parsed.toString();
  } catch {
    return withProtocol;
  }
}

function buildHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    // Bypass interstitial warning pages on free tunnel providers (Pinggy / ngrok)
    "X-Pinggy-No-Screen": "true",
    "ngrok-skip-browser-warning": "true",
  };
}

function getSafeHost(targetUrl: string): string {
  try {
    return new URL(targetUrl).host;
  } catch {
    return "invalid-url";
  }
}

function handleFetchError(error: any, targetUrl: string): never {
  if (error instanceof AppError) throw error;
  if (error?.name === "AbortError") {
    throw new AppError("AI assistant request timed out — local model is taking too long to respond", 504);
  }
  const code = error?.cause?.code || error?.code || error?.message || "UNKNOWN";
  console.error(`[Ollama] Connection failed (${getSafeHost(targetUrl)}):`, code, error?.cause || "");
  throw new AppError(
    `AI assistant is unavailable (${code} @ ${getSafeHost(targetUrl)}) — make sure Ollama and your tunnel are running`,
    503
  );
}

async function fetchWithTimeout(url: string, options: any, timeoutMs = 120000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(id);
    return response;
  } catch (error: any) {
    clearTimeout(id);
    handleFetchError(error, url);
  }
}

async function ensureOk(response: Response, targetUrl: string) {
  if (response.ok) return;
  const body = await response.text().catch(() => "");
  console.error(`[Ollama] HTTP ${response.status} (${getSafeHost(targetUrl)}):`, body.slice(0, 200));
  throw new AppError(`Ollama returned status ${response.status} from ${getSafeHost(targetUrl)}`, 500);
}

export async function askOllama(prompt: string) {
  const url = resolveOllamaUrl();
  const response = await fetchWithTimeout(url, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      stream: false,
    }),
  });

  await ensureOk(response, url);

  const data = (await response.json()) as any;
  return data.message.content;
}

export async function chatOllama(messages: { role: string; content: string }[], jsonMode: boolean = false) {
  const url = resolveOllamaUrl();
  const response = await fetchWithTimeout(url, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream: false,
      ...(jsonMode ? { format: "json" } : {}),
      options: {
        temperature: 0.1,
      },
    }),
  });

  await ensureOk(response, url);

  const data = (await response.json()) as any;
  return data.message.content;
}

/**
 * Streaming variant — returns the raw fetch Response with stream: true.
 * The caller is responsible for consuming the body as an NDJSON stream.
 * Uses a longer timeout (120 s) because the first token can be slow on
 * a cold local GPU.
 */
export async function streamChatOllama(
  messages: { role: string; content: string }[],
  externalSignal?: AbortSignal
): Promise<Response> {
  const url = resolveOllamaUrl();
  const controller = new AbortController();
  // 120 s — streaming responses can start slowly on local hardware
  const id = setTimeout(() => controller.abort(), 120_000);

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({
        model: MODEL,
        messages,
        stream: true,
        options: {
          temperature: 0.2,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(id);
    await ensureOk(response, url);
    return response;
  } catch (error: any) {
    clearTimeout(id);
    handleFetchError(error, url);
  }
}
