import { motion } from "motion/react";
import { useState } from "react";
import ResumeUpload from "./ResumeUpload";
import "./InterviewSetup.css";
import ThemeToggle from "./ThemeToggle";

function InterviewSetup({ onBack, onStartInterview, theme, onToggleTheme }) {
    const [jobRole, setJobRole] = useState("");
    const [interviewType, setInterviewType] = useState("");
    const [experience, setExperience] = useState("");
    const [difficulty, setDifficulty] = useState("Medium");
    const [resume, setResume] = useState(null);

    const handleStartInterview = () => {
        if (!jobRole || !interviewType || !experience || !difficulty) {
            alert("Please select all interview details.");
            return;
        }

        onStartInterview({
            jobRole,
            interviewType,
            experience,
            difficulty,
            resumeText: resume?.text || "",
            resumeFileName: resume?.fileName || "",
        });
    };

    return (
        <motion.div className="setup-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="setup-card" initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
                <div className="setup-header-actions">
                    <motion.button type="button" className="back-button" onClick={onBack} whileHover={{ x: -5 }} whileTap={{ scale: 0.95 }}>
                        ← Back
                    </motion.button>
                    <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
                </div>

                <motion.h1>Set Up Your Interview</motion.h1>
                <motion.p className="setup-subtitle">
                    Tell us about the role and optionally upload your resume so the AI can ask questions about your actual experience.
                </motion.p>

                <div className="form-group">
                    <label htmlFor="job-role">Job Role</label>
                    <select id="job-role" value={jobRole} onChange={(e) => setJobRole(e.target.value)}>
                        <option value="">Select a job role</option>
                        <option value="Software Developer">Software Developer</option>
                        <option value="Frontend Developer">Frontend Developer</option>
                        <option value="Backend Developer">Backend Developer</option>
                        <option value="Data Analyst">Data Analyst</option>
                        <option value="Data Scientist">Data Scientist</option>
                        <option value="AI/ML Engineer">AI/ML Engineer</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="interview-type">Interview Type</label>
                    <select id="interview-type" value={interviewType} onChange={(e) => setInterviewType(e.target.value)}>
                        <option value="">Select interview type</option>
                        <option value="HR Interview">HR Interview</option>
                        <option value="Technical Interview">Technical Interview</option>
                        <option value="Mixed Interview">Mixed Interview</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="experience">Experience Level</label>
                    <select id="experience" value={experience} onChange={(e) => setExperience(e.target.value)}>
                        <option value="">Select experience level</option>
                        <option value="Fresher">Fresher</option>
                        <option value="0–2 Years">0–2 Years</option>
                        <option value="2–5 Years">2–5 Years</option>
                        <option value="5+ Years">5+ Years</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="difficulty">Interview Difficulty</label>
                    <select
                        id="difficulty"
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                    >
                        <option value="Easy">Easy — Foundational</option>
                        <option value="Medium">Medium — Realistic</option>
                        <option value="Hard">Hard — Challenging</option>
                    </select>
                    <small className="difficulty-hint">
                        {difficulty === "Easy"
                            ? "Focuses on fundamentals and clear, direct questions."
                            : difficulty === "Hard"
                            ? "Uses deeper reasoning, trade-offs, edge cases, and follow-ups."
                            : "Balances practical knowledge, reasoning, and realistic interview depth."}
                    </small>
                </div>

                <ResumeUpload value={resume} onChange={setResume} />

                <motion.button
                    type="button"
                    className="start-interview-btn"
                    onClick={handleStartInterview}
                    whileHover={{ scale: 1.02, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                >
                    <span className="button-text">{resume ? "Start Resume-Aware Interview" : "Start Interview"}</span>
                    <span className="start-arrow">→</span>
                    <span className="button-shine" />
                </motion.button>
            </motion.div>
        </motion.div>
    );
}

export default InterviewSetup;
