import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/db";
import { useResolvedImage, isHttpUrl } from "@/lib/cardImage";
import { Upload, X } from "lucide-react";

const ACCEPT = "image/png,image/jpeg,image/webp";
const MAX_MB = 5;

export function ImageUploader({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange: (v: string | null) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resolved = useResolvedImage(value);

  useEffect(() => { setError(null); }, [value]);

  async function upload(file: File) {
    setError(null);
    if (!ACCEPT.split(",").includes(file.type)) { setError("PNG, JPG or WEBP only."); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setError(`Max ${MAX_MB}MB.`); return; }
    setBusy(true); setProgress(10);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
      const path = `${crypto.randomUUID()}.${ext}`;
      setProgress(40);
      const { error: upErr } = await supabase.storage
        .from("card-images")
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      setProgress(90);
      // Delete previous storage object if this was our own upload
      if (value && !isHttpUrl(value)) {
        await supabase.storage.from("card-images").remove([value]).catch(() => {});
      }
      onChange(path);
      setProgress(100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      setTimeout(() => setProgress(0), 400);
    }
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragOver(false);
          const f = e.dataTransfer.files?.[0]; if (f) upload(f);
        }}
        onClick={() => inputRef.current?.click()}
        className={`glass relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden text-xs ${
          dragOver ? "ring-2 ring-primary" : ""
        }`}
      >
        {resolved ? (
          <img src={resolved} alt="Card" className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 opacity-70">
            <Upload size={22} />
            <span>Drop image or click</span>
            <span className="text-[10px] opacity-60">PNG · JPG · WEBP · ≤ {MAX_MB}MB</span>
          </div>
        )}
        {busy && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-black/40">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
        {resolved && !busy && (
          <button
            type="button"
            className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
            onClick={async (e) => {
              e.stopPropagation();
              if (value && !isHttpUrl(value)) {
                await supabase.storage.from("card-images").remove([value]).catch(() => {});
              }
              onChange(null);
            }}
            aria-label="Remove image"
          >
            <X size={12} />
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }}
      />
      {error && <div className="text-xs text-destructive">{error}</div>}
      <details className="text-[11px] opacity-70">
        <summary className="cursor-pointer">Use external URL instead</summary>
        <input
          className="input-field mt-1"
          placeholder="https://…"
          value={isHttpUrl(value) ? (value as string) : ""}
          onChange={(e) => onChange(e.target.value || null)}
        />
      </details>
    </div>
  );
}
