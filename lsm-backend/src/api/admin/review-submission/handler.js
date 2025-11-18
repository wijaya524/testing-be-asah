"use strict";

const { checkAndCompleteCourse } = require("../../../lib/progress");

class AdminReviewHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.getPendingSubmissionsHandler =
      this.getPendingSubmissionsHandler.bind(this);
    this.submitReviewHandler = this.submitReviewHandler.bind(this);
    this.getSubmissionDetailsHandler =
      this.getSubmissionDetailsHandler.bind(this);
  }

  /**
   * Handler untuk GET /admin/review/pending
   * Mengambil semua submission yang butuh direview.
   */
  async getPendingSubmissionsHandler(request, h) {
    try {
      const { prisma } = request;

      const submissions = await prisma.projectSubmission.findMany({
        where: {
          status: "SUBMITTED", // Hanya ambil yang masih 'SUBMITTED'
        },
        include: {
          // Sertakan data user (siapa yang submit)
          user: {
            select: { name: true, email: true },
          },
          // Sertakan data modul (tugas apa ini)
          module: {
            select: { title: true },
          },
        },
        orderBy: {
          submittedAt: "asc", // Review yang paling lama dulu
        },
      });

      return h.response(submissions).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  /**
   * Handler untuk POST /admin/review/{submissionId}
   * Menerima dan memproses hasil review dari Admin.
   */
  async submitReviewHandler(request, h) {
    try {
      const { prisma } = request;
      const { submissionId } = request.params;
      const { status, rating, reviewerNote } = request.payload;

      // Update record ProjectSubmission
      const updatedSubmission = await prisma.projectSubmission.update({
        where: {
          id: submissionId,
        },
        data: {
          status: status,
          rating: rating,
          reviewerNote: reviewerNote,
          // Kita bisa tambahkan 'reviewerId' jika kita simpan di token Admin
        },
      });

      if (status === "APPROVED") {
        const { userId, moduleId } = updatedSubmission;

        // Set modul ini selesai
        const progress = await prisma.moduleProgress.upsert({
          where: { userId_moduleId: { userId, moduleId } },
          create: {
            userId,
            moduleId,
            status: "COMPLETED",
            completedAt: new Date(),
          },
          update: { status: "COMPLETED", completedAt: new Date() },
          include: { module: { select: { courseId: true } } },
        });

        // Cek apakah seluruh course selesai
        await checkAndCompleteCourse(userId, progress.module.courseId, prisma);
      }

      return h.response(updatedSubmission).code(200);
    } catch (err) {
      console.error(err);
      // Cek jika submissionId-nya tidak ada
      if (err.code === "P2025") {
        return h.response({ message: "Submission not found" }).code(404);
      }
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }

  async getSubmissionDetailsHandler(request, h) {
    try {
      const { prisma } = request;
      const { submissionId } = request.params;

      const submission = await prisma.projectSubmission.findUnique({
        where: { id: submissionId },
        include: {
          user: { select: { name: true, email: true } },
          module: { select: { title: true } },
        },
      });

      if (!submission) {
        return h.response({ message: "Submission not found" }).code(404);
      }

      return h.response(submission).code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = AdminReviewHandler;
