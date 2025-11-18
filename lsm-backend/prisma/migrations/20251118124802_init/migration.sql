-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'INSTRUCTOR', 'DEVELOPER', 'STUDENT', 'GUEST');

-- CreateEnum
CREATE TYPE "JourneyType" AS ENUM ('REGULAR', 'SCREENING', 'DISCOUNT');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "TutorialType" AS ENUM ('ARTICLE', 'QUIZ', 'SUBMISSION', 'VIDEO', 'ASSIGNMENT');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'PASSED', 'FAILED', 'REVISION_REQUESTED');

-- CreateEnum
CREATE TYPE "ExamStatus" AS ENUM ('PENDING', 'ONGOING', 'FINISHED', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "display_name" TEXT,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "user_role" "UserRole",
    "user_verification_status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "remember_token" TEXT,
    "image_path" TEXT,
    "city" TEXT,
    "city_id" INTEGER,
    "custom_city" TEXT,
    "unsubscribe_link" TEXT,
    "tz" TEXT,
    "verified_at" TIMESTAMP(3),
    "ama" TEXT,
    "phone_verification_status" TEXT,
    "phone_verified_with" TEXT,
    "verified_certificate_name" TEXT,
    "verified_identity_document" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "City" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "City_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Platform" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Platform_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstallmentPlan" (
    "id" SERIAL NOT NULL,
    "name" TEXT,
    "details" TEXT,

    CONSTRAINT "InstallmentPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeveloperJourney" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT,
    "point" INTEGER,
    "required_point" INTEGER,
    "xp" INTEGER,
    "required_xp" INTEGER,
    "difficulty" "Difficulty",
    "image_path" TEXT,
    "status" TEXT,
    "listed" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "logo_path" TEXT,
    "banner_path" TEXT,
    "platform_id" INTEGER,
    "instructor_id" INTEGER,
    "reviewer_id" INTEGER,
    "deadline" TIMESTAMP(3),
    "trial_deadline" TIMESTAMP(3),
    "reviewer_incentive" INTEGER,
    "type" "JourneyType",
    "discount" INTEGER,
    "discount_ends_at" TIMESTAMP(3),
    "media_cover" TEXT,
    "installment_plan_id" INTEGER,
    "graduation" TEXT,
    "position" INTEGER,
    "hours_to_study" INTEGER,
    "video_subtitle" TEXT,
    "partner_logo" TEXT,
    "teaching_methods" TEXT[],

    CONSTRAINT "DeveloperJourney_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeveloperJourneyTutorial" (
    "id" SERIAL NOT NULL,
    "developer_journey_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "type" "TutorialType" NOT NULL,
    "content" TEXT,
    "requirements" TEXT,
    "submit_only_requirements" BOOLEAN,
    "position" INTEGER,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "trial" BOOLEAN DEFAULT false,
    "author_id" INTEGER,
    "is_main_module" BOOLEAN,

    CONSTRAINT "DeveloperJourneyTutorial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeveloperJourneyTracking" (
    "id" SERIAL NOT NULL,
    "journey_id" INTEGER NOT NULL,
    "tutorial_id" INTEGER NOT NULL,
    "developer_id" INTEGER NOT NULL,
    "status" TEXT,
    "last_viewed" TIMESTAMP(3),
    "first_opened_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "developer_journey_status_hash" TEXT,

    CONSTRAINT "DeveloperJourneyTracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeveloperJourneySubmission" (
    "id" SERIAL NOT NULL,
    "journey_id" INTEGER NOT NULL,
    "tutorial_id" INTEGER NOT NULL,
    "submitter_id" INTEGER NOT NULL,
    "version_id" INTEGER,
    "app_link" TEXT,
    "app_comment" TEXT,
    "status" "SubmissionStatus",
    "as_trial_subscriber" BOOLEAN,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "admin_comment" TEXT,
    "reviewer_id" INTEGER,
    "current_reviewer" TEXT,
    "started_review_at" TIMESTAMP(3),
    "ended_review_at" TIMESTAMP(3),
    "rating" INTEGER,
    "note" TEXT,
    "first_opened_at" TIMESTAMP(3),
    "submission_duration" INTEGER,
    "pass_auto_checker" BOOLEAN,

    CONSTRAINT "DeveloperJourneySubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeveloperJourneyCompletion" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "journey_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "enrolling_times" INTEGER,
    "enrollments_at" JSONB,
    "last_enrolled_at" TIMESTAMP(3),
    "study_duration" INTEGER,
    "avg_submission_rating" DOUBLE PRECISION,

    CONSTRAINT "DeveloperJourneyCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamModule" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "ExamModule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamRegistration" (
    "id" SERIAL NOT NULL,
    "exam_module_id" INTEGER,
    "tutorial_id" INTEGER,
    "examinees_id" INTEGER NOT NULL,
    "status" "ExamStatus",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deadline_at" TIMESTAMP(3),
    "retake_limit_at" TIMESTAMP(3),
    "exam_finished_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),
    "journey_id" INTEGER,

    CONSTRAINT "ExamRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamResult" (
    "id" SERIAL NOT NULL,
    "exam_registration_id" INTEGER NOT NULL,
    "total_questions" INTEGER,
    "score" INTEGER,
    "is_passed" BOOLEAN,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "look_report_at" TIMESTAMP(3),

    CONSTRAINT "ExamResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "ExamResult_exam_registration_id_key" ON "ExamResult"("exam_registration_id");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "City"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourney" ADD CONSTRAINT "DeveloperJourney_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "Platform"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourney" ADD CONSTRAINT "DeveloperJourney_installment_plan_id_fkey" FOREIGN KEY ("installment_plan_id") REFERENCES "InstallmentPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourney" ADD CONSTRAINT "DeveloperJourney_instructor_id_fkey" FOREIGN KEY ("instructor_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourney" ADD CONSTRAINT "DeveloperJourney_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyTutorial" ADD CONSTRAINT "DeveloperJourneyTutorial_developer_journey_id_fkey" FOREIGN KEY ("developer_journey_id") REFERENCES "DeveloperJourney"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyTutorial" ADD CONSTRAINT "DeveloperJourneyTutorial_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyTracking" ADD CONSTRAINT "DeveloperJourneyTracking_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "DeveloperJourney"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyTracking" ADD CONSTRAINT "DeveloperJourneyTracking_tutorial_id_fkey" FOREIGN KEY ("tutorial_id") REFERENCES "DeveloperJourneyTutorial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyTracking" ADD CONSTRAINT "DeveloperJourneyTracking_developer_id_fkey" FOREIGN KEY ("developer_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneySubmission" ADD CONSTRAINT "DeveloperJourneySubmission_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "DeveloperJourney"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneySubmission" ADD CONSTRAINT "DeveloperJourneySubmission_tutorial_id_fkey" FOREIGN KEY ("tutorial_id") REFERENCES "DeveloperJourneyTutorial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneySubmission" ADD CONSTRAINT "DeveloperJourneySubmission_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneySubmission" ADD CONSTRAINT "DeveloperJourneySubmission_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyCompletion" ADD CONSTRAINT "DeveloperJourneyCompletion_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperJourneyCompletion" ADD CONSTRAINT "DeveloperJourneyCompletion_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "DeveloperJourney"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamRegistration" ADD CONSTRAINT "ExamRegistration_exam_module_id_fkey" FOREIGN KEY ("exam_module_id") REFERENCES "ExamModule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamRegistration" ADD CONSTRAINT "ExamRegistration_examinees_id_fkey" FOREIGN KEY ("examinees_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamRegistration" ADD CONSTRAINT "ExamRegistration_tutorial_id_fkey" FOREIGN KEY ("tutorial_id") REFERENCES "DeveloperJourneyTutorial"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamRegistration" ADD CONSTRAINT "ExamRegistration_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "DeveloperJourney"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamResult" ADD CONSTRAINT "ExamResult_exam_registration_id_fkey" FOREIGN KEY ("exam_registration_id") REFERENCES "ExamRegistration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
