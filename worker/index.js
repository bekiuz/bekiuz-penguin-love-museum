const corsHeaders = {
  "Access-Control-Allow-Origin": "https://bekiuz.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function validId(value) {
  return /^[a-f0-9-]{36}$/i.test(value || "");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "BEKIUZ Penguin Love Museum API" });
    }

    if (url.pathname === "/api/museums" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "JSON noto‘g‘ri." }, 400); }

      const title = String(body.title || "Mening muzeyim").trim().slice(0, 48);
      const memories = Array.isArray(body.memories) ? body.memories.slice(0, 12) : [];
      if (!memories.length) return json({ error: "Avval kamida bitta rasm qo‘shing." }, 400);

      let totalBytes = 0;
      for (const item of memories) {
        if (typeof item.data !== "string" || !item.data.startsWith("data:image/jpeg;base64,")) {
          return json({ error: "Rasm formati noto‘g‘ri. JPG formatidan foydalaning." }, 400);
        }
        const encoded = item.data.split(",")[1] || "";
        const bytes = Math.floor(encoded.length * 3 / 4);
        if (bytes > 900_000) return json({ error: "Bitta rasm 900 KB dan kichik bo‘lishi kerak." }, 413);
        totalBytes += bytes;
      }
      if (totalBytes > 5_000_000) return json({ error: "Barcha rasmlar jami 5 MB dan oshmasin." }, 413);

      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      try {
        await env.DB.prepare(
          "INSERT INTO museums (id, title, created_at) VALUES (?, ?, ?)"
        ).bind(id, title, createdAt).run();

        for (let i = 0; i < memories.length; i++) {
          const item = memories[i];
          await env.DB.prepare(
            "INSERT INTO museum_memories (museum_id, position, file_name, data_url) VALUES (?, ?, ?, ?)"
          ).bind(id, i, String(item.name || "xotira.jpg").slice(0, 120), item.data).run();
        }
      } catch (error) {
        await env.DB.prepare("DELETE FROM museums WHERE id = ?").bind(id).run().catch(() => {});
        return json({ error: "Muzeyni saqlashda xatolik yuz berdi.", detail: String(error.message || error) }, 500);
      }

      return json({ ok: true, id, url: "https://bekiuz.github.io/bekiuz-penguin-love-museum/?museum=" + id }, 201);
    }

    const match = url.pathname.match(/^\/api\/museums\/([a-f0-9-]{36})$/i);
    if (match && request.method === "GET") {
      const id = match[1];
      const museum = await env.DB.prepare(
        "SELECT id, title, created_at FROM museums WHERE id = ?"
      ).bind(id).first();
      if (!museum) return json({ error: "Bu muzey topilmadi." }, 404);

      const result = await env.DB.prepare(
        "SELECT file_name AS name, data_url AS data FROM museum_memories WHERE museum_id = ? ORDER BY position"
      ).bind(id).all();
      return json({ ok: true, museum: { ...museum, memories: result.results || [] } });
    }

    return json({ error: "Manzil topilmadi." }, 404);
  }
};
