"use strict";

const { checkAndCompleteCourse } = require("../../lib/progress");

class QuizHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.getQuizQuestionsHandler = this.getQuizQuestionsHandler.bind(this);
  }

  /**
   * Handler untuk GET /quiz/modules/{moduleId}
   * Mengambil daftar pertanyaan untuk siswa.
   */
  async getQuizQuestionsHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params;
      // Kita juga butuh ID siswa, tapi untuk GET ini belum perlu
      // const userId = request.auth.credentials.id;

      // 1. Verifikasi bahwa modul ini adalah 'QUIZ'
      const module = await prisma.module.findFirst({
        where: {
          id: moduleId,
          type: "QUIZ",
        },
      });

      if (!module) {
        return h.response({ message: "Quiz module not found" }).code(404);
      }

      // 2. Ambil semua pertanyaan DAN pilihan jawabannya
      const questions = await prisma.question.findMany({
        where: {
          moduleId: moduleId,
        },
        // ⚠️ KEAMANAN PENTING:
        // Kita HANYA memilih field yang aman untuk dikirim ke frontend.
        // 'isCorrect' TIDAK PERNAH dikirim ke klien.
        select: {
          id: true, // ID Pertanyaan
          text: true, // Isi Pertanyaan
          options: {
            select: {
              id: true, // ID Pilihan Jawaban
              text: true, // Isi Pilihan Jawaban
            },
          },
        },
      });

      // (Opsional: Acak urutan pertanyaan/pilihan jawaban di sini)

      return h.response(questions).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  /**
   * Handler untuk POST /quiz/modules/{moduleId}/submit
   * Menerima jawaban kuis, menghitung skor, & menyimpan hasil.
   */
  async submitQuizHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params;
      const userId = request.auth.credentials.id; // Ambil ID siswa dari token
      const { answers: studentAnswers } = request.payload; // Ambil jawaban siswa

      // 1. Ambil Jawaban Benar dari DATABASE (Server-Side Validation)
      // Ini adalah "kunci jawaban" yang aman
      const correctOptions = await prisma.option.findMany({
        where: {
          question: {
            moduleId: moduleId,
          },
          isCorrect: true,
        },
        select: {
          id: true,
          questionId: true,
        },
      });

      // 2. Ubah kunci jawaban menjadi Map untuk pencarian cepat (O(1))
      // Map[questionId] => correctOptionId
      const answerKeyMap = new Map(
        correctOptions.map((opt) => [opt.questionId, opt.id])
      );

      let correctCount = 0;
      const totalQuestions = answerKeyMap.size;

      // 3. Siapkan data untuk 'QuizAnswer' (data mentah AI)
      const answerResults = [];

      // 4. Periksa setiap jawaban siswa
      for (const studentAnswer of studentAnswers) {
        const { questionId, selectedOptionId } = studentAnswer;
        const correctOptionId = answerKeyMap.get(questionId);

        const isCorrect = correctOptionId === selectedOptionId;

        if (isCorrect) {
          correctCount++;
        }

        answerResults.push({
          questionId: questionId,
          selectedOptionId: selectedOptionId,
          isCorrect: isCorrect,
          // attemptId akan diisi oleh Prisma
        });
      }

      // 5. Hitung Skor
      const score = (correctCount / totalQuestions) * 100;

      // 6. Simpan SEMUA hasil dalam satu Transaksi Database
      // Ini memastikan semua data tersimpan atau tidak sama sekali (atomik)
      const [newAttempt, progress] = await prisma.$transaction([
        // A. Buat record 'QuizAttempt'
        prisma.quizAttempt.create({
          data: {
            score: score,
            userId: userId,
            moduleId: moduleId,
            completedAt: new Date(),
            // Buat semua 'QuizAnswer' yang terkait
            answers: {
              createMany: {
                data: answerResults.map((ans) => ({
                  questionId: ans.questionId,
                  selectedOptionId: ans.selectedOptionId,
                  isCorrect: ans.isCorrect,
                })),
              },
            },
          },
        }),

        // B. Update 'ModuleProgress' menjadi COMPLETED
        prisma.moduleProgress.upsert({
          where: {
            userId_moduleId: {
              userId: userId,
              moduleId: moduleId,
            },
          },
          update: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
          create: {
            userId: userId,
            moduleId: moduleId,
            status: "COMPLETED",
            completedAt: new Date(),
          },
          include: { module: { select: { courseId: true } } },
        }),

        // C. Catat di LearningActivity
        prisma.learningActivity.create({
          data: {
            userId: userId,
            moduleId: moduleId,
            type: "QUIZ_SUBMITTED",
          },
        }),
      ]);

      await checkAndCompleteCourse(userId, progress.module.courseId, prisma);

      // 7. Kembalikan skor ke siswa
      return h
        .response({
          message: "Quiz submitted successfully",
          score: newAttempt.score,
          correctCount: correctCount,
          totalQuestions: totalQuestions,
        })
        .code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = QuizHandler;
