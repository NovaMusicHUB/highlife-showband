// Lets /politica-de-confidentialitate work without the .html ending on any static host.
import { copyFile, mkdir } from "node:fs/promises";

const page = "politica-de-confidentialitate";
await mkdir(`out/${page}`, { recursive: true });
await copyFile(`out/${page}.html`, `out/${page}/index.html`);
