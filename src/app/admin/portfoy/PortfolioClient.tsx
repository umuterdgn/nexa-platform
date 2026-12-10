"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  X,
  ExternalLink,
  CheckCircle2,
  EyeOff,
  Save,
} from "lucide-react";

export interface PortfolioItem {
  id: string;
  slug: string;
  company: string;
  title: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  architectureStack: string[];
  relatedProductSlug?: string;
  metrics: { label: string; value: string; sub?: string }[];
  quote?: string;
  author?: string;
  websiteUrl?: string;
  isPublished: boolean;
  sortOrder: number;
}

export function PortfolioClient({ initialItems }: { initialItems: PortfolioItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState<PortfolioItem[]>(initialItems);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    company: "",
    slug: "",
    title: "",
    industry: "",
    summary: "",
    challenge: "",
    solution: "",
    architectureStack: "",
    relatedProductSlug: "",
    quote: "",
    author: "",
    websiteUrl: "",
    isPublished: true,
    sortOrder: 0,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      company: "",
      slug: "",
      title: "",
      industry: "",
      summary: "",
      challenge: "",
      solution: "",
      architectureStack: "",
      relatedProductSlug: "nexa-custom",
      quote: "",
      author: "",
      websiteUrl: "",
      isPublished: true,
      sortOrder: items.length + 1,
    });
    setIsModalOpen(true);
  };

  const openEdit = (item: PortfolioItem) => {
    setEditing(item);
    setForm({
      company: item.company,
      slug: item.slug,
      title: item.title,
      industry: item.industry,
      summary: item.summary,
      challenge: item.challenge,
      solution: item.solution,
      architectureStack: item.architectureStack.join(", "),
      relatedProductSlug: item.relatedProductSlug || "",
      quote: item.quote || "",
      author: item.author || "",
      websiteUrl: item.websiteUrl || "",
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        id: editing?.id,
        architectureStack: form.architectureStack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        metrics: editing?.metrics || [],
      };
      const res = await fetch("/api/admin/portfolio", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Kaydedilemedi.");
        return;
      }
      if (editing) {
        setItems((prev) => prev.map((it) => (it.id === editing.id ? data.item : it)));
      } else {
        setItems((prev) => [data.item, ...prev]);
      }
      setIsModalOpen(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Bağlantı hatası.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, company: string) => {
    if (!confirm(`"${company}" vaka çalışmasını silmek istediğinize emin misiniz?`)) return;
    try {
      const res = await fetch(`/api/admin/portfolio?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 lg:p-10 space-y-8 bg-slate-950 min-h-screen text-slate-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono font-bold text-emerald-400">
            <Briefcase className="w-3.5 h-3.5" />
            MONGODB PORTFÖY &bull; GERÇEK VAKA ÇALIŞMALARI
          </span>
          <h1 className="text-3xl font-black text-white tracking-tight mt-3">
            Müşteri Portföyü & Vaka Yönetimi
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ana sayfa referans bandı ve /basari-hikayeleri sayfası doğrudan bu koleksiyondan beslenir.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/basari-hikayeleri"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
          >
            <span>Canlı Vitrini Gör</span>
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 px-5 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-cyan-500 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Yeni Vaka Ekle</span>
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-16 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-emerald-400 mb-4">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Henüz kayıt yok</h3>
          <p className="mt-1 text-xs text-slate-400">
            Müşteri portföyü koleksiyonunda henüz vaka çalışması bulunmuyor.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>İlk Vaka Çalışmasını Ekle</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 flex flex-col justify-between gap-4 hover:border-emerald-500/30 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">{item.company}</h3>
                      {item.isPublished ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" /> Yayında
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400">
                          <EyeOff className="w-3 h-3" /> Taslak
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-cyan-400 mt-0.5">{item.industry}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 transition cursor-pointer"
                      title="Düzenle"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.company)}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h4 className="mt-3 text-sm font-semibold text-slate-200">{item.title}</h4>
                <p className="mt-2 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>

                {item.architectureStack.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.architectureStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-slate-950 border border-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Çözüm: {item.solution}</span>
                {item.relatedProductSlug && (
                  <span className="text-cyan-400">/urunler/{item.relatedProductSlug}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">
              {editing ? `Vaka Düzenle: ${editing.company}` : "Yeni Müşteri Vaka Çalışması"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Şirket / Marka Adı *</label>
                  <input
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Sektör *</label>
                  <input
                    required
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Vaka Başlığı *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Özet *</label>
                <textarea
                  required
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Teknik Problem</label>
                <textarea
                  rows={2}
                  value={form.challenge}
                  onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Uygulanan Çözüm *</label>
                  <input
                    required
                    value={form.solution}
                    onChange={(e) => setForm({ ...form, solution: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">İlgili Ürün Slugu</label>
                  <input
                    value={form.relatedProductSlug}
                    onChange={(e) => setForm({ ...form, relatedProductSlug: e.target.value })}
                    placeholder="nexa-erp, nexa-pos, nexa-custom..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Teknoloji Yığını (virgülle ayırın)
                </label>
                <input
                  value={form.architectureStack}
                  onChange={(e) => setForm({ ...form, architectureStack: e.target.value })}
                  placeholder="Next.js, MongoDB, Offline PWA, PayTR"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  id="isPublished"
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                <label htmlFor="isPublished" className="text-xs text-slate-300">
                  Vitrinde (/basari-hikayeleri) yayınla
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "Kaydediliyor..." : "Kaydet"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

