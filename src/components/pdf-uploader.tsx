'use client';

import * as React from 'react';
import { UploadCloud, FileText, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { extractPdfText } from '@/lib/pdf';

interface Props {
  onExtracted: (text: string, fileName: string) => void;
  disabled?: boolean;
}

export function PdfUploader({ onExtracted, disabled }: Props) {
  const [busy, setBusy] = React.useState(false);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      toast.error('Please upload a PDF file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('PDF is too large (max 8 MB).');
      return;
    }
    setBusy(true);
    setFileName(file.name);
    try {
      const text = await extractPdfText(file);
      if (!text.trim()) {
        toast.error('No selectable text found in this PDF. Try a text-based resume.');
        setFileName(null);
        return;
      }
      onExtracted(text, file.name);
      toast.success(`Extracted ${text.split(/\s+/).length} words from ${file.name}`);
    } catch (e) {
      console.error(e);
      toast.error('Could not parse this PDF. You can paste the text manually.');
      setFileName(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        disabled={disabled || busy}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
          e.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || busy}
        onClick={() => inputRef.current?.click()}
        className="gap-1.5"
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <UploadCloud className="size-4" />
        )}
        {busy ? 'Reading…' : 'Upload PDF'}
      </Button>
      {fileName && !busy && (
        <span className="inline-flex items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 text-xs text-muted-foreground">
          <FileText className="size-3" />
          <span className="max-w-[140px] truncate">{fileName}</span>
          <button
            type="button"
            aria-label="Remove file"
            onClick={() => setFileName(null)}
            className="text-muted-foreground/70 hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </span>
      )}
    </div>
  );
}
