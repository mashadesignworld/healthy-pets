/** Storage bucket names. They match supabase/migrations/..._storage_buckets.sql. */
export const BUCKETS = {
  dogs: "dog-images",
  products: "product-images",
  blog: "blog-images",
  team: "team-images",
  site: "site-assets",
} as const;

export type BucketName = (typeof BUCKETS)[keyof typeof BUCKETS];

/** Public URL for a file stored in one of our (public-read) buckets. Returns undefined when there is no path. */
export function publicImageUrl(bucket: BucketName, path?: string | null): string | undefined {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !path) return undefined;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${bucket}/${encoded}`;
}

/** "<parentId>/<random>.<ext>": the path convention used for every uploaded image. */
export function buildImagePath(parentId: string, originalName: string): string {
  const ext = (originalName.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  return `${parentId}/${globalThis.crypto.randomUUID()}.${ext}`;
}

export const IMAGE_UPLOAD_RULES = {
  maxBytes: 5 * 1024 * 1024,
  mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
} as const;
