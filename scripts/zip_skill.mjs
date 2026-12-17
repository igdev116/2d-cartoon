import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");
fs.mkdirSync(DIST_DIR, { recursive: true });

const mode = process.argv.includes("--workspace") ? "workspace" : "skill";

if (mode === "skill") {
  // Package ONLY the self-contained Antigravity skill folder (.agents/skills/create-video/)
  const outZip = path.join(DIST_DIR, "create-video-skill.zip");
  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

  const skillParent = path.join(ROOT, ".agents/skills");
  execSync(`zip -r -9 "${outZip}" "create-video" -x "*/.DS_Store" "*__pycache__*"`, {
    cwd: skillParent,
    stdio: "inherit",
  });
  const kb = (fs.statSync(outZip).size / 1024).toFixed(1);
  console.log(`\nPackaged skill zip: ${outZip} (${kb} KB)`);
} else {
  // Package clean portable workspace (code + skill + fonts + project scripts, excluding heavy media/models/deps)
  const outZip = path.join(DIST_DIR, "ong-ba-minh-workspace.zip");
  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

  const projectEntries = fs.existsSync(path.join(ROOT, "projects"))
    ? fs
        .readdirSync(path.join(ROOT, "projects"), { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^\d+$/.test(d.name))
        .sort((a, b) => Number(a.name) - Number(b.name))
        .flatMap((d) => [`projects/${d.name}/data`, `projects/${d.name}/scenes`, `projects/${d.name}/audio`])
    : [];

  const include = [
    ".agents/skills/create-video",
    "src",
    "audio",
    "scripts",
    "assets/fonts",
    "projects/index.json",
    ...projectEntries,
    "package.json",
    "requirements.txt",
    "README.md",
    "compress_media.sh",
    "AGENTS.md",
    "PROJECT_STRUCTURE.md",
    ".gitignore",
  ].filter((p) => fs.existsSync(path.join(ROOT, p)));

  const quoted = include.map((p) => `"${p}"`).join(" ");
  execSync(
    `zip -r -9 "${outZip}" ${quoted} -x "*/.DS_Store" "*__pycache__*" "*.pyc" "*.mp4" "*.mp3" "*.wav" "*.sf2" "*.bin"`,
    {
      cwd: ROOT,
      stdio: "inherit",
    }
  );
  const kb = (fs.statSync(outZip).size / 1024).toFixed(1);
  console.log(`\nPackaged clean workspace zip: ${outZip} (${kb} KB)`);
}
