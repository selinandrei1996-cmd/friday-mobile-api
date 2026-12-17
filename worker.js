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
        headers: {
          ...cors,
          "Content-Type": "application/json; charset=utf-8"
        }
      });

    // Обработка CORS
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: cors
      });
    }

    // Проверка работоспособности сервера
    if (request.method === "GET") {
      return json({
        status: "online",
        assistant: "Friday",
        model: "gemini-3.5-flash-lite"
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    // Проверяем наличие API-ключа
    if (!env.GEMINI_API_KEY) {
      return json({
        error: "GEMINI_API_KEY is not configured"
      }, 500);
    }

    try {
      const body = await request.json();

      if (!body.message || typeof body.message !== "string") {
        return json({
          error: "Message is required"
        }, 400);
      }

      const message = body.message.trim();

      if (!message) {
        return json({
          error: "Message is empty"
        }, 400);
      }

      if (message.length > 10000) {
        return json({
          error: "Message is too long"
        }, 413);
      }

      // Запрос к Gemini
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text:
                    "Ты Пятница, персональный голосовой помощник. " +
                    "Отвечай на русском языке. " +
                    "Говори естественно, понятно и по существу. " +
                    "Не используй сложные формулировки без необходимости. " +
                    "Будь внимательной, вежливой и полезной."
                }
              ]
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: message
                  }
                ]
              }
            ]
          })
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        return json({
          error: "Invalid response from Gemini"
        }, 502);
      }

      if (!response.ok) {
        return json({
          error:
            data.error?.message ||
            "Gemini API request failed"
        }, 502);
      }

      const reply = (data.candidates?.[0]?.content?.parts || [])
        .filter(part => typeof part.text === "string")
        .map(part => part.text)
        .join("")
        .trim();

      if (!reply) {
        return json({
          error: "Gemini returned an empty response"
        }, 502);
      }

      return json({
        reply: reply,
        assistant: "Friday",
        model: "gemini-3.5-flash-lite"
      });

    } catch (error) {
      return json({
        error: error.message || "Internal server error"
      }, 500);
    }
  }
};
