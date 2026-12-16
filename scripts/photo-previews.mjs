// Regenerate after replacing the source photos. Keep these out of the request waterfall.
import sharp from "sharp";
import { readdir, writeFile } from "node:fs/promises";

const previews = {};
for (const dir of ["src/imports/shared/teachers", "public/children/school", "public/blog/images"]) {
  for (const file of (await readdir(dir)).sort()) {
    if (!/\.(webp|png|jpg)$/.test(file)) continue;
    if (dir.endsWith("school") && !/^(review-\d(-gallery-\d)?|pavel|grigory|rafael-960|innopolis|hero-mobile)\./.test(file)) continue;
    const preview = await sharp(dir + "/" + file).resize(12, 12, { fit: "inside" }).blur(1).webp({quality: 40}).toBuffer();
    previews[file] = preview.toString("base64");
  }
}
await writeFile("src/app/components/photoPreviews.json", JSON.stringify(previews, null, 2) + "\n");
