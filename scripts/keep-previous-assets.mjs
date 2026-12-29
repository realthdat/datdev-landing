// Chép file tĩnh của bản đang chạy vào out/, để trang cũ còn sót sau khi deploy vẫn tải đủ CSS, JS và ảnh.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const site = process.argv[2] ?? "https://datdev.tech";
const out = process.argv[3] ?? "out";
const LIST = "assets.json";
const get = async (file) => {
  const res = await fetch(`${site}/${file}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return res;
};

// Danh sách chỉ gồm file của chính bản này, nên bản sau chỉ giữ thêm đúng một bản trước
const own = (await readdir(path.join(out, "_next/static"), { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => path.relative(out, path.join(f.parentPath, f.name)).replaceAll("\\", "/"));
await writeFile(path.join(out, LIST), JSON.stringify(own));

// Không lấy được bản cũ thì vẫn cho build đi tiếp
try {
  const previous = await (await get(LIST)).json();
  const missing = previous.filter((f) => /^_next\/static\/[\w./~-]+$/.test(f) && !f.includes("..") && !own.includes(f));
  const results = await Promise.allSettled(
    missing.map(async (f) => {
      const target = path.join(out, f);
      const body = Buffer.from(await (await get(f)).arrayBuffer());
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, body);
    }),
  );
  results.filter((r) => r.status === "rejected").forEach((r) => console.warn(`Skipped ${r.reason.message}`));
  console.log(`Kept ${results.filter((r) => r.status === "fulfilled").length} of ${missing.length} previous assets`);
} catch (e) {
  console.warn(`Previous assets not kept: ${e.message}`);
}
