import type { CoverSlotId } from "./cover-slots";

// Only published cover overrides go here. Until a cover is published, each
// position keeps its existing image. Uploading does not change the public site.
type CoverAsset = { url: string; position?: string };
export const coverOverrides: Partial<Record<CoverSlotId, CoverAsset>> = {};

export function coverImage(id: CoverSlotId, fallback: string): string;
export function coverImage(id: CoverSlotId): string | undefined;
export function coverImage(id: CoverSlotId, fallback?: string) {
  return coverOverrides[id]?.url ?? fallback;
}

export function coverPosition(id: CoverSlotId, fallback = "center") {
  const cover = coverOverrides[id];
  return cover ? (cover.position ?? "center") : fallback;
}
