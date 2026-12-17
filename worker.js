
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { ...cors, "Content-Type": "application/json" }
      });

    if (request.method === "OPTIONS")
      return new Response(null, { headers: cors });

    if (request.method === "GET")
      return json({ status: "online", assistant: "Friday" });

    if (request.method !== "POST")
      return json({ error: "Method not allowed" }, 405);

    try {
      const body = await request.json();
      if (!body.message)
        return json({ error: "Message is required" }, 400);

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            model: "gemini-4-carbon",
            input: "Ты Пятница, персональный помощник. Отвечай на русском языке, естественно и полезно.\n\nПользователь: " + body.message
          })
        }
      );

      const data = await response.json();

      if (!response.ok)
        return json({ error: data.error?.message || "Gemini error" }, 502);

      return json({ reply: data.output_text || "Пустой ответ Gemini" });

    } catch (e) {
      return json({ error: String(e.message || e) }, 500);
    }
  }
};

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { ...cors, "Content-Type": "application/json" }
      });

    if (request.method === "OPTIONS")
      return new Response(null, { headers: cors });

    if (request.method === "GET")
      return json({ status: "online", assistant: "Friday" });

    if (request.method !== "POST")
      return json({ error: "Method not allowed" }, 405);

    try {
      const body = await request.json();
      if (!body.message)
        return json({ error: "Message is required" }, 400);

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            model: "gemini-4-carbon",
            input: "Ты Пятница, персональный помощник. Отвечай на русском языке, естественно и полезно.\n\nПользователь: " + body.message
          })
        }
      );

      const data = await response.json();

      if (!response.ok)
        return json({ error: data.error?.message || "Gemini error" }, 502);

      return json({ reply: data.output_text || "Пустой ответ Gemini" });

    } catch (e) {
      return json({ error: String(e.message || e) }, 500);
    }
  }
};
