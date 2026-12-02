"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getDefaultSiteContent,
  isSiteContent,
  type SiteContent,
} from "@/lib/site-content";

const defaultContentSnapshot = JSON.stringify(getDefaultSiteContent());
let contentSnapshot = defaultContentSnapshot;
let contentLoadPromise: Promise<void> | null = null;
let contentRefreshTimer: number | null = null;
let sharedContentLoaded = false;
const contentListeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function subscribeToContent(onChange: () => void) {
  contentListeners.add(onChange);
  if (contentListeners.size === 1) {
    void refreshSharedContent();
    contentRefreshTimer = window.setInterval(() => {
      void refreshSharedContent();
    }, 30_000);
  }
  return () => {
    contentListeners.delete(onChange);
    if (contentListeners.size === 0 && contentRefreshTimer !== null) {
      window.clearInterval(contentRefreshTimer);
      contentRefreshTimer = null;
    }
  };
}

function getContentSnapshot() {
  return contentSnapshot;
}

function getServerContentSnapshot() {
  return defaultContentSnapshot;
}

function parseContentSnapshot(snapshot: string): SiteContent {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!isSiteContent(parsed)) {
      throw new Error("Struktur konten tersimpan tidak valid.");
    }
    return parsed;
  } catch (error) {
    console.error("Konten bersama tidak dapat dibaca.", error);
    return getDefaultSiteContent();
  }
}

function publishContent(content: SiteContent) {
  const snapshot = JSON.stringify(content);
  const changed = snapshot !== contentSnapshot;
  contentSnapshot = snapshot;
  const wasLoaded = sharedContentLoaded;
  sharedContentLoaded = true;
  if (!changed && wasLoaded) return;
  contentListeners.forEach((listener) => listener());
}

async function refreshSharedContent() {
  if (contentLoadPromise) return contentLoadPromise;
  contentLoadPromise = (async () => {
    try {
      const response = await fetch("/api/content", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Konten bersama tidak dapat dimuat (HTTP ${response.status}).`);
      }
      const result: unknown = await response.json();
      if (!isRecord(result) || !isSiteContent(result.content)) {
        throw new Error("Respons konten bersama tidak valid.");
      }
      publishContent(result.content);
    } catch (error) {
      console.error("Konten bersama tidak dapat dimuat.", error);
    }
  })().finally(() => {
    contentLoadPromise = null;
  });
  return contentLoadPromise;
}

async function saveContentResponse(response: Response) {
  if (!response.ok) {
    let message = `Konten gagal disimpan (HTTP ${response.status}).`;
    try {
      const body: unknown = await response.json();
      if (isRecord(body) && typeof body.error === "string") message = body.error;
    } catch {
      console.error("Respons kesalahan penyimpanan konten tidak dapat dibaca.");
    }
    throw new Error(message);
  }
  const result: unknown = await response.json();
  if (!isRecord(result) || !isSiteContent(result.content)) {
    throw new Error("Respons konten tersimpan tidak valid.");
  }
  publishContent(result.content);
}

export function useSiteContent() {
  const snapshot = useSyncExternalStore(
    subscribeToContent,
    getContentSnapshot,
    getServerContentSnapshot,
  );
  return useMemo(() => parseContentSnapshot(snapshot), [snapshot]);
}

export function useSiteContentLoaded() {
  return useSyncExternalStore(
    subscribeToContent,
    () => sharedContentLoaded,
    () => false,
  );
}

export async function saveSiteContent(content: SiteContent) {
  if (!isSiteContent(content)) {
    throw new Error("Periksa kembali konten sebelum menyimpan.");
  }
  await saveContentResponse(await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  }));
}

export async function resetSiteContent() {
  await saveContentResponse(await fetch("/api/admin/content/reset", {
    method: "POST",
  }));
}
