import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const loadImage = (source) =>
  new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });

export default function ImageCropDialog({ open, src, aspect, title, onCancel, onConfirm }) {
  const frameRef = useRef(null);
  const dragRef = useRef(null);
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);

  const wide = aspect >= 2;

  useEffect(() => {
    if (!open) return;
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setNatural({ w: 0, h: 0 });
    const measure = () => {
      const rect = frameRef.current?.getBoundingClientRect();
      if (rect?.width) setFrame({ w: rect.width, h: rect.height });
    };
    measure();
    const timer = setTimeout(measure, 140);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, [open, src]);

  const base = natural.w && frame.w ? Math.max(frame.w / natural.w, frame.h / natural.h) : 0;
  const scale = base * zoom;
  const dispW = natural.w * scale;
  const dispH = natural.h * scale;
  const maxX = Math.max(0, (dispW - frame.w) / 2);
  const maxY = Math.max(0, (dispH - frame.h) / 2);
  const ox = Math.min(maxX, Math.max(-maxX, offset.x));
  const oy = Math.min(maxY, Math.max(-maxY, offset.y));
  const left = (frame.w - dispW) / 2 + ox;
  const top = (frame.h - dispH) / 2 + oy;

  const startDrag = (event) => {
    dragRef.current = { x: event.clientX, y: event.clientY, ox, oy };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const moveDrag = (event) => {
    const start = dragRef.current;
    if (!start) return;
    setOffset({
      x: Math.min(maxX, Math.max(-maxX, start.ox + event.clientX - start.x)),
      y: Math.min(maxY, Math.max(-maxY, start.oy + event.clientY - start.y)),
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const confirm = async () => {
    if (!natural.w || !frame.w) return;
    setBusy(true);
    try {
      const sx = Math.max(0, -left / scale);
      const sy = Math.max(0, -top / scale);
      const sw = Math.min(natural.w - sx, frame.w / scale);
      const sh = Math.min(natural.h - sy, frame.h / scale);
      const outW = wide ? 1500 : 900;
      const outH = Math.round(outW / aspect);
      const image = await loadImage(src);
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      canvas.getContext("2d").drawImage(image, sx, sy, sw, sh, 0, 0, outW, outH);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      await onConfirm(blob);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-[12px] text-slate-400">
            Ajuste o enquadramento arrastando a imagem e usando o zoom.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div
            ref={frameRef}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            className={cn(
              "relative touch-none select-none overflow-hidden rounded-xl border border-border bg-slate-900",
              wide ? "aspect-[3/1] w-full" : "mx-auto aspect-square w-[260px]",
            )}
          >
            {src && (
              <img
                src={src}
                alt=""
                draggable={false}
                onLoad={(event) => setNatural({ w: event.target.naturalWidth, h: event.target.naturalHeight })}
                className={cn("pointer-events-none absolute max-w-none", !natural.w && "opacity-0")}
                style={{ width: dispW || undefined, height: dispH || undefined, left, top }}
              />
            )}
            <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/30" />
          </div>

          <div className="flex items-center gap-3">
            <span className="shrink-0 text-[11px] font-semibold text-slate-400">Zoom</span>
            <Slider value={[zoom]} min={1} max={3} step={0.01} onValueChange={([value]) => setZoom(value)} />
          </div>

          <p className="text-[11px] text-slate-400">
            Arraste para enquadrar. O recorte é salvo {wide ? "no formato largo (3:1)" : "no formato quadrado (1:1)"}.
          </p>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-9 items-center rounded-xl border border-border px-3 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={busy || !natural.w}
              className="inline-flex h-9 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600 disabled:opacity-60"
            >
              {busy ? "Salvando..." : "Salvar recorte"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}