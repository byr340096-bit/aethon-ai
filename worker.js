
const allowedOrigin = "https://byr340096-bit.github.io";

export default { 
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    const headers = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (origin && origin !== allowedOrigin) {
      return new Response(
        JSON.stringify({ error: "Origin not allowed" }),
        { status: 403, headers }
      );
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Use POST" }),
        { status: 405, headers }
      );
    }

    try {
      if (!env.GEMINI_API_KEY) {
        return new Response(
          JSON.stringify({ error: "Missing API key" }),
          { status: 500, headers }
        );
      }

      const body = await request.json();
      const message = body.message?.trim();

      if (!message) {
        return new Response(
          JSON.stringify({ error: "Message is required" }),
          { status: 400, headers }
        );
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{
                text: "أنت إيثون AETHON، مساعد ذكي شخصي. تحدث بالعربية واللهجة السعودية بأسلوب طبيعي وودود، وقدم إجابات مفيدة وواضحة."
              }]
            },
            contents: [{
              role: "user",
              parts: [{ text: message }]
            }]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return new Response(
          JSON.stringify({ error: data.error?.message || "Gemini error" }),
          { status: response.status, headers }
        );
      }

      const reply = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "ما قدرت أجهز رداً الآن.";

      return new Response(
        JSON.stringify({ reply }),
        { status: 200, headers }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({ error: "Request failed" }),
        { status: 500, headers }
      );
    }
  }
};
