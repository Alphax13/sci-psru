import "server-only";
import { cookies } from "next/headers";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { db, transaction } from "./db";
const name = "sci-admin";
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const configured = () => process.env.CMS_ADMIN_HASH || "";
export function ready() {
  return /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(configured());
}
export async function authorized() {
  const token = (await cookies()).get(name)?.value;
  return !!(
    ready() &&
    token &&
    db()
      .prepare(
        "SELECT 1 FROM sessions WHERE digest=? AND expires>? AND owner=?",
      )
      .get(digest(token), Date.now(), digest(configured()))
  );
}
export async function signIn(password: string) {
  if (!ready() || password.length > 256 || !password) return false;
  const allowed = transaction((sql) => {
    sql.prepare("DELETE FROM attempts WHERE at<?").run(Date.now() - 600000);
    if (Number(sql.prepare("SELECT count(*) AS n FROM attempts").get()?.n) >= 8)
      return false;
    sql.prepare("INSERT INTO attempts VALUES(?)").run(Date.now());
    return true;
  });
  if (!allowed) return false;
  const [salt, hash] = configured().split(":");
  const candidate = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 65536, r: 8, p: 2, maxmem: 128 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  );
  if (!timingSafeEqual(candidate, Buffer.from(hash, "hex"))) return false;
  const token = randomBytes(32).toString("hex");
  transaction((sql) => {
    sql.exec("DELETE FROM attempts");
    sql
      .prepare("DELETE FROM sessions WHERE expires<=? OR owner<>?")
      .run(Date.now(), digest(configured()));
    sql
      .prepare("INSERT INTO sessions VALUES(?,?,?)")
      .run(digest(token), Date.now() + 28800000, digest(configured()));
  });
  (await cookies()).set(name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: 28800,
  });
  return true;
}
export async function signOut() {
  const jar = await cookies();
  db()
    .prepare("DELETE FROM sessions WHERE digest=?")
    .run(digest(jar.get(name)?.value || ""));
  jar.set(name, "", { path: "/admin", maxAge: 0 });
}
