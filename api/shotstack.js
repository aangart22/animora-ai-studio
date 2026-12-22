export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.SHOTSTACK_API_KEY;
  if (!key) return res.status(503).json({ error: "Mesin belum dikonfigurasi. Tambahkan SHOTSTACK_API_KEY di Vercel Environment Variables." });

  const { action, prompt, length, ratio, jobId } = req.body || {};
  const base = "https://api.shotstack.io/edit/stage";
  const headers = { "Content-Type": "application/json", "x-api-key": key };

  try {
    if (action === "status") {
      if (!/^[a-f0-9-]{20,}$/i.test(String(jobId || ""))) return res.status(400).json({ error: "ID pekerjaan tidak valid." });
      const upstream = await fetch(base + "/generate/" + encodeURIComponent(jobId), { headers });
      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    if (action !== "quote" && action !== "generate") return res.status(400).json({ error: "Aksi tidak dikenal." });
    if (typeof prompt !== "string" || prompt.trim().length < 8 || prompt.length > 1200) {
      return res.status(400).json({ error: "Prompt harus berisi 8–1200 karakter." });
    }
    const seconds = Number(length);
    if (!Number.isInteger(seconds) || seconds < 4 || seconds > 15) {
      return res.status(400).json({ error: "Durasi klip AI harus 4–15 detik." });
    }
    const aspectRatio = ["16:9", "9:16", "1:1"].includes(ratio) ? ratio : "16:9";
    const asset = {
      type: "video",
      prompt: prompt.trim(),
      model: "seedance-2.0-text-to-video",
      options: { resolution: "720p", aspectRatio, generateAudio: false }
    };
    const endpoint = action === "quote" ? "/generate/quote" : "/generate";
    const upstream = await fetch(base + endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ asset, length: seconds })
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (error) {
    return res.status(502).json({ error: "Tidak dapat menghubungi layanan video AI. Coba lagi nanti." });
  }
}