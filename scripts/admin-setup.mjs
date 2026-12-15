import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

if (!process.stdin.isTTY) throw Error("Run interactively in a terminal");
const env = ".env.local";
const old = existsSync(env) ? readFileSync(env, "utf8") : "";
const rl = createInterface({
  input: process.stdin,
  terminal: true,
  output: new Writable({
    write(chunk, enc, cb) {
      cb();
    },
  }),
});
try {
  if (/^CMS_ADMIN_HASH=.+/m.test(old)) {
    process.stdout.write("เปลี่ยนรหัสผ่านเดิมและยกเลิกเซสชันเดิม พิมพ์ RESET เพื่อยืนยัน\n");
    if ((await rl.question("")) !== "RESET") process.exit(1);
  }
  process.stdout.write("ตั้งรหัสผ่านผู้ดูแลอย่างน้อย 14 ตัวอักษร (ซ่อนขณะพิมพ์)\n");
  const password = await rl.question("");
  process.stdout.write("พิมพ์รหัสผ่านอีกครั้ง\n");
  if (
    password.length < 14 ||
    password.length > 256 ||
    password !== (await rl.question(""))
  )
    throw Error("รหัสผ่านไม่ตรงกันหรือความยาวไม่ถูกต้อง");
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64, {
    N: 65536,
    r: 8,
    p: 2,
    maxmem: 128 * 1024 * 1024,
  }).toString("hex");
  const line = "CMS_ADMIN_HASH=" + salt + ":" + hash;
  writeFileSync(
    env,
    /^CMS_ADMIN_HASH=.*$/m.test(old)
      ? old.replace(/^CMS_ADMIN_HASH=.*$/m, line)
      : old + "\n" + line + "\n",
    { mode: 0o600 },
  );
  console.log("บันทึกใน .env.local แล้ว เริ่มเซิร์ฟเวอร์ใหม่และเปิด /admin");
} finally {
  rl.close();
}
