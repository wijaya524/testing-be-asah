"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

interface OptionState {
  text: string;
  isCorrect: boolean;
}

export default function CreateQuestionForm({ moduleId }: { moduleId: string }) {
  const [text, setText] = useState("");
  const [options, setOptions] = useState<OptionState[]>([
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  const addOption = () => {
    setOptions((prev) => [...prev, { text: "", isCorrect: false }]);
  };

  const handleOptionTextChange = (index: number, value: string) => {
    setOptions((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], text: value };
      return next;
    });
  };

  const handleCorrectOptionChange = (index: number) => {
    setOptions((prev) =>
      prev.map((opt, i) => ({
        ...opt,
        isCorrect: i === index,
      }))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/modules/${moduleId}/questions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ text, options }),
        }
      );

      if (!res.ok) throw new Error("Gagal menyimpan soal");

      // Reset form
      setText("");
      setOptions([
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
      ]);

      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const canAddOption = options.length < 8; // misal batas wajar

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {/* Teks pertanyaan */}
      <div className="space-y-1.5">
        <label
          htmlFor="question-text"
          className="block text-xs font-medium text-slate-700"
        >
          Teks pertanyaan
        </label>
        <input
          id="question-text"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          placeholder="Contoh: Apa hasil dari 2 + 2?"
          className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      {/* Pilihan jawaban */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-slate-700">
          Pilihan jawaban
        </label>

        <p className="text-[11px] text-slate-400">
          Pilih satu jawaban yang benar menggunakan radio button di sebelah
          kiri.
        </p>

        <div className="mt-1 space-y-2">
          {options.map((opt, index) => (
            <div
              key={index}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5"
            >
              <input
                type="radio"
                name="correctOption"
                checked={opt.isCorrect}
                onChange={() => handleCorrectOptionChange(index)}
                className="h-3 w-3 text-slate-900 focus:ring-slate-900/40"
              />
              <input
                type="text"
                placeholder={`Pilihan ${index + 1}`}
                value={opt.text}
                onChange={(e) => handleOptionTextChange(index, e.target.value)}
                required
                className="flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 outline-none transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900/20"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={addOption}
            disabled={!canAddOption}
            className="inline-flex items-center text-[11px] font-medium text-slate-700 underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:text-slate-300"
          >
            + Tambah pilihan
          </button>
          <span className="text-[10px] text-slate-400">
            {options.length} pilihan aktif
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? "Menyimpan..." : "Simpan Soal"}
        </button>
      </div>
    </form>
  );
}
