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

        onStartInterview(interviewConfig);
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
                    scale: 0.95
                }}
                animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1
                }}
                transition={{
                    duration: 0.7,
                    ease: "easeOut"
                }}
            >

                {/* Back Button */}
                <motion.button
                    className="back-button"
                    onClick={onBack}
                    whileHover={{
                        x: -5
                    }}
                    whileTap={{
                        scale: 0.95
                    }}
                >
                    ← Back
                </motion.button>

                {/* Heading */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.2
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
                        delay: 0.3
                    }}
                >
                    Tell us a little about the interview you want to practice.
                </motion.p>

                {/* Job Role */}
                <motion.div
                    className="form-group"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.4
                    }}
                >
                    <label>Job Role</label>

                    <select
                        value={jobRole}
                        onChange={(e) => setJobRole(e.target.value)}
                    >
                        <option value="">
                            Select a job role
                        </option>

                        <option>
                            Software Developer
                        </option>

                        <option>
                            Frontend Developer
                        </option>

                        <option>
                            Backend Developer
                        </option>

                        <option>
                            Data Analyst
                        </option>

                        <option>
                            Data Scientist
                        </option>

                        <option>
                            AI/ML Engineer
                        </option>
                    </select>
                </motion.div>

                {/* Interview Type */}
                <motion.div
                    className="form-group"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.5
                    }}
                >
                    <label>Interview Type</label>

                    <select
                        value={interviewType}
                        onChange={(e) => setInterviewType(e.target.value)}
                    >
                        <option value="">
                            Select interview type
                        </option>

                        <option>
                            HR Interview
                        </option>

                        <option>
                            Technical Interview
                        </option>

                        <option>
                            Mixed Interview
                        </option>
                    </select>
                </motion.div>

                {/* Experience */}
                <motion.div
                    className="form-group"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        duration: 0.5,
                        delay: 0.6
                    }}
                >
                    <label>Experience Level</label>

                    <select
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                    >
                        <option value="">
                            Select experience level
                        </option>

                        <option>
                            Fresher
                        </option>

                        <option>
                            0–2 Years
                        </option>

                        <option>
                            2–5 Years
                        </option>

                        <option>
                            5+ Years
                        </option>
                    </select>
                </motion.div>

                {/* Start Button */}
                <motion.button
                    className="start-interview-btn"
                    onClick={handleStartInterview}
                    initial={{
                        opacity: 0,
                        y: 20
                    }}
                    animate={{
                        opacity: 1,
                        y: 0
                    }}
                    transition={{
                        duration: 0.6,
                        delay: 0.8
                    }}
                    whileHover={{
                        scale: 1.03,
                        y: -2
                    }}
                    whileTap={{
                        scale: 0.97
                    }}
                >
                    Start Interview →
                </motion.button>

            </motion.div>

        </motion.div>
    );
}

export default InterviewSetup;