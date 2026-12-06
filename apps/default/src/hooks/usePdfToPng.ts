/**
 * usePdfToPng
 * Renders the first page of a PDF (via PDF.js CDN) onto a canvas,
 * exports it as a PNG data-URL, and caches it in module scope so
 * the conversion only runs once per session.
 */

import { useState, useEffect } from 'react';

const PDF_URL =
  'https://files.taskade.com/space-files/cafa7a77-b4fe-4b84-86d8-190db54a29e2/original/phoenix_final_logo.pdf';

const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs';
const PDFJS_WORKER =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs';

// Module-level cache so the render only happens once
let cachedPng: string | null = null;
let pendingPromise: Promise<string> | null = null;

async function renderPdfToPng(): Promise<string> {
  if (cachedPng) return cachedPng;
  if (pendingPromise) return pendingPromise;

  pendingPromise = (async () => {
    // Dynamically import PDF.js from CDN
    const pdfjsModule = await import(/* @vite-ignore */ PDFJS_CDN);
    const pdfjsLib = pdfjsModule.default ?? pdfjsModule;

    // Point the worker at the matching CDN worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;

    const loadingTask = pdfjsLib.getDocument({
      url: PDF_URL,
      // Allow cross-origin PDF loading
      withCredentials: false,
    });

    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);

    // Render at 3× scale for crisp PNG output
    const SCALE = 3;
    const viewport = page.getViewport({ scale: SCALE });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;

    const dataUrl = canvas.toDataURL('image/png');
    cachedPng = dataUrl;
    return dataUrl;
  })();

  return pendingPromise;
}

// ─── Public API ────────────────────────────────────────────────────────────────

export type PdfPngState =
  | { status: 'loading'; png: null }
  | { status: 'ready';   png: string }
  | { status: 'error';   png: null };

/** Fallback PNG (existing bird logo) used while loading or on error */
export const FALLBACK_PNG =
  'https://files.taskade.com/space-files/7d3a3a67-ac60-4513-9ca5-208766c5679a/original/phoenix_web_logo.png';

export function usePdfToPng(): PdfPngState {
  const [state, setState] = useState<PdfPngState>(
    cachedPng
      ? { status: 'ready', png: cachedPng }
      : { status: 'loading', png: null }
  );

  useEffect(() => {
    if (cachedPng) {
      setState({ status: 'ready', png: cachedPng });
      return;
    }

    let cancelled = false;

    renderPdfToPng()
      .then((png) => {
        if (!cancelled) setState({ status: 'ready', png });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', png: null });
      });

    return () => { cancelled = true; };
  }, []);

  return state;
}
