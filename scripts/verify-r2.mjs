// Optional deployment-time smoke test. Does not touch portfolio media.
import { S3Client, ListObjectsV2Command, PutObjectCommand, HeadObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

if (process.env.MEDIA_VERIFY_ON_BUILD !== "1" || process.env.VERCEL_ENV !== "production") {
  console.log("Media verification skipped (not requested for this build).");
  process.exit(0);
}
const bucket = "aiman-portfolio-media";
const origin = "https://aimanzhafly.com";
const publicBase = "https://pub-0d5576be48ab4ebb8a1267e6d7acc336.r2.dev";
const endpoint = "https://fb471ee29cfb0cdbd6c05e4d54e24fd9.r2.cloudflarestorage.com";
const prefix = "_az-upload-verification/" + randomUUID();
const key = prefix + "/test.png";
const manifest = prefix + "/test.json";
const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF9sAAAAASUVORK5CYII=", "base64");
let step = "configuration";
let client;
let wroteImage = false;
let wroteManifest = false;
try {
  assert(process.env.MEDIA_ADMIN_PASSWORD?.length >= 16 && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);
  client = new S3Client({
    endpoint, region: "auto", forcePathStyle: true,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
    requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED",
    maxAttempts: 2,
  });
  step = "credentials and bucket";
  await client.send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 1 }));
  console.log("R2 VERIFY: bucket credentials OK.");
  step = "presigned browser preflight";
  const url = await getSignedUrl(client, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: "image/png", ContentLength: image.length }), { expiresIn: 300, signableHeaders: new Set(["content-type", "content-length"]) });
  const pre = await fetch(url, { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": "content-type" }, signal: AbortSignal.timeout(15000) });
  assert(pre.ok, "CORS preflight returned " + pre.status);
  assert(pre.headers.get("access-control-allow-origin") === origin, "Portfolio origin not allowed");
  assert(pre.headers.get("access-control-allow-methods")?.includes("PUT"), "PUT not allowed");
  console.log("R2 VERIFY: website upload permission OK.");
  step = "direct upload";
  const res = await fetch(url, { method: "PUT", headers: { Origin: origin, "Content-Type": "image/png", "Content-Length": String(image.length) }, body: image, signal: AbortSignal.timeout(15000) });
  assert(res.ok, "Upload returned " + res.status);
  wroteImage = true;
  assert(res.headers.get("access-control-allow-origin") === origin, "Upload CORS response not present");
  const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  assert(head.ContentLength === image.length && head.ContentType === "image/png");
  console.log("R2 VERIFY: direct upload and stored file OK.");
  step = "public media read";
  const publicRead = await fetch(publicBase + "/" + key, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  assert(publicRead.ok, "Public media returned " + publicRead.status);
  assert(Buffer.from(await publicRead.arrayBuffer()).equals(image), "Public image mismatch");
  console.log("R2 VERIFY: public media retrieval OK.");
  step = "project manifest";
  const first = await client.send(new PutObjectCommand({ Bucket: bucket, Key: manifest, ContentType: "application/json", Body: '{"assets":[]}', IfNoneMatch: "*" }));
  wroteManifest = true;
  assert(first.ETag);
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: manifest, ContentType: "application/json", Body: '{"assets":[1]}', IfMatch: first.ETag }));
  const saved = await client.send(new GetObjectCommand({ Bucket: bucket, Key: manifest }));
  assert((await saved.Body.transformToString()) === '{"assets":[1]}');
  console.log("R2 VERIFY: project index and conditional updates OK.");
} catch (error) {
  console.error("R2 VERIFY FAILED at " + step + ". Provider status: " + (error?.$metadata?.httpStatusCode ?? "not available") + ". Error type: " + (error?.name ?? "unknown") + ".");
  process.exitCode = 1;
} finally {
  if (client) {
    try {
      if (wroteImage) await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
      if (wroteManifest) await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: manifest }));
      console.log("R2 VERIFY: test cleanup finished.");
    } catch {
      console.error("R2 VERIFY: test cleanup failed (only generated test objects affected).");
      process.exitCode = 1;
    }
    client.destroy();
  }
}
if (!process.exitCode) console.log("R2 VERIFY: ALL CHECKS PASSED.");
