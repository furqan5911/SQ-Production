import type { SyntheticEvent } from "react";

// Lightweight preview clips for autoplaying muted cards (first ~12s, <=720p,
// no audio, faststart) live on R2 under previews/. Full-quality originals are
// still used anywhere someone actually watches (project pages, reel modal,
// click-to-play).
//
// Convention: project card preview = previews/<project-slug>.mp4
// Adding a project? Upload its preview with that name — no code change needed.
// If it's missing, previewFallback() swaps the card back to the original video.
const R2_BASE = "https://pub-b15bbd49746c4d96b2482593b2520339.r2.dev";

export function cardPreviewSrc(slug: string) {
  return `${R2_BASE}/previews/${slug}.mp4`;
}

export function reelPreviewSrc(name: string) {
  return `${R2_BASE}/previews/${name}.mp4`;
}

export function aiAdPreviewSrc(name: string) {
  return `${R2_BASE}/previews/ai-ads/${name}.mp4`;
}

// onError handler for a <video> playing a preview: if the preview file can't
// load (not uploaded yet, typo), fall back to the original once.
export function previewFallback(original: string | undefined) {
  return (e: SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (!original || v.dataset.previewFallback) return;
    v.dataset.previewFallback = "1";
    v.src = original;
    v.play().catch(() => {});
  };
}
