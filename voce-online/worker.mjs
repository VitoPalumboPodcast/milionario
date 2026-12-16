const GAME_ORIGIN = "https://vitopalumbopodcast.github.io";
const MAX_TEXT_LENGTH = 1200;
const MAX_REQUEST_BYTES = 8192;
const ALLOWED_VOICES = new Set(["it-IT-DiegoNeural", "it-IT-GiuseppeNeural"]);

function buildSpeechRequest(text, speed, env) {
  const request = {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(2600)
  };
  if (env.SPEECH_PROVIDER === "elevenlabs") {
    const voice = env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
    if (!env.ELEVENLABS_API_KEY || !/^[a-zA-Z0-9]{20}$/.test(voice)) return null;
    return {
      url: `https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_22050_32`,
      options: {
        ...request,
        headers: {
          "xi-api-key": env.ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_flash_v2_5",
          language_code: "it",
          voice_settings: {speed, stability: 0.55}
        })
      }
    };
  }
  if (env.SPEECH_PROVIDER && env.SPEECH_PROVIDER !== "azure") return null;
  const voice = env.SPEECH_VOICE || "it-IT-DiegoNeural";
  if (!env.AZURE_SPEECH_KEY || !/^[a-z0-9]+$/.test(env.AZURE_SPEECH_REGION || "") ||
      !ALLOWED_VOICES.has(voice)) return null;
  const rate = Math.round((speed - 1) * 100);
  const ssml = `<speak version="1.0" xml:lang="it-IT" xmlns="http://www.w3.org/2001/10/synthesis"><voice name="${voice}"><prosody rate="${rate >= 0 ? "+" : ""}${rate}%">${speechText(text)}</prosody></voice></speak>`;
  return {
    url: `https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
    options: {
      ...request,
      headers: {
        "Ocp-Apim-Subscription-Key": env.AZURE_SPEECH_KEY,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "Il-Milionario"
      },
      body: ssml
    }
  };
}

function speechText(value) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
    })[char]);
}

async function readPayload(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let json = "";
  while (true) {
    const {value, done} = await reader.read();
    if (done) return JSON.parse(json + decoder.decode());
    bytes += value.byteLength;
    if (bytes > MAX_REQUEST_BYTES) {
      await reader.cancel();
      return null;
    }
    json += decoder.decode(value, {stream: true});
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/sintesi") return new Response(null, {status: 404});
    const origin = request.headers.get("Origin");
    if (origin !== GAME_ORIGIN) return new Response(null, {status: 403});
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
      "Vary": "Origin"
    };
    const empty = status => new Response(null, {status, headers});
    if (request.method === "OPTIONS") return empty(204);
    if (request.method !== "POST") return empty(405);
    if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json") return empty(415);
    try {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const {success} = await env.SPEECH_LIMIT.limit({key: ip});
      if (!success) return empty(429);

      const payload = await readPayload(request).catch(() => null);
      const text = typeof payload?.text === "string" ?
        payload.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim() : "";
      if (!text || payload.text.length > MAX_TEXT_LENGTH ||
          typeof payload.rate !== "number" || !Number.isFinite(payload.rate)) return empty(400);
      const speed = Math.min(1.15, Math.max(0.85, payload.rate));
      const speechRequest = buildSpeechRequest(text, speed, env);
      if (!speechRequest) return empty(503);
      const upstream = await fetch(speechRequest.url, speechRequest.options);
      if (!upstream.ok || !upstream.body) return empty(upstream.status === 429 ? 429 : 502);
      return new Response(upstream.body, {headers: {...headers, "Content-Type": "audio/mpeg"}});
    } catch {
      return empty(503);
    }
  }
};
