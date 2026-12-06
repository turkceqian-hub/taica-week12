// 把 src/ 底下的 HTML 用 Edge / Chrome headless 截成 PNG，輸出到 output/
// 用法：node render.mjs            （全部）
//       node render.mjs 02          （只渲染檔名含 02 的）
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

// 每個作品的尺寸寫死在這裡，跟 HTML 裡的 --w / --h 一致
const jobs = [
  { src: "src/01-poster-prompt-injection.html", out: "output/01-poster-prompt-injection.png", w: 1080, h: 1920 },
  { src: "src/02-card-jailbreak.html",          out: "output/02-card-jailbreak.png",          w: 1080, h: 1350 },
  { src: "src/03-cover-report.html",            out: "output/03-cover-report.png",            w: 1920, h: 1080 },
  { src: "src/drift/02-card-v1-drift.html",     out: "output/drift/02-card-v1-drift.png",     w: 1080, h: 1350 },
];

const browsers = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const browser = browsers.find(existsSync);
if (!browser) throw new Error("找不到 Edge 或 Chrome");

const filter = process.argv[2];
for (const job of jobs.filter(j => !filter || j.src.includes(filter))) {
  const out = resolve(root, job.out);
  mkdirSync(dirname(out), { recursive: true });
  execFileSync(browser, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--virtual-time-budget=2000",
    `--window-size=${job.w},${job.h}`,
    `--screenshot=${out}`,
    pathToFileURL(resolve(root, job.src)).href,
  ], { stdio: "ignore" });
  console.log(`[+] ${job.out}  ${job.w}x${job.h}`);
}
