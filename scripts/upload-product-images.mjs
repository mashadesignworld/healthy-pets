// Uploads the images in public/images/products/ (named <product-slug>.jpg) to the
// "product-images" bucket and links them to the matching product as its main photo.
// Run once after seeding:   npm run db:upload-product-images
// Needs SUPABASE_SERVICE_ROLE_KEY in .env.local. Keep that key on your computer only.
import { createClient } from "@supabase/supabase-js";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const dir = path.join(process.cwd(), "public", "images", "products");
const files = (await readdir(dir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const types = { ".png": "image/png", ".webp": "image/webp" };

for (const file of files) {
  const slug = file.replace(/\.[^.]+$/, "");
  const { data: product, error: findError } = await supabase.from("products").select("id, name").eq("slug", slug).maybeSingle();
  if (findError) { console.error(`${file}: ${findError.message}`); continue; }
  if (!product) { console.log(`skip ${file}: no product with slug "${slug}"`); continue; }

  const { count } = await supabase.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", product.id);
  if (count) { console.log(`skip ${file}: ${product.name} already has an image`); continue; }

  const ext = path.extname(file).toLowerCase();
  const storagePath = `${product.id}/${slug}${ext}`;
  const upload = await supabase.storage
    .from("product-images")
    .upload(storagePath, await readFile(path.join(dir, file)), { contentType: types[ext] ?? "image/jpeg", upsert: true });
  if (upload.error) { console.error(`${file}: upload failed: ${upload.error.message}`); continue; }

  const { error } = await supabase
    .from("product_images")
    .insert({ product_id: product.id, storage_path: storagePath, alt_text: product.name, is_primary: true, sort_order: 0 });
  console.log(error ? `${file}: ${error.message}` : `done ${file} -> ${product.name}`);
}
