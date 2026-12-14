// Builds the site into the repo root, which Vercel serves as plain static files.
// Assets (lib/, fonts/, img/, refs/, targets.mind) live at the root already.
//   cd source && npm install && npm run build
import * as esbuild from "esbuild";
import { execSync } from "child_process";
import { readFileSync, writeFileSync, rmSync } from "fs";

const OUT = "..";
await esbuild.build({
  entryPoints: ["src/main.tsx"], bundle: true, minify: true, format: "iife", jsx: "automatic",
  target: ["es2019", "safari14"], outfile: `${OUT}/app.js`, loader: { ".css": "empty" },
  define: { "process.env.NODE_ENV": '"production"' }, legalComments: "none",
});
execSync("npx tailwindcss -i src/styles.css -o tw.tmp.css --minify", { stdio: "inherit" });
const css = readFileSync("src/tokens.css", "utf8").replace(/url\("\/fonts\//g, 'url("fonts/') + readFileSync("tw.tmp.css", "utf8");
writeFileSync(`${OUT}/app.css`, css);
rmSync("tw.tmp.css");
const v = Date.now().toString(36);
writeFileSync(`${OUT}/index.html`, readFileSync("index.html", "utf8").replaceAll("__V__", v));
console.log("built", v);
