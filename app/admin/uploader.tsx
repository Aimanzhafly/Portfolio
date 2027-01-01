"use client";

import { useState, useRef, type FormEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type UploadReceipt = { key: string; name: string; type: string; size: number; ticket: string; uploadUrl: string };
type Result = { project: string; slug: string; category: string; count: number; manifest: string };
type Item = { id: number; file: File; progress: number; receipt?: UploadReceipt; error?: string };
const MAX_FILE = 2 * 1024 ** 3;
const MAX_BATCH = 5 * 1024 ** 3;
const categories = [
  ["photography", "Photography"], ["videography", "Videography"], ["homepage", "Homepage"], ["thumbnails", "Thumbnails"]
];
const uploadPresets = [
  { id: "retro-havoc", project: "Retro Havoc 2026", category: "videography", group: "Videography", destination: "Automotive Films" },
  { id: "motor-maniac-video", project: "Motor Maniac 2026", category: "videography", group: "Videography", destination: "Automotive Films" },
  { id: "nurr-model", project: "Nurrmotors Model", category: "videography", group: "Videography", destination: "Social Content" },
  { id: "nurr-merch", project: "Nurrmotors Merchandise Teaser IAM KL 2026", category: "videography", group: "Videography", destination: "Creative Campaigns" },
  { id: "uwb-video", project: "UWB Promo Video", category: "videography", group: "Videography", destination: "Creative Campaigns" },
  { id: "motor-maniac-photos", project: "Motor Maniac 2026", category: "photography", group: "Photography", destination: "Motor Maniac photo gallery" },
  { id: "uwb-photos", project: "UWB", category: "photography", group: "Photography", destination: "UWB photo gallery" },
  { id: "hero-video", project: "Homepage Videos", category: "homepage", group: "Website media", destination: "Homepage videos (01 and 02)" },
  { id: "hero-images", project: "Homepage Photos", category: "homepage", group: "Website media", destination: "Homepage photos (01, 02 and 03)" },
  { id: "about-portrait", project: "Aiman Zhafly Portrait", category: "photography", group: "Website media", destination: "About page portrait" },
] as const;
const formatSize = (bytes: number) => bytes >= 1024 ** 3 ? (bytes / 1024 ** 3).toFixed(2) + " GB" : Math.max(0.01, bytes / 1024 ** 2).toFixed(2) + " MB";
async function api<T>(body: object): Promise<T> {
  const res = await fetch("/api/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}
function put(file: File, receipt: UploadReceipt, progress: (n: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", receipt.uploadUrl);
    xhr.setRequestHeader("Content-Type", receipt.type);
    xhr.upload.onprogress = event => { if (event.lengthComputable) progress(Math.round(event.loaded / event.total * 100)); };
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("Upload failed. Try again."));
    xhr.onerror = () => reject(new Error("Couldn't reach storage. Check your connection or storage setup."));
    xhr.ontimeout = () => reject(new Error("Upload timed out. Try again."));
    xhr.timeout = 60 * 60 * 1000;
    xhr.send(file);
  });
}
export default function MediaUploader({ ready, signedIn }: { ready: boolean; signedIn: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [project, setProject] = useState("");
  const [preset, setPreset] = useState("");
  const [category, setCategory] = useState("photography");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [connection, setConnection] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [dragging, setDragging] = useState(false);
  const sequence = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const total = items.reduce((s, i) => s + i.file.size, 0);
  const completed = items.filter(i => i.receipt).length;
  const locked = completed > 0;
  const selectedPreset = uploadPresets.find(item => item.id === preset);
  function choosePreset(id: string) {
    const item = uploadPresets.find(value => value.id === id);
    setPreset(id); setProject(item?.project ?? ""); setCategory(item?.category ?? "photography");
    setResult(null); setMessage("");
  }
  const button = "rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-35 disabled:cursor-not-allowed";
  const field = "w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 text-white outline-none focus:border-white disabled:opacity-50";
  function addFiles(files: FileList | File[]) {
    if (busy || locked) return;
    const all = Array.from(files);
    if (all.some(f => !/\.(jpe?g|png|webp|avif|mp4|webm)$/i.test(f.name) || !f.size || f.size > MAX_FILE)) {
      setMessage("Choose JPG, PNG, WebP, AVIF, MP4 or WebM files, each under 2 GB."); return;
    }
    if (items.length + all.length > 50 || total + all.reduce((s,f) => s+f.size,0) > MAX_BATCH) { setMessage("Choose up to 50 files and 5 GB per upload."); return; }
    setItems(old => [...old, ...all.map(file => ({ id: sequence.current++, file, progress: 0 }))]);
    setMessage(""); setResult(null);
  }
  function drop(e: DragEvent<HTMLButtonElement>) { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }
  async function login(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { await api({ action: "login", password }); setPassword(""); router.refresh(); }
    catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try { await api({ action: "logout" }); setItems([]); setResult(null); router.refresh(); }
    catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }
  async function check() {
    setConnection("Checking…");
    try { await api({ action: "check" }); setConnection("Storage connected."); }
    catch (error) { setConnection((error as Error).message); }
  }
  async function upload(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage(""); setResult(null);
    const receipts: UploadReceipt[] = [];
    try {
      if (!/[^\W_]/.test(project.normalize("NFKD"))) throw new Error("Enter a project name.");
      if (["photography", "thumbnails"].includes(category) && items.some(i => /\.(mp4|webm)$/i.test(i.file.name))) throw new Error("Choose Photography or Thumbnails for photos, or Videography for video.");
      for (const item of items) {
        if (item.receipt) { receipts.push(item.receipt); continue; }
        const update = (data: Partial<Item>) => setItems(old => old.map(i => i.id === item.id ? { ...i, ...data } : i));
        update({ error: undefined, progress: 0 });
        try {
          const receipt = await api<UploadReceipt>({ action: "prepare", category, project, file: { name: item.file.name, size: item.file.size } });
          await put(item.file, receipt, progress => update({ progress }));
          const safeReceipt = { ...receipt, uploadUrl: "" };
          receipts.push(safeReceipt); update({ receipt: safeReceipt, progress: 100 });
        } catch (error) { update({ error: (error as Error).message }); throw error; }
      }
      const saved = await api<Result>({ action: "finish", category, project, receipts });
      setResult(saved); setItems([]);
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <main className="min-h-screen bg-[#0b0b0b] text-neutral-100">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-neutral-800 px-6 py-6">
        <div><p className="text-sm font-bold tracking-[.25em]">AZ</p><p className="mt-1 text-xs text-neutral-400">Aiman Zhafly / Media Studio</p></div>
        {signedIn ? <button type="button" disabled={busy} onClick={logout} className="rounded-lg border border-neutral-700 px-4 py-2 text-sm">Sign out</button> : <Link href="/" className="text-sm text-neutral-400 hover:text-white">Back to portfolio</Link>}
      </header>
      <section className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
        {!ready ? <div className="mx-auto max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-7">
          <h1 className="text-3xl font-semibold tracking-tight">Media Studio</h1>
          <p className="mt-4 text-neutral-400">Upload access is being configured. Your public portfolio is unchanged.</p>
        </div> : !signedIn ? <form onSubmit={login} className="mx-auto max-w-md space-y-5 rounded-2xl border border-neutral-800 bg-neutral-900 p-7">
          <div><h1 className="text-3xl font-semibold tracking-tight">Welcome back.</h1><p className="mt-2 text-neutral-400">Sign in to upload your portfolio media.</p></div>
          <label className="block text-sm">Password<input className={field + " mt-2"} type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          <button className={button + " w-full"} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
        </form> : <>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-4xl font-semibold tracking-tight">Upload media</h1><p className="mt-2 text-neutral-400">Choose a project and add your finished photos or videos.</p></div><button type="button" onClick={check} disabled={busy || connection === "Checking…"} className="rounded-lg border border-neutral-700 px-3 py-2 text-xs text-neutral-300">Check storage</button></div>
          {connection && <p role="status" className="mb-4 text-sm text-neutral-300">{connection}</p>}
          {result && <section role="status" className="mb-6 rounded-2xl border border-emerald-800 bg-emerald-950/30 p-5"><h2 className="text-lg font-semibold text-emerald-200">Upload complete</h2><p className="mt-2">{result.count} file{result.count !== 1 ? "s" : ""} saved for <strong>{result.project}</strong>.</p><p className="mt-3 text-sm text-neutral-300">Tell ChatGPT: “Add {result.project} to my {result.category} portfolio.” No copying individual file links.</p><p className="mt-1 text-xs text-neutral-400">Files are stored, not yet added to your website.</p></section>}
          <form onSubmit={upload} className="space-y-6 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-8">
            <label className="block text-sm">Upload to
              <select className={field + " mt-2"} value={preset} onChange={e => choosePreset(e.target.value)} disabled={busy || locked || items.length > 0}>
                <option value="">New project</option>
                {["Videography", "Photography", "Website media"].map(group => <optgroup label={group} key={group}>
                  {uploadPresets.filter(item => item.group === group).map(item => <option value={item.id} key={item.id}>{item.project} — {item.destination}</option>)}
                </optgroup>)}
              </select>
            </label>
            {selectedPreset ? <div className="rounded-xl border border-neutral-700 bg-neutral-950 p-4">
              <p className="text-sm font-medium">{selectedPreset.project}</p>
              <p className="mt-1 text-xs text-neutral-400">{selectedPreset.group} / {selectedPreset.destination}</p>
            </div> : <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm">Project name<input className={field + " mt-2"} placeholder="e.g. NURR Motors IAM 2026" maxLength={100} value={project} onChange={e => setProject(e.target.value)} required disabled={busy || locked}/></label>
              <label className="block text-sm">Category<select className={field + " mt-2"} value={category} onChange={e => setCategory(e.target.value)} disabled={busy || locked}>{categories.map(([id,label]) => <option value={id} key={id}>{label}</option>)}</select></label>
            </div>}
            <input ref={fileInput} type="file" accept=".jpg,.jpeg,.png,.webp,.avif,.mp4,.webm" multiple className="hidden" onChange={e => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
            <button type="button" disabled={busy || locked} onClick={() => fileInput.current?.click()} onDragOver={e => { e.preventDefault(); if (!busy && !locked) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop} className={`flex w-full flex-col items-center rounded-2xl border-2 border-dashed p-10 text-center transition disabled:opacity-40 ${dragging ? "border-white bg-neutral-800" : "border-neutral-700 hover:border-neutral-400"}`}>
              <span aria-hidden="true" className="mb-3 text-3xl">↑</span><strong className="text-lg">Choose files or drag them here</strong><span className="mt-2 text-sm text-neutral-400">Photos & videos · Up to 2 GB per file</span>
            </button>
            {items.length > 0 && <div><div className="mb-3 flex justify-between text-sm text-neutral-400"><span>{items.length} files · {formatSize(total)}</span><span>{completed} uploaded</span></div><ul className="divide-y divide-neutral-800">{items.map(item => <li key={item.id} className="py-3"><div className="flex items-center gap-3"><div className="min-w-0 flex-1"><p className="truncate text-sm">{item.file.name}</p><p className="text-xs text-neutral-400">{formatSize(item.file.size)} {item.receipt ? "· Uploaded" : item.progress ? `· ${item.progress}%` : ""}</p></div><button type="button" className="text-sm text-neutral-400" disabled={busy || !!item.receipt} onClick={() => setItems(old=>old.filter(i=>i.id!==item.id))}>Remove</button></div>{(item.progress>0 || busy) && <progress aria-label={item.file.name + " upload progress"} value={item.progress} max={100} className="mt-2 h-1.5 w-full accent-white" />}{item.error && <p className="mt-1 text-xs text-red-300">{item.error}</p>}</li>)}</ul></div>}
            {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
            <p className="text-xs leading-relaxed text-neutral-400">Only upload finished portfolio material you are allowed to share. Stored files can be accessed via their direct links, but will not appear on the website until published.</p>
            <button className={button + " w-full"} disabled={busy || !items.length || !project.trim()}>{busy ? "Uploading… keep this tab open" : locked ? "Continue upload / save project" : "Upload files"}</button>
          </form>
        </>}
      </section>
    </main>
  );
}
