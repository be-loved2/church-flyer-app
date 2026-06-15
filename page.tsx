"use client";

import { useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import type { FlyerCanvasRef } from "@/components/FlyerCanvas";

const FlyerCanvas = dynamic(() => import("@/components/FlyerCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full bg-gray-800 rounded-lg animate-pulse flex items-center justify-center" style={{ aspectRatio: "1080/1350" }}>
      <p className="text-gray-400 text-sm">Loading canvas…</p>
    </div>
  ),
});

const TITLE_OPTIONS = ["MIN.", "PST.", "EVANG.", "BRO.", "SIS."];

export default function Home() {
  const canvasRef = useRef<FlyerCanvasRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState("");
  const [title, setTitle] = useState("");
  const [fullName, setFullName] = useState("");
  const [zoom, setZoom] = useState(1);
  const [isGenerated, setIsGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<{ photo?: string; name?: string }>({});

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrors((e) => ({ ...e, photo: "Please upload a valid image file." }));
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setErrors((e) => ({ ...e, photo: "Image must be under 20MB." }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhotoDataUrl(ev.target?.result as string);
      setZoom(1);
      setIsGenerated(false);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const validate = useCallback(() => {
    const newErrors: typeof errors = {};
    if (!photoDataUrl) newErrors.photo = "Please upload a photo.";
    if (!fullName.trim()) newErrors.name = "Please enter a full name.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [photoDataUrl, fullName]);

  const handleGenerate = useCallback(() => {
    if (!validate()) return;
    setIsGenerating(true);
    setTimeout(() => {
      canvasRef.current?.generateFlyer();
      setIsGenerated(true);
      setIsGenerating(false);
    }, 300);
  }, [validate]);

  const handleDownloadPNG = useCallback(() => {
    if (!validate()) return;
    canvasRef.current?.generateFlyer();
    setTimeout(() => {
      canvasRef.current?.downloadPNG();
      setIsGenerated(true);
    }, 100);
  }, [validate]);

  const handleDownloadJPG = useCallback(() => {
    if (!validate()) return;
    canvasRef.current?.generateFlyer();
    setTimeout(() => {
      canvasRef.current?.downloadJPG();
      setIsGenerated(true);
    }, 100);
  }, [validate]);

  return (
    <main className="min-h-screen" style={{ background: "linear-gradient(135deg, #1a0008 0%, #2d0010 30%, #1a0a00 70%, #0d0015 100%)" }}>
      {/* Header */}
      <header className="border-b border-red-900/40" style={{ background: "rgba(10,0,5,0.85)", backdropFilter: "blur(12px)" }}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: "#c9a84c" }}>
              Adoration New Life Church
            </span>
            <h1 className="text-lg md:text-xl font-black text-white leading-tight">
              Worship &amp; Word Conference 2026
            </h1>
            <span className="text-xs text-red-300/70 tracking-wider">Flyer Generator · Theme: New Wine</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8 items-start">

          {/* LEFT: Controls */}
          <div className="space-y-5">
            {/* Photo Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#c9a84c" }}>
                Your Photo *
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`relative rounded-xl p-5 text-center cursor-pointer transition-all border-2 border-dashed ${
                  dragActive ? "border-yellow-400 bg-yellow-900/10" :
                  photoDataUrl ? "border-green-600/50 bg-green-900/10" :
                  "border-red-900/50 hover:border-red-700/70"
                }`}
                style={{ background: dragActive || photoDataUrl ? undefined : "rgba(255,255,255,0.03)" }}
              >
                {photoDataUrl ? (
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 shrink-0" style={{ borderColor: "#c9a84c" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photoDataUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="text-left">
                      <p className="text-green-400 text-sm font-semibold">✓ Photo ready</p>
                      <p className="text-gray-500 text-xs truncate max-w-[180px]">{photoFileName}</p>
                      <p className="text-xs mt-1" style={{ color: "#c9a84c" }}>Click to replace</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-2">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-red-800/60 flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-red-900/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <p className="text-white text-sm font-semibold">Upload your photo</p>
                    <p className="text-gray-500 text-xs mt-1">Drag & drop or click to browse</p>
                    <p className="text-gray-600 text-xs">JPG, PNG, WEBP · max 20MB</p>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
              </div>
              {errors.photo && (
                <p className="text-red-400 text-xs flex items-center gap-1">
                  <span>⚠</span> {errors.photo}
                </p>
              )}
            </div>

            {/* Photo Controls */}
            {photoDataUrl && (
              <div className="rounded-xl p-4 border border-red-900/30 space-y-3" style={{ background: "rgba(255,255,255,0.04)" }}>
                <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#c9a84c" }}>Photo Controls</p>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-300">Zoom</span>
                    <span className="text-xs font-mono" style={{ color: "#c9a84c" }}>{zoom.toFixed(2)}×</span>
                  </div>
                  <input type="range" min="0.5" max="3" step="0.05" value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full" style={{ accentColor: "#c9a84c" }} />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>0.5×</span><span>3×</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  💡 Drag the photo in the preview to reposition it inside the circle
                </p>
              </div>
            )}

            {/* Title */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#c9a84c" }}>
                Title <span className="text-gray-600 normal-case font-normal">(optional)</span>
              </label>
              <div className="relative">
                <select value={title}
                  onChange={(e) => { setTitle(e.target.value); setIsGenerated(false); }}
                  className="w-full rounded-xl py-3 px-4 text-white text-sm appearance-none focus:outline-none transition-colors border border-red-900/40 focus:border-yellow-600/60"
                  style={{ background: "rgba(255,255,255,0.05)" }}
                >
                  <option value="" style={{ background: "#1a0010" }}>— No title —</option>
                  {TITLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} style={{ background: "#1a0010" }}>{opt}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">
                  <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#c9a84c" }}>
                Full Name *
              </label>
              <input type="text" value={fullName} placeholder="e.g. Eniola Ayanfe"
                onChange={(e) => { setFullName(e.target.value); setIsGenerated(false); }}
                className="w-full rounded-xl py-3 px-4 text-white text-sm placeholder-gray-600 focus:outline-none transition-colors border border-red-900/40 focus:border-yellow-600/60 uppercase"
                style={{ background: "rgba(255,255,255,0.05)" }}
              />
              <p className="text-xs text-gray-600">Displayed in uppercase · font auto-resizes if long</p>
              {errors.name && (
                <p className="text-red-400 text-xs flex items-center gap-1">
                  <span>⚠</span> {errors.name}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="space-y-3 pt-1">
              <button onClick={handleGenerate} disabled={isGenerating}
                className="w-full py-4 px-6 rounded-xl font-black text-sm uppercase tracking-[0.2em] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #8b0000, #c0392b)", color: "#fff", boxShadow: "0 4px 20px rgba(139,0,0,0.5)" }}
              >
                {isGenerating ? (
                  <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Generating…</>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Generate Flyer
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={handleDownloadPNG}
                  className="py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border"
                  style={{ background: "rgba(201,168,76,0.1)", borderColor: "rgba(201,168,76,0.4)", color: "#c9a84c" }}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  PNG
                </button>
                <button onClick={handleDownloadJPG}
                  className="py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border"
                  style={{ background: "rgba(201,168,76,0.1)", borderColor: "rgba(201,168,76,0.4)", color: "#c9a84c" }}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  JPG
                </button>
              </div>

              {isGenerated && (
                <p className="text-center text-green-400 text-xs font-semibold">
                  ✓ Flyer generated — click PNG or JPG to download (1080×1350)
                </p>
              )}
            </div>

            {/* Info box */}
            <div className="rounded-xl p-4 border border-red-900/20 text-xs space-y-1.5"
              style={{ background: "rgba(255,255,255,0.02)", color: "#888" }}>
              <p className="font-bold uppercase tracking-wider" style={{ color: "#c9a84c66" }}>Quick Tips</p>
              <p>→ Use a clear, high-res portrait photo</p>
              <p>→ Drag photo inside the circle to center your face</p>
              <p>→ Use zoom slider to scale the photo</p>
              <p>→ Generate first, then download in either format</p>
            </div>
          </div>

          {/* RIGHT: Preview */}
          <div className="sticky top-6">
            <div className="rounded-2xl overflow-hidden border border-red-900/30 shadow-2xl"
              style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)" }}>
              <div className="flex items-center justify-between px-4 py-3 border-b border-red-900/20">
                <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "#c9a84c" }}>
                  Live Preview
                </span>
                <span className="text-xs font-mono text-gray-600">1080 × 1350 px</span>
              </div>
              <div className="p-3 relative" style={{ cursor: photoDataUrl ? "grab" : "default" }}>
                <FlyerCanvas
                  ref={canvasRef}
                  photoDataUrl={photoDataUrl}
                  title={title}
                  fullName={fullName}
                  zoom={zoom}
                  onReady={() => setCanvasReady(true)}
                />
                {!canvasReady && (
                  <div className="absolute inset-3 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(10,0,5,0.9)" }}>
                    <div className="text-center">
                      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-2"
                        style={{ borderColor: "#c9a84c", borderTopColor: "transparent" }} />
                      <p className="text-xs text-gray-500">Loading template…</p>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-center text-xs text-gray-700 pb-3">
                {photoDataUrl ? "Drag photo to reposition · Zoom slider to scale" : "Upload a photo to preview your flyer"}
              </p>
            </div>
          </div>

        </div>
      </div>

      <footer className="border-t border-red-900/20 py-5 mt-8 text-center text-xs text-gray-700">
        Worship &amp; Word Conference 2026 · Adoration New Life Church · Saapade, Aiyepe Ijebu
      </footer>
    </main>
  );
}
