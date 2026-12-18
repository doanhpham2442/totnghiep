// Vercel Function: lưu và đọc lời chúc chung qua Upstash Redis REST API (không cần package ngoài)
const LIST_KEY = "tn-thanhanh-wishes";
const MAX_ITEMS = 200;

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function redisCmd(cfg, cmd) {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmd),
  });
  if (!res.ok) throw new Error(`Redis HTTP ${res.status}`);
  return res.json();
}

async function redisPipeline(cfg, cmds) {
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmds),
  });
  if (!res.ok) throw new Error(`Redis pipeline HTTP ${res.status}`);
  return res.json();
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function isAuthorizedAdmin(request) {
  const secret = process.env.ADMIN_KEY || "";
  if (!secret) return false;
  const given = request.headers.get("x-admin-key") || "";
  return given.length > 0 && given === secret;
}

export async function GET(request) {
  const cfg = getRedisConfig();
  const isAdmin = isAuthorizedAdmin(request);
  if (!cfg) {
    return json({ configured: false, isAdmin, items: [] }, 200);
  }
  try {
    const data = await redisCmd(cfg, ["LRANGE", LIST_KEY, 0, MAX_ITEMS - 1]);
    const raw = Array.isArray(data?.result) ? data.result : [];
    const items = [];
    for (const entry of raw) {
      try {
        const parsed = typeof entry === "string" ? JSON.parse(entry) : entry;
        if (parsed && typeof parsed.name === "string" && typeof parsed.message === "string") {
          items.push(parsed);
        }
      } catch {}
    }
    return json({ configured: true, isAdmin, items }, 200);
  } catch (err) {
    return json({ configured: true, isAdmin, error: "Không thể tải lời chúc lúc này.", items: [] }, 500);
  }
}

export async function DELETE(request) {
  const cfg = getRedisConfig();
  if (!cfg) {
    return json({ error: "Chưa kết nối Upstash Redis." }, 503);
  }
  if (!isAuthorizedAdmin(request)) {
    return json({ error: "Không có quyền xóa (sai hoặc chưa đặt ADMIN_KEY)." }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Dữ liệu không hợp lệ." }, 400);
  }

  const targetTs = Number(body?.createdAt);
  const targetName = String(body?.name ?? "");

  try {
    const data = await redisCmd(cfg, ["LRANGE", LIST_KEY, 0, MAX_ITEMS - 1]);
    const raw = Array.isArray(data?.result) ? data.result : [];
    const matched = raw.find((entry) => {
      try {
        const p = typeof entry === "string" ? JSON.parse(entry) : entry;
        return Number(p?.createdAt) === targetTs && String(p?.name ?? "") === targetName;
      } catch {
        return false;
      }
    });
    if (!matched) {
      return json({ error: "Không tìm thấy lời chúc cần xóa." }, 404);
    }
    const rawValue = typeof matched === "string" ? matched : JSON.stringify(matched);
    await redisCmd(cfg, ["LREM", LIST_KEY, 1, rawValue]);
    return json({ ok: true }, 200);
  } catch {
    return json({ error: "Không xóa được lời chúc, vui lòng thử lại." }, 500);
  }
}

export async function POST(request) {
  const cfg = getRedisConfig();
  if (!cfg) {
    return json({ configured: false, error: "Chưa kết nối Upstash Redis trên Vercel." }, 503);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Dữ liệu không hợp lệ." }, 400);
  }

  const name = String(body?.name ?? "").trim().slice(0, 80);
  const message = String(body?.message ?? "").trim().slice(0, 600);
  const attending = Boolean(body?.attending);

  if (name.length < 2) {
    return json({ error: "Vui lòng nhập tên của bạn (ít nhất 2 ký tự)." }, 400);
  }
  if (message.length < 3) {
    return json({ error: "Hãy viết vài lời chúc nhé (ít nhất 3 ký tự)." }, 400);
  }

  const item = {
    name,
    message,
    attending,
    createdAt: Date.now(),
  };

  try {
    await redisPipeline(cfg, [
      ["LPUSH", LIST_KEY, JSON.stringify(item)],
      ["LTRIM", LIST_KEY, 0, MAX_ITEMS - 1],
    ]);
    return json({ configured: true, ok: true, item }, 201);
  } catch {
    return json({ error: "Không lưu được lời chúc, vui lòng thử lại." }, 500);
  }
}
