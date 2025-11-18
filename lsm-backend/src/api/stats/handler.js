"use strict";

class StatsHandler {
  constructor(server) {
    this._prisma = server.prisma;
    this.getMyStatsHandler = this.getMyStatsHandler.bind(this);
  }

  /**
   * Handler untuk GET /stats/me
   * Mengambil data agregat untuk dashboard siswa.
   */
  async getMyStatsHandler(request, h) {
    try {
      const { prisma } = request;
      const userId = request.auth.credentials.id; // Ambil ID siswa dari token

      // 1. Hitung total modul selesai
      const totalCompleted = prisma.moduleProgress.count({
        where: { userId: userId, status: "COMPLETED" },
      });

      // 2. Hitung total waktu belajar (dari SEMUA event)
      const totalDuration = prisma.learningActivity.aggregate({
        where: { userId: userId },
        _sum: { durationInSeconds: true },
      });

      // 3. Hitung rata-rata skor kuis
      const avgScore = prisma.quizAttempt.aggregate({
        where: { userId: userId },
        _avg: { score: true },
      });

      // 4. Hitung total submission yang di-approve
      const approvedProjects = prisma.projectSubmission.count({
        where: { userId: userId, status: "APPROVED" },
      });

      // Jalankan semua query secara paralel untuk efisiensi
      const [completed, duration, score, projects] = await Promise.all([
        totalCompleted,
        totalDuration,
        avgScore,
        approvedProjects,
      ]);

      // Olah hasil durasi (detik -> jam)
      const totalSeconds = duration._sum.durationInSeconds || 0;
      const totalHours = (totalSeconds / 3600).toFixed(1); // Ubah ke jam, 1 angka desimal

      // Olah hasil skor (tampilkan N/A jika null)
      const averageQuizScore = score._avg.score
        ? score._avg.score.toFixed(1)
        : "N/A";

      // Kembalikan data agregat
      return h
        .response({
          totalModulesCompleted: completed,
          totalLearningHours: parseFloat(totalHours), // Kirim sebagai angka
          averageQuizScore: averageQuizScore,
          totalProjectsApproved: projects,
        })
        .code(200);
    } catch (err) {
      console.error(err);
      return h.response({ message: "Internal Server Error" }).code(500);
    }
  }
}

module.exports = StatsHandler;
