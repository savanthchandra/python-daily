// Per-IP rate limiter
const ipBuckets = new Map();

function getClientIp(event) {
  return (
    event.headers?.["x-nf-client-connection-ip"] ||
    event.headers?.["client-ip"] ||
    (event.headers?.["x-forwarded-for"] || "").split(",")[0].trim() ||
    "anon"
  );
}

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  const ip = getClientIp(event);

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  // Server-side per-IP rate limiting (max 12 AI hints per hour per IP)
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const recent = (ipBuckets.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 12) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({
        error: "Rate limit reached (max 12 AI hints per hour). Use the built-in Local AST Tutor in the meantime!",
      }),
    };
  }
  recent.push(now);
  ipBuckets.set(ip, recent);

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: "GEMINI_API_KEY is not configured in Netlify Environment Variables.",
      }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (e) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Invalid JSON body" }),
    };
  }

  const { title, prompt, code, testOutput, astTips } = body;
  if (!code || typeof code !== "string") {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Missing code in request" }),
    };
  }

  const fullPrompt =
    "You are a friendly, sharp Socratic Python tutor inside a VS Code-style learning environment called Python Daily.\n" +
    "STRICT RULES:\n" +
    "1. NEVER write out the full solution code or exact replacement code lines.\n" +
    "2. Keep your hint concise (under 55 words, 1-2 sentences).\n" +
    "3. Point directly to the variable, loop condition, return placement, or edge case causing the wrong output.\n\n" +
    `Problem: ${String(title || "Python Challenge").slice(0, 120)}\n` +
    `Requirement: ${String(prompt || "Write a Python function to solve the challenge.").slice(0, 300)}\n\n` +
    `Student's Python Code:\n\`\`\`python\n${code.slice(0, 1500)}\n\`\`\`\n\n` +
    `Test Failure / Output:\n${String(testOutput || "Test failed").slice(0, 700)}\n` +
    (astTips && Array.isArray(astTips) && astTips.length ? `Static AST Notes: ${astTips.slice(0, 3).join(" | ")}\n` : "") +
    "\nProvide your 1-2 sentence conceptual hint now:";

  const candidates = [
    {
      model: "gemini-flash-lite-latest",
      config: { temperature: 0.3, maxOutputTokens: 200 },
    },
    {
      model: "gemini-flash-latest",
      config: { temperature: 0.3, maxOutputTokens: 250, thinkingConfig: { thinkingLevel: "MINIMAL" } },
    },
  ];

  const errors = [];
  for (const item of candidates) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${item.model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }],
          generationConfig: item.config,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!resp.ok) {
        const errBody = await resp.text();
        errors.push(`${item.model}: HTTP ${resp.status} ${errBody.slice(0, 100)}`);
        continue;
      }

      const data = await resp.json();
      const parts = data.candidates?.[0]?.content?.parts || [];
      const textPart = parts.find((p) => typeof p.text === "string" && !p.thought) || parts[parts.length - 1];
      const hint =
        textPart?.text?.trim() ||
        "Check your loop bounds, variable updates, and return value on edge cases.";

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ hint, model: item.model }),
      };
    } catch (err) {
      errors.push(`${item.model}: ${err && err.message ? err.message : String(err)}`);
    }
  }

  return {
    statusCode: 502,
    headers,
    body: JSON.stringify({ error: "Gemini API error: " + errors.join(" | ") }),
  };
};
