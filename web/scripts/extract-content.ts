import * as fs from "fs";
import * as path from "path";

const WEB_ROOT = path.resolve(__dirname, "..");
const PROJECT_ROOT = path.resolve(WEB_ROOT, "..");
const AGENTS_DIR = path.join(PROJECT_ROOT, "agents");
const DOCS_DIR = path.join(PROJECT_ROOT, "docs");
const USE_CODEX_DIR = path.join(PROJECT_ROOT, "use-codex");
const USE_DOCS_DIR = path.join(USE_CODEX_DIR, "docs");
const OUT_DIR = path.join(WEB_ROOT, "src", "data", "generated");

interface VersionInfo {
  id: string;
  title: string;
  filename: string;
  source: string;
  classes: string[];
  functions: string[];
  tools: string[];
  loc: number;
  diff?: {
    newClasses: string[];
    newFunctions: string[];
    newTools: string[];
    locDelta: number;
  };
}

interface DocEntry {
  version: string;
  locale: string;
  content: string;
}

function extractPythonInfo(filePath: string): { classes: string[]; functions: string[]; tools: string[]; loc: number } {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const classes: string[] = [];
  const functions: string[] = [];
  const tools: string[] = [];
  const classRe = /^class\s+(\w+)/;
  const funcRe = /^(?:async\s+)?def\s+(\w+)/;
  const toolRe = /"name":\s*"(\w+)"/;
  for (const line of lines) {
    const cm = line.match(classRe);
    if (cm) classes.push(cm[1]);
    const fm = line.match(funcRe);
    if (fm && !fm[1].startsWith("_")) functions.push(fm[1]);
    const tm = line.match(toolRe);
    if (tm) tools.push(tm[1]);
  }
  return { classes, functions, tools, loc: lines.length };
}

function extractVersions(): VersionInfo[] {
  const versions: VersionInfo[] = [];
  const prevInfo = { classes: [] as string[], functions: [] as string[], tools: [] as string[], loc: 0 };

  for (let i = 1; i <= 12; i++) {
    const id = `s${String(i).padStart(2, "0")}`;
    let info = { classes: [] as string[], functions: [] as string[], tools: [] as string[], loc: 0 };
    let source = "";
    let filename = "";
    try {
      const files = fs.readdirSync(AGENTS_DIR).filter((f) => f.startsWith(id) && f.endsWith(".py"));
      if (files.length > 0) {
        filename = files[0];
        source = fs.readFileSync(path.join(AGENTS_DIR, files[0]), "utf-8");
        info = extractPythonInfo(path.join(AGENTS_DIR, files[0]));
      }
    } catch {}

    const version: VersionInfo = {
      id,
      title: id,
      filename,
      source,
      ...info,
      diff: {
        newClasses: info.classes.filter((c) => !prevInfo.classes.includes(c)),
        newFunctions: info.functions.filter((f) => !prevInfo.functions.includes(f)),
        newTools: info.tools.filter((t) => !prevInfo.tools.includes(t)),
        locDelta: info.loc - prevInfo.loc,
      },
    };
    versions.push(version);
    Object.assign(prevInfo, info);
  }
  return versions;
}

function extractDocs(): DocEntry[] {
  const docs: DocEntry[] = [];
  const locales = ["zh", "en", "ja"];
  for (let i = 1; i <= 12; i++) {
    const id = `s${String(i).padStart(2, "0")}`;
    for (const locale of locales) {
      const dir = path.join(DOCS_DIR, locale);
      try {
        const files = fs.readdirSync(dir).filter((f) => f.startsWith(id) && f.endsWith(".md"));
        if (files.length > 0) {
          docs.push({ version: id, locale, content: fs.readFileSync(path.join(dir, files[0]), "utf-8") });
        }
      } catch {}
    }
  }
  return docs;
}

function extractUseDocs(): DocEntry[] {
  const docs: DocEntry[] = [];
  const locales = ["zh", "en", "ja"];
  for (let i = 1; i <= 9; i++) {
    const id = `u${String(i).padStart(2, "0")}`;
    for (const locale of locales) {
      const dir = path.join(USE_DOCS_DIR, locale);
      try {
        const files = fs.readdirSync(dir).filter((f) => f.startsWith(id) && f.endsWith(".md"));
        if (files.length > 0) {
          docs.push({ version: id, locale, content: fs.readFileSync(path.join(dir, files[0]), "utf-8") });
        }
      } catch {}
    }
  }
  return docs;
}

function copyToPublic(docs: DocEntry[], prefix: string) {
  const publicDir = path.join(WEB_ROOT, "public", prefix);
  fs.mkdirSync(publicDir, { recursive: true });
  for (const doc of docs) {
    const localeDir = path.join(publicDir, doc.locale);
    fs.mkdirSync(localeDir, { recursive: true });
    fs.writeFileSync(path.join(localeDir, `${doc.version}.md`), doc.content);
  }
  console.log(`Copied ${docs.length} docs to public/${prefix}/`);
}

function copyUseCodexAssets() {
  const destDir = path.join(WEB_ROOT, "public", "use-codex");
  fs.rmSync(destDir, { recursive: true, force: true });
  const examplesSrc = path.join(USE_CODEX_DIR, "examples");
  if (fs.existsSync(examplesSrc)) {
    fs.cpSync(examplesSrc, path.join(destDir, "examples"), { recursive: true });
  }
  const crossRefSrc = path.join(USE_CODEX_DIR, "cross-ref");
  if (fs.existsSync(crossRefSrc)) {
    fs.cpSync(crossRefSrc, path.join(destDir, "cross-ref"), { recursive: true });
  }
  console.log(`Copied use-codex assets to public/use-codex/`);
}

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  const versions = extractVersions();
  fs.writeFileSync(path.join(OUT_DIR, "versions.json"), JSON.stringify(versions, null, 2));
  console.log(`Extracted ${versions.length} versions`);

  const docs = extractDocs();
  fs.writeFileSync(path.join(OUT_DIR, "docs.json"), JSON.stringify(docs, null, 2));
  console.log(`Extracted ${docs.length} learn docs`);

  const useDocs = extractUseDocs();
  fs.writeFileSync(path.join(OUT_DIR, "use-docs.json"), JSON.stringify(useDocs, null, 2));
  console.log(`Extracted ${useDocs.length} use docs`);

  copyToPublic(docs, "docs");
  copyToPublic(useDocs, "use-docs");
  copyUseCodexAssets();

  console.log("Content extraction complete.");
}

main();
