import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { S3Client, PutObjectCommand, HeadObjectCommand, GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { coverSlots } from "./cover-slots";

export class MediaInputError extends Error {}

export const BUCKET = "aiman-portfolio-media";
export const PUBLIC_BASE = "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev";
const ENDPOINT = "https://fb471ee29cfb0cdbd6c05e4d54e24fd9.r2.cloudflarestorage.com";
export const COOKIE_NAME = "az_media_session";
export const SESSION_AGE = 60 * 60 * 12;
export const MAX_FILE = 2 * 1024 ** 3;
export const MAX_BATCH = 5 * 1024 ** 3;
export const TYPES: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  avif: "image/avif", mp4: "video/mp4", webm: "video/webm",
};
export const CATEGORIES = ["homepage", "photography", "videography", "thumbnails"] as const;
type Category = (typeof CATEGORIES)[number];
export type Receipt = { key: string; name: string; type: string; size: number; ticket: string };
type Asset = Omit<Receipt, "ticket"> & { url: string };

export function configured() {
  return Boolean(process.env.MEDIA_ADMIN_PASSWORD && process.env.MEDIA_ADMIN_PASSWORD.length >= 16
    && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);
}
function equal(a: string, b: string) {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}
export function passwordValid(password: unknown) {
  return configured() && typeof password === "string" && password.length <= 300
    && equal(password, process.env.MEDIA_ADMIN_PASSWORD!);
}
function sign(value: string) {
  return createHmac("sha256", process.env.R2_SECRET_ACCESS_KEY!)
    .update("az-media-v1\0").update(process.env.MEDIA_ADMIN_PASSWORD!).update("\0").update(value).digest("base64url");
}
export function createSession() {
  const payload = `${Date.now() + SESSION_AGE * 1000}.${randomUUID()}`;
  return `${payload}.${sign(payload)}`;
}
export function validSession(token?: string) {
  if (!configured() || !token || token.length > 256) return false;
  const [expiry, nonce, mac, ...rest] = token.split(".");
  if (!expiry || !nonce || !mac || rest.length || Number(expiry) <= Date.now()
    || Number(expiry) > Date.now() + SESSION_AGE * 1000 || !/^\d+$/.test(expiry)) return false;
  return equal(mac, sign(`${expiry}.${nonce}`));
}
function r2() {
  if (!configured()) throw new MediaInputError("Media storage isn't configured.");
  return new S3Client({
    region: "auto", endpoint: ENDPOINT, forcePathStyle: true,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
    requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED",
    maxAttempts: 2,
  });
}
export function slugify(v: string) {
  return v.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");
}
export function projectInfo(category: unknown, name: unknown) {
  if (typeof category !== "string" || !CATEGORIES.includes(category as Category)
    || typeof name !== "string" || name.trim().length > 100 || !slugify(name)) throw new MediaInputError("Choose a category and give your project a name.");
  return { category: category as Category, name: name.trim(), slug: slugify(name), prefix: `${category}/${slugify(name)}/` };
}
function ticketFor(receipt: Omit<Receipt, "ticket">) {
  return sign("upload:" + JSON.stringify([receipt.key, receipt.name, receipt.type, receipt.size]));
}
export async function prepareFile(category: unknown, project: unknown, file: { name?: unknown; size?: unknown }) {
  const info = projectInfo(category, project);
  if (typeof file?.name !== "string" || file.name.length > 250 || typeof file.size !== "number" || !Number.isSafeInteger(file.size) || file.size < 1 || file.size > MAX_FILE)
    throw new MediaInputError("Choose a valid file up to 2 GB.");
  const ext = file.name.split(".").pop()!.toLowerCase();
  const type = Object.hasOwn(TYPES, ext) ? TYPES[ext] : undefined;
  if (!type) throw new MediaInputError("Use JPG, PNG, WebP, AVIF, MP4 or WebM files.");
  if ((category === "photography" || category === "thumbnails") && !type.startsWith("image/"))
    throw new MediaInputError("This category accepts photos only.");
  const safeName = slugify(file.name.replace(/\.[^.]+$/, "")) || "media";
  const key = `${info.prefix}${randomUUID()}-${safeName}.${ext}`;
  const receipt = { key, name: file.name, type, size: file.size };
  const uploadUrl = await getSignedUrl(r2(), new PutObjectCommand({
    Bucket: BUCKET, Key: key, ContentType: type, ContentLength: file.size,
  }), { expiresIn: 3600, signableHeaders: new Set(["content-type", "content-length"]) });
  return { ...receipt, ticket: ticketFor(receipt), uploadUrl };
}
export async function checkStorage() {
  await r2().send(new ListObjectsV2Command({ Bucket: BUCKET, MaxKeys: 1 }));
}
export function manifestUrl(category: unknown, project: unknown) {
  return PUBLIC_BASE + "/" + projectInfo(category, project).prefix + "_portfolio.json";
}
export async function finishProject(category: unknown, name: unknown, receipts: Receipt[]) {
  const project = projectInfo(category, name);
  if (!Array.isArray(receipts) || receipts.length < 1 || receipts.length > 50) throw new MediaInputError("Upload between 1 and 50 files.");
  if (project.category === "thumbnails" && coverSlots.some(slot => slugify(slot.project) === project.slug) && receipts.length !== 1) throw new MediaInputError("Upload one image at a time for this cover position.");
  if (receipts.some(r => !r || typeof r.key !== "string" || !r.key.startsWith(project.prefix)
    || !/^[-a-z0-9.]+$/.test(r.key.slice(project.prefix.length)) || typeof r.name !== "string"
    || !Object.values(TYPES).includes(r.type) || !Number.isSafeInteger(r.size) || r.size < 1 || r.size > MAX_FILE
    || typeof r.ticket !== "string" || !equal(r.ticket, ticketFor(r)))) throw new MediaInputError("Invalid upload receipt. Please select your files again.");
  if (receipts.reduce((sum, r) => sum + r.size, 0) > MAX_BATCH) throw new MediaInputError("Upload up to 5 GB per batch.");
  const client = r2();
  const assets: Asset[] = [];
  for (let i = 0; i < receipts.length; i += 5) {
    assets.push(...await Promise.all(receipts.slice(i, i + 5).map(async r => {
      const head = await client.send(new HeadObjectCommand({ Bucket: BUCKET, Key: r.key }));
      if (head.ContentLength !== r.size || head.ContentType !== r.type) throw new MediaInputError("A file did not finish correctly. Retry the upload.");
      return { key: r.key, name: r.name, type: r.type, size: r.size, url: PUBLIC_BASE + "/" + r.key };
    })));
  }
  const key = project.prefix + "_portfolio.json";
  // Conditional writes prevent replacing an existing upload made in another tab.
  for (let attempt = 0; attempt < 3; attempt++) {
    let previous: Asset[] = [];
    let etag: string | undefined;
    try {
      const res = await client.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
      etag = res.ETag;
      const current = JSON.parse(await res.Body!.transformToString());
      if (!Array.isArray(current.assets) || !etag) throw new MediaInputError("Existing project index is invalid.");
      previous = current.assets;
    } catch (e) {
      if (!(e instanceof Error) || !["NoSuchKey", "NotFound"].includes(e.name)) throw e;
    }
    const merged = [...new Map([...previous, ...assets].map(asset => [asset.key, asset])).values()];
    if (merged.length > 500) throw new MediaInputError("This project has reached 500 files. Use another project name.");
    try {
      await client.send(new PutObjectCommand({
        Bucket: BUCKET, Key: key, ContentType: "application/json", CacheControl: "no-store",
        Body: JSON.stringify({ project: project.name, category: project.category, updatedAt: new Date().toISOString(), assets: merged }),
        ...(etag ? { IfMatch: etag } : { IfNoneMatch: "*" }),
      }));
      return { project: project.name, slug: project.slug, category: project.category, count: assets.length, manifest: manifestUrl(category, name) };
    } catch (e) {
      if (!(e instanceof Error) || !["PreconditionFailed", "ConditionalRequestConflict"].includes(e.name)) throw e;
    }
  }
  throw new MediaInputError("Another upload is finishing. Please retry saving.");
}
