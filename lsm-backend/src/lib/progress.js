"use strict";

/**
 * Mengecek progres siswa dan menandai course selesai jika semua modul tuntas.
 * @param {string} userId - ID siswa
 * @param {string} courseId - ID course
 * @param {object} prisma - Instance Prisma Client
 */
async function checkAndCompleteCourse(userId, courseId, prisma) {
  try {
    // 1. Hitung total modul dalam course
    const totalModules = await prisma.module.count({
      where: { courseId: courseId },
    });

    if (totalModules === 0) return; // Tidak ada modul, tidak ada aksi

    // 2. Hitung total modul yang diselesaikan siswa
    const completedModules = await prisma.moduleProgress.count({
      where: {
        userId: userId,
        module: {
          courseId: courseId,
        },
        status: "COMPLETED",
      },
    });

    // 3. Bandingkan
    if (totalModules === completedModules) {
      // LULUS! Update status enrollment
      await prisma.enrollment.update({
        where: {
          userId_courseId: {
            userId: userId,
            courseId: courseId,
          },
        },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
      console.log(`User ${userId} has COMPLETED course ${courseId}`);
    }
  } catch (err) {
    console.error(`Error checking course completion: ${err.message}`);
  }
}

module.exports = { checkAndCompleteCourse };
