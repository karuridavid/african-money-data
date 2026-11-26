// Rebuilds the dataset from the public SwiftPesa Open Data API.
// Reads only the public API (never a database), so nothing private can get in.
//
//   node scripts/update.mjs                # from https://swiftpesa.co.ke
//   API_BASE=http://localhost:3123/api/open/v1 node scripts/update.mjs
import { mkdir, writeFile, readFile } from "node:fs/promises";

const API = (process.env.API_BASE ?? "https://swiftpesa.co.ke/api/open/v1").replace(/\/$/, "");
const ROOT = new URL("..", import.meta.url);
const DATA = new URL("data/", ROOT);

async function get(path) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(API + path, { headers: { "User-Agent": "african-money-data-updater (+https://github.com/karuridavid/african-money-data)" } });
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, (Number(res.headers.get("retry-after")) || 60) * 1000 + 500));
      continue;
    }
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    return res.text();
  }
  throw new Error(`${path}: still rate limited`);
}

const index = JSON.parse(await get("/")).data;
const spec = JSON.parse(await get("/openapi.json"));
const descriptions = Object.fromEntries(
  spec.paths["/export/{file}"].get.description
    .split("\n")
    .map((l) => l.replace(/^- /, "").split(/: (.*)/s))
    .map(([name, d]) => [name, d]),
);

await mkdir(DATA, { recursive: true });
const resources = [];
for (const url of index.endpoints.exports) {
  const name = url.split("/").pop();
  const body = await get(`/export/${name}`);
  if (body.length < 50) throw new Error(`${name} came back empty; not overwriting`);
  await writeFile(new URL(name, DATA), body);
  const csv = name.endsWith(".csv");
  const resource = {
    name: name.replace(/\.(csv|json)$/, ""),
    path: `data/${name}`,
    format: csv ? "csv" : "json",
    mediatype: csv ? "text/csv" : "application/json",
    description: descriptions[name] ?? "",
    sources: [{ title: "SwiftPesa Open Data API", path: url }],
  };
  if (csv) {
    const header = body.slice(0, body.indexOf("\n")).split(",");
    resource.schema = { fields: header.map((f) => ({ name: f })) };
    resource.rows = body.trimEnd().split("\n").length - 1;
  }
  resources.push(resource);
}

const pkg = JSON.parse(await readFile(new URL("datapackage.base.json", ROOT), "utf8"));
pkg.resources = resources;
await writeFile(new URL("datapackage.json", ROOT), JSON.stringify(pkg, null, 2) + "\n");

// Kaggle reads dataset-metadata.json; its id needs the account's username.
const kaggleUser = process.env.KAGGLE_USERNAME;
if (kaggleUser) {
  await writeFile(
    new URL("dataset-metadata.json", ROOT),
    JSON.stringify(
      {
        id: `${kaggleUser}/african-money-data`,
        title: "African Money Data: PAYE, Mobile Money Fees",
        subtitle: "Tax bands, payroll deductions, mobile money charges and central bank rates",
        description: (await readFile(new URL("README.md", ROOT), "utf8")).replace(/^---[\s\S]*?---\n/, ""),
        licenses: [{ name: "CC-BY-4.0" }],
        keywords: ["finance", "africa", "economics", "government"],
        resources: resources.map((r) => ({ path: r.path.replace(/^data\//, ""), description: r.description })),
      },
      null,
      2,
    ) + "\n",
  );
}

console.log(`Updated ${resources.length} files from ${API}`);
