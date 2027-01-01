import type { Metadata } from "next";
import { cookies } from "next/headers";
import { COOKIE_NAME, configured, validSession } from "@/lib/media";
import MediaUploader from "./uploader";
export const metadata: Metadata = {
  title: "Media Studio | Aiman Zhafly",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return <MediaUploader ready={configured()} signedIn={validSession(token)} />;
}
