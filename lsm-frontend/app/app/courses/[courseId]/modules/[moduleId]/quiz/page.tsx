// Ini HARUS menjadi Client Component
"use client";

import { useState, useEffect, FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

// --- Definisikan Tipe Data (TypeScript) ---
interface Option {
  id: string;
  text: string;
}

interface Question {
  id: string;
  text: string;
  options: Option[];
}

interface QuizResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
}

// Tipe untuk menyimpan jawaban siswa
type StudentAnswers = Record<string, string>; // { questionId: selectedOptionId }

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [studentAnswers, setStudentAnswers] = useState<StudentAnswers>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const params = useParams();

  // Ambil ID dari URL
  const courseId = params.courseId as string;
  const moduleId = params.moduleId as string;

  // --- 1. Ambil Pertanyaan Kuis (Fetch) ---
  useEffect(() => {
    const fetchQuestions = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/quiz/modules/${moduleId}`,
          {
            credentials: "include", // Penting untuk kirim cookie
          }
        );

        if (!res.ok) throw new Error("Gagal mengambil soal kuis");

        const data = await res.json();
        setQuestions(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, [moduleId]);

  // --- 2. Fungsi untuk Handle Perubahan Jawaban ---
  const handleAnswerChange = (questionId: string, selectedOptionId: string) => {
    setStudentAnswers((prev) => ({
      ...prev,
      [questionId]: selectedOptionId,
    }));
  };

  // --- 3. Fungsi untuk Submit Kuis ---
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const payload = {
      answers: Object.keys(studentAnswers).map((qId) => ({
        questionId: qId,
        selectedOptionId: studentAnswers[qId],
      })),
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/quiz/modules/${moduleId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error("Gagal mengirim jawaban");

      const data: QuizResult = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- 4. Tampilkan UI berdasarkan state ---

  // Loading awal
  if (isLoading && questions.length === 0 && !result && !error) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-sm text-slate-500 shadow-sm">
          Memuat soal kuis...
        </div>
      </div>
    );
  }

  // Error state
  if (error && !result) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Error: {error}
        </div>
        <Link
          href={`/app/courses/${courseId}/modules/${moduleId}`}
          className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          ← Kembali ke modul
        </Link>
      </div>
    );
  }

  // Tampilkan Hasil (Score)
  if (result) {
    const percentage =
      result.totalQuestions > 0
        ? (result.correctCount / result.totalQuestions) * 100
        : 0;

    return (
      <div className="space-y-5">
        <header className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Hasil Kuis
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
              Kuis modul selesai
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Lihat skor dan jumlah jawaban benar Anda.
            </p>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-6 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Skor Anda
              </p>
              <p className="text-4xl font-semibold text-slate-900">
                {result.score.toFixed(1)}
              </p>
              <p className="text-xs text-slate-500">
                {result.correctCount} dari {result.totalQuestions} soal benar (
                {percentage.toFixed(0)}%)
              </p>
            </div>

            <div className="space-y-3 text-xs text-slate-500">
              <p>
                Bagus! Anda bisa mengulangi materi modul jika masih merasa perlu
                memperdalam pemahaman.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/app/courses/${courseId}/modules/${moduleId}`}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  ← Kembali ke Modul
                </Link>
                <Link
                  href={`/app/courses/${courseId}`}
                  className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
                >
                  Lihat semua modul di kelas
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Tampilkan Pertanyaan Kuis
  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Kuis
          </p>
          <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            Kuis Modul
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Jawab pertanyaan di bawah ini untuk menguji pemahaman Anda.
          </p>
        </div>
        {questions.length > 0 && (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600">
            {questions.length} pertanyaan
          </span>
        )}
      </header>

      {/* Form Kuis */}
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {questions.map((q, index) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-4"
            >
              <p className="text-sm font-medium text-slate-900">
                {index + 1}. {q.text}
              </p>

              <div className="mt-3 space-y-2">
                {q.options.map((opt, optIndex) => (
                  <label
                    key={opt.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={opt.id}
                      className="mt-[3px] h-3.5 w-3.5 cursor-pointer"
                      onChange={() => handleAnswerChange(q.id, opt.id)}
                      checked={studentAnswers[q.id] === opt.id}
                      required={optIndex === 0} // pastikan per group wajib isi
                    />
                    <span>{opt.text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              href={`/app/courses/${courseId}/modules/${moduleId}`}
              className="text-xs text-slate-500 underline-offset-2 hover:underline"
            >
              ← Kembali ke modul
            </Link>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? "Mengirim jawaban..." : "Kirim Jawaban Kuis"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
