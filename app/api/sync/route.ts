/**
 * Hộp thư đồng bộ. Mỗi nhóm là một hash trong Redis, mỗi thiết bị chỉ ghi ô của mình nên không đè nhau.
 * Nội dung đã được mã hoá trên máy người học, server chỉ biết thời điểm và số thiết bị.
 */

const TTL = 365 * 24 * 60 * 60; // nhóm không dùng một năm thì tự xoá
const MAX_DEVICES = 10;
const MAX_LENGTH = 100_000;
/** Tiến độ của thiết bị đã rời nhóm, giữ lại cho các máy chưa kịp nhận. */
const BASE = "base";

type Command = (string | number)[];

/** Tên có tiền tố KAIWA_ được ưu tiên, để dùng chung database với dự án khác mà không trùng biến. */
const env = process.env;
const [url, token] = [
  [env.KAIWA_KV_REST_API_URL, env.KAIWA_KV_REST_API_TOKEN],
  [env.KV_REST_API_URL, env.KV_REST_API_TOKEN],
  [env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN],
].find(([u, t]) => u && t) ?? [];

/** Chỉ dùng khi chạy `npm run dev` mà chưa có Redis, tắt server là mất. */
const memory = ((globalThis as { __sync?: Map<string, Map<string, string>> }).__sync ??= new Map());

function runInMemory([name, key, field, value]: Command): unknown {
  const hash = memory.get(String(key)) ?? new Map<string, string>();
  if (name === "HGETALL") return [...hash].flat();
  if (name === "HSET") memory.set(String(key), hash.set(String(field), String(value)));
  if (name === "HDEL") hash.delete(String(field));
  if (name === "DEL") memory.delete(String(key));
  return null;
}

async function redis(...commands: Command[]): Promise<unknown[]> {
  if (!url || !token) return commands.map(runInMemory);
  const res = await fetch(`${url}/multi-exec`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  const out: { result?: unknown; error?: string }[] = await res.json();
  return out.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

const fail = (error: string, status: number) => Response.json({ error }, { status });
const isDevice = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);

export async function POST(request: Request) {
  if ((!url || !token) && process.env.NODE_ENV === "production") return fail("unconfigured", 503);

  const body = await request.json().catch(() => null);
  const { op, group, device, data, target } = body ?? {};
  if (
    !["create", "join", "sync", "leave", "remove"].includes(op) ||
    typeof group !== "string" ||
    !/^[0-9a-f]{64}$/.test(group) ||
    !isDevice(device) ||
    typeof data !== "string" ||
    data.length > MAX_LENGTH ||
    (op === "remove" && !isDevice(target))
  ) {
    return fail("invalid", 400);
  }

  try {
    const key = `kaiwa:sync:${group}`;
    const [flat] = (await redis(["HGETALL", key])) as [string[]];
    const fields = new Map<string, string>();
    for (let i = 0; i < flat.length; i += 2) fields.set(flat[i], flat[i + 1]);

    const member = fields.has(device);
    if (op === "join" && fields.size === 0) return fail("missing", 404);
    if (!member && op === "leave") return Response.json({ ok: true });
    if (!member && op !== "join" && op !== "create") return fail("removed", 410);
    if (!member && [...fields.keys()].filter((f) => f !== BASE).length >= MAX_DEVICES) return fail("full", 409);

    const now = Date.now();
    const entry = JSON.stringify({ at: now, data });

    if (op === "leave") {
      fields.delete(device);
      fields.delete(BASE);
      await (fields.size === 0
        ? redis(["DEL", key])
        : redis(["HSET", key, BASE, entry], ["HDEL", key, device], ["EXPIRE", key, TTL]));
      return Response.json({ ok: true });
    }

    const commands: Command[] = [["HSET", key, device, entry], ["EXPIRE", key, TTL]];
    fields.set(device, entry);
    if (op === "remove" && target !== device) {
      commands.push(["HDEL", key, target]);
      fields.delete(target);
    }
    await redis(...commands);

    return Response.json({
      now,
      entries: [...fields].map(([id, v]) => ({ id: id === BASE ? null : id, ...JSON.parse(v) })),
    });
  } catch (e) {
    console.error("sync", e);
    return fail("storage", 502);
  }
}
