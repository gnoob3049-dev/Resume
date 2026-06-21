'use client';

/**
 * Client-side PDF text extraction via pdf.js (pdfjs-dist), running in a Web
 * Worker so the main thread never blocks. The worker is loaded from a
 * version-matched CDN URL (determined from the installed package's `version`
 * export) — no bundler-specific worker config required.
 *
 * The extracted text is returned to the caller; it is NEVER sent to any server.
 */

export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  // Match the worker to the exact installed version to avoid API drift.
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({
    data: arrayBuffer,
    disableAutoFetch: true,
    disableStream: true,
  });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ('str' in it ? (it as { str: string }).str : ''))
      .join(' ');
    pages.push(text);
  }
  return pages.join('\n');
}
