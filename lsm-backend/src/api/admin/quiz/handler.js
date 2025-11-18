"use strict";

class AdminQuizHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.createQuestionHandler = this.createQuestionHandler.bind(this);
    this.getQuizQuestionsHandler = this.getQuizQuestionsHandler.bind(this);
  }

  /**
   * Handler untuk POST /admin/modules/{moduleId}/questions
   * Membuat Pertanyaan baru untuk Modul Kuis.
   */
  async createQuestionHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params; // Ambil ID Modul dari URL
      const { text, options } = request.payload;

      // 1. Validasi Modul: Pastikan modul ada DAN tipenya 'QUIZ'
      const module = await prisma.module.findFirst({
        where: {
          id: moduleId,
          type: "QUIZ", // Hanya modul kuis
        },
      });

      if (!module) {
        return h.response({ message: "Quiz module not found" }).code(404);
      }

      // 2. Validasi Logika: Pastikan ada minimal 1 jawaban benar
      const correctOptionsCount = options.filter((opt) => opt.isCorrect).length;
      if (correctOptionsCount === 0) {
        return h
          .response({
            message: "At least one option must be marked as correct",
          })
          .code(400);
      }

      // 3. Buat Pertanyaan dan Pilihan Jawabannya (Transactional)
      // Kita menggunakan 'nested create' dari Prisma
      const newQuestion = await prisma.question.create({
        data: {
          text: text,
          moduleId: moduleId, // Link ke modul kuis

          // Buat semua 'Options' yang terkait
          options: {
            create: options.map((opt) => ({
              text: opt.text,
              isCorrect: opt.isCorrect,
            })),
          },
        },
        include: {
          options: true, // Kembalikan pertanyaan + opsi yang baru dibuat
        },
      });

      return h.response(newQuestion).code(201);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  async getQuizQuestionsHandler(request, h) {
    try {
      const { prisma } = request;
      const { moduleId } = request.params;

      // 1. Verifikasi modul adalah QUIZ (opsional tapi bagus)
      const module = await prisma.module.findFirst({
        where: { id: moduleId, type: "QUIZ" },
      });
      if (!module) {
        return h.response({ message: "Quiz module not found" }).code(404);
      }

      // 2. Ambil semua pertanyaan DAN opsi-nya
      //    Termasuk 'isCorrect' (ini aman, rute ini hanya untuk Admin)
      const questions = await prisma.question.findMany({
        where: { moduleId: moduleId },
        include: {
          options: {
            orderBy: { id: "asc" }, // Jaga urutan
          },
        },
      });

      return h.response(questions).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = AdminQuizHandler;
