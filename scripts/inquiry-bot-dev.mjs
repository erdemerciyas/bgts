// Proje talep botunu (inquiry-bot) sitenin .env.local değerleriyle yerelde başlatır.
// Kullanım: npm run inquiry:dev — LITELLM_API_KEY, LLM_MODEL vb. bota ortam
// değişkeni olarak geçer (botun kendi .env dosyasındaki değerlerden önceliklidir). Bot kodu değişmez.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const dir = process.env.INQUIRY_BOT_DIR;
if (!dir || !existsSync(path.join(dir, "app", "main.py"))) {
  console.error("INQUIRY_BOT_DIR, inquiry-bot klonunun klasörünü göstermeli (.env.local).");
  process.exit(1);
}

const python = path.join(dir, ".venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");
if (!existsSync(python)) {
  console.error(`Python ortamı bulunamadı: ${python} — botun README'sindeki kurulum adımlarını çalıştırın.`);
  process.exit(1);
}

// Sitenin DATABASE_URL'i (burs başvuruları, Neon) bota geçmemeli; bot kendi veritabanını kullanır
// (varsayılan: klasöründeki SQLite). Ayrı bir veritabanı için INQUIRY_BOT_DATABASE_URL.
const env = { ...process.env };
delete env.DATABASE_URL;
if (env.INQUIRY_BOT_DATABASE_URL) env.DATABASE_URL = env.INQUIRY_BOT_DATABASE_URL;

const port = new URL(process.env.INQUIRY_BOT_API_URL || "http://localhost:8000").port || "8000";
const child = spawn(python, ["-m", "uvicorn", "app.main:create_app", "--factory", "--port", port], {
  cwd: dir,
  env,
  stdio: "inherit",
});
child.on("exit", (code) => process.exit(code ?? 0));
