'use client';

import React, { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadImageFile } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface ImageDropzoneProps {
  value: string;
  onChange: (url: string) => void;
  onError?: (msg: string) => void;
  onUploaded?: (url: string) => void;
  label?: string;
  hint?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Reusable Drag-and-Drop or Click-to-Select Image Uploader with glass styling and instant preview.
 */
export function ImageDropzone({
  value,
  onChange,
  onError,
  onUploaded,
  label = 'Upload Image',
  hint = 'Drag and drop JPG, PNG, or WebP here, or click to select (max 5 MB)',
  compact = false,
  className,
}: ImageDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function processFile(file: File) {
    setUploading(true);
    try {
      const uploadedUrl = await uploadImageFile(file);
      onChange(uploadedUrl);
      onUploaded?.(uploadedUrl);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!dragging) setDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  return (
    <div className={cn('space-y-2.5', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'group relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer select-none',
          compact ? 'p-3.5' : 'p-5',
          dragging
            ? 'border-[#00A88F] bg-[#E6FAF6]/90 shadow-[0_0_0_4px_rgba(0,168,143,0.16)] scale-[1.01]'
            : 'border-slate-300/90 bg-white/80 hover:border-[#00A88F] hover:bg-[#E6FAF6]/40'
        )}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={handleFileChange}
        />

        <div className={cn('flex items-center gap-3.5', compact ? 'flex-row' : 'flex-col text-center sm:flex-row sm:text-left')}>
          <div
            className={cn(
              'flex shrink-0 items-center justify-center rounded-xl transition-all duration-300',
              compact ? 'h-10 w-10' : 'h-12 w-12',
              dragging
                ? 'bg-[#00A88F] text-white scale-110'
                : 'hl-ai-icon-light text-[#00A88F] group-hover:scale-105'
            )}
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : dragging ? (
              <UploadCloud className="h-5 w-5" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-sm font-semibold text-[#051B38]">
              {uploading
                ? 'Uploading image securely...'
                : dragging
                  ? 'Drop image here to upload'
                  : label}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">{hint}</p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#051B38] px-3.5 py-2 text-xs font-semibold text-white group-hover:bg-[#00A88F] transition-colors">
            <UploadCloud className="h-3.5 w-3.5" />
            Select File
          </span>
        </div>
      </div>

      {value && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00A88F]/30 bg-[#E6FAF6]/45 p-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={value}
              alt="Uploaded preview"
              className="h-12 w-16 rounded-lg object-cover border border-white shadow-xs shrink-0 bg-white"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#051B38]">Image attached</p>
              <p className="text-[11px] text-slate-500 truncate">{value}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
            aria-label="Remove uploaded image"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
