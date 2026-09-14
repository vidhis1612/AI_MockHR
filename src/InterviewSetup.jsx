import { motion } from "motion/react";
import { useState } from "react";
import "./InterviewSetup.css";

function InterviewSetup({ onBack, onStartInterview }) {
    const [jobRole, setJobRole] = useState("");
    const [interviewType, setInterviewType] = useState("");
    const [experience, setExperience] = useState("");

    const handleStartInterview = () => {
        if (!jobRole || !interviewType || !experience) {
            alert("Please select all interview details.");
            return;
        }

        const interviewConfig = {
            jobRole,
            interviewType,
            experience,
        };

        console.log("Interview Configuration:", interviewConfig);

        if (typeof onStartInterview === "function") {
            onStartInterview(interviewConfig);
        }
    };

    return (
        <motion.div
            className="setup-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <motion.div
                className="setup-card"
                initial={{
                    opacity: 0,
                    y: 50,
                    scale: 0.95,
                }}
                animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                }}
                transition={{
                    duration: 0.7,
                    ease: "easeOut",
                }}
            >
                <motion.button
                    type="button"
                    className="back-button"
                    onClick={onBack}
                    whileHover={{ x: -5 }}
                    whileTap={{ scale: 0.95 }}
                >
                    ← Back
                </motion.button>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.2,
                    }}
                >
                    Set Up Your Interview
                </motion.h1>

                <motion.p
                    className="setup-subtitle"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.3,
                    }}
                >
                    Tell us a little about the interview you want to practice.
                </motion.p>

                {/* JOB ROLE */}
                <motion.div
                    className="form-group"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.4,
                    }}
                >
                    <label htmlFor="job-role">Job Role</label>

                    <select
                        id="job-role"
                        value={jobRole}
                        onChange={(e) => setJobRole(e.target.value)}
                    >
                        <option value="">Select a job role</option>

                        <option value="Software Developer">
                            Software Developer
                        </option>

                        <option value="Frontend Developer">
                            Frontend Developer
                        </option>

                        <option value="Backend Developer">
                            Backend Developer
                        </option>

                        <option value="Data Analyst">
                            Data Analyst
                        </option>

                        <option value="Data Scientist">
                            Data Scientist
                        </option>

                        <option value="AI/ML Engineer">
                            AI/ML Engineer
                        </option>
                    </select>
                </motion.div>

                {/* INTERVIEW TYPE */}
                <motion.div
                    className="form-group"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.5,
                    }}
                >
                    <label htmlFor="interview-type">
                        Interview Type
                    </label>

                    <select
                        id="interview-type"
                        value={interviewType}
                        onChange={(e) =>
                            setInterviewType(e.target.value)
                        }
                    >
                        <option value="">
                            Select interview type
                        </option>

                        <option value="HR Interview">
                            HR Interview
                        </option>

                        <option value="Technical Interview">
                            Technical Interview
                        </option>

                        <option value="Mixed Interview">
                            Mixed Interview
                        </option>
                    </select>
                </motion.div>

                {/* EXPERIENCE */}
                <motion.div
                    className="form-group"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.6,
                    }}
                >
                    <label htmlFor="experience">
                        Experience Level
                    </label>

                    <select
                        id="experience"
                        value={experience}
                        onChange={(e) =>
                            setExperience(e.target.value)
                        }
                    >
                        <option value="">
                            Select experience level
                        </option>

                        <option value="Fresher">
                            Fresher
                        </option>

                        <option value="0–2 Years">
                            0–2 Years
                        </option>

                        <option value="2–5 Years">
                            2–5 Years
                        </option>

                        <option value="5+ Years">
                            5+ Years
                        </option>
                    </select>
                </motion.div>

                {/* START INTERVIEW */}
                <motion.button
                    type="button"
                    className="start-interview-btn"
                    onClick={handleStartInterview}
                    initial={{
                        opacity: 0,
                        y: 20,
                    }}
                    animate={{
                        opacity: 1,
                        y: 0,
                    }}
                    transition={{
                        duration: 0.6,
                        delay: 0.8,
                    }}
                    whileHover={{
                        scale: 1.02,
                        y: -3,
                    }}
                    whileTap={{
                        scale: 0.97,
                    }}
                >
                    <span className="button-text">
                        Start Interview
                    </span>

                    <motion.span
                        className="start-arrow"
                        animate={{
                            x: [0, 4, 0],
                        }}
                        transition={{
                            duration: 1.4,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    >
                        →
                    </motion.span>

                    <span className="button-shine" />
                </motion.button>
            </motion.div>
        </motion.div>
    );
}

export default InterviewSetup;