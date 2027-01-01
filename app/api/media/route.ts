import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, SESSION_AGE, configured, createSession, validSession, passwordValid, prepareFile, finishProject, checkStorage, MediaInputError } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
function authenticated(req: NextRequest) {
  return validSession(req.cookies.get(COOKIE_NAME)?.value);
}
function allowedOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    const supplied = new URL(origin);
    const local = ["127.0.0.1", "localhost"].includes(supplied.hostname);
    return supplied.host === host && (supplied.protocol === "https:" || (local && supplied.protocol === "http:"));
  } catch { return false; }
}
export async function POST(req: NextRequest) {
  if (!allowedOrigin(req)) return reply({ error: "Request not allowed." }, 403);
  if (!configured()) return reply({ error: "Upload access is not set up yet." }, 503);
  if (!(req.headers.get("content-type") || "").startsWith("application/json")) return reply({ error: "Invalid request." }, 415);
  if (Number(req.headers.get("content-length")) > 100_000) return reply({ error: "Request too large." }, 413);
  let body;
  try { const raw = await req.text(); if (raw.length > 100_000) return reply({ error: "Request too large." }, 413); body = JSON.parse(raw); }
  catch { return reply({ error: "Invalid request." }, 400); }
  if (!body || typeof body !== "object") return reply({ error: "Invalid request." }, 400);
  if (body.action === "login") {
    if (!passwordValid(body.password)) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return reply({ error: "Incorrect password." }, 401);
    }
    const response = reply({ ok: true });
    response.cookies.set(COOKIE_NAME, createSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: SESSION_AGE });
    return response;
  }
  if (!authenticated(req)) return reply({ error: "Please sign in again." }, 401);
  if (body.action === "logout") {
    const response = reply({ ok: true });
    response.cookies.set(COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
    return response;
  }
  try {
    if (body.action === "check") {
      await checkStorage();
      return reply({ ok: true });
    }
    if (body.action === "prepare") return reply(await prepareFile(body.category, body.project, body.file));
    if (body.action === "finish") return reply(await finishProject(body.category, body.project, body.receipts));
    return reply({ error: "Unknown action." }, 400);
  } catch (error) {
    // Don't log or return storage URLs, signatures, keys, or provider response details.
    if (error instanceof MediaInputError) return reply({ error: error.message }, 400);
    return reply({ error: "Storage connection or upload verification failed. Please try again." }, 502);
  }
}
