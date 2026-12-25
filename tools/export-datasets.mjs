/* Menulis dataset sintetis ke stdout sebagai JSON, supaya penilai bisa
   diperiksa di CPython pada data yang sama persis dengan yang dipakai
   browser. Lihat tools/verify-graders.py. */
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const HERE = dirname(fileURLToPath(import.meta.url));
const { REG_DATA, LOGIT_DATA, SPIRAL_DATA } =
  await import(join(HERE, "..", "web", "content", "datasets.js"));
process.stdout.write(JSON.stringify({ reg: REG_DATA, logit: LOGIT_DATA, spiral: SPIRAL_DATA }));
