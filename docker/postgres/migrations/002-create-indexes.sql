-- Migration: Create indexes for better performance
-- This migration creates all the necessary indexes for the Learn platform

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_cohort_id ON users(cohort_id);

-- CROs table indexes
CREATE INDEX IF NOT EXISTS idx_cros_type ON cros(type);
CREATE INDEX IF NOT EXISTS idx_cros_owner_id ON cros(owner_id);
CREATE INDEX IF NOT EXISTS idx_cros_version ON cros(version);
CREATE INDEX IF NOT EXISTS idx_cros_created_at ON cros(created_at);

-- Enrollments table indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_program_id ON enrollments(program_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_enrolled_at ON enrollments(enrolled_at);

-- Submissions table indexes
CREATE INDEX IF NOT EXISTS idx_submissions_user_id ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_cro_id ON submissions(cro_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_lang ON submissions(lang);
CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions(created_at);

-- References table indexes
CREATE INDEX IF NOT EXISTS idx_refs_title ON refs(title);
CREATE INDEX IF NOT EXISTS idx_refs_url ON refs(url);
CREATE INDEX IF NOT EXISTS idx_refs_license ON refs(license);
CREATE INDEX IF NOT EXISTS idx_refs_embedding ON refs USING ivfflat (embedding vector_cosine_ops);

-- Assessments table indexes
CREATE INDEX IF NOT EXISTS idx_assessments_cro_id ON assessments(cro_id);
CREATE INDEX IF NOT EXISTS idx_assessments_is_active ON assessments(is_active);
CREATE INDEX IF NOT EXISTS idx_assessments_created_at ON assessments(created_at);

-- Assessment sessions table indexes
CREATE INDEX IF NOT EXISTS idx_assessment_sessions_user_id ON assessment_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_sessions_assessment_id ON assessment_sessions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_sessions_started_at ON assessment_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_assessment_sessions_integrity_token ON assessment_sessions(integrity_token);

-- Badges table indexes
CREATE INDEX IF NOT EXISTS idx_badges_name ON badges(name);
CREATE INDEX IF NOT EXISTS idx_badges_is_active ON badges(is_active);

-- User badges table indexes
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_badge_id ON user_badges(badge_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_earned_at ON user_badges(earned_at);

-- Telemetry events table indexes
CREATE INDEX IF NOT EXISTS idx_telemetry_events_user_id ON telemetry_events(user_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_type ON telemetry_events(event_type);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_created_at ON telemetry_events(created_at);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_session_id ON telemetry_events(session_id);
