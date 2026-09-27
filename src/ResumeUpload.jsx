import { useEffect, useRef, useState } from "react";
import "./ResumeUpload.css";

const PDFJS_VERSION = "5.4.149";
const PDFJS_CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.mjs`;
const PDFJS_WORKER_CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.mjs`;

let pdfjsPromise;

const loadPdfJs = async () => {
    if (!pdfjsPromise) {
        pdfjsPromise = import(/* @vite-ignore */ PDFJS_CDN).then((pdfjsLib) => {
            pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
            return pdfjsLib;
        });
    }

    return pdfjsPromise;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TEXT_LENGTH = 16000;

function ResumeUpload({ value, onChange }) {
    const inputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (value?.previewUrl) URL.revokeObjectURL(value.previewUrl);
        };
    }, [value?.previewUrl]);

    const extractPdfText = async (file) => {
        const pdfjsLib = await loadPdfJs();
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const pages = [];

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
            const page = await pdf.getPage(pageNumber);
            const textContent = await page.getTextContent();
            let previousY = null;
            const lines = [];

            for (const item of textContent.items) {
                if (!("str" in item)) continue;

                const text = String(item.str || "").trim();
                if (!text) continue;

                const y = item.transform?.[5] ?? null;
                if (previousY !== null && y !== null && Math.abs(y - previousY) > 3) {
                    lines.push("\n");
                }
                lines.push(text, " ");
                previousY = y;
            }

            pages.push(lines.join("").replace(/[ \t]+\n/g, "\n").trim());
        }

        return pages.join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
    };

    const handleFile = async (file) => {
        setError("");

        if (!file) return;
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
            setError("Please upload a PDF resume.");
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setError("Resume must be 5 MB or smaller.");
            return;
        }

        setLoading(true);

        try {
            const text = await extractPdfText(file);

            if (!text.trim()) {
                throw new Error("No selectable text was found. Please upload a text-based PDF.");
            }

            onChange({
                fileName: file.name,
                fileSize: file.size,
                text: text.slice(0, MAX_TEXT_LENGTH),
                truncated: text.length > MAX_TEXT_LENGTH,
                previewUrl: URL.createObjectURL(file),
            });
        } catch (parseError) {
            console.error("Resume parsing failed:", parseError);
            setError(parseError.message || "Could not read this PDF.");
            onChange(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="resume-upload">
            <div className="resume-upload-heading">
                <div>
                    <label>Resume <span>Optional</span></label>
                    <p>The AI will use your resume to ask personalized questions.</p>
                </div>
                <div className="resume-security-note">Processed in your browser</div>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={(event) => handleFile(event.target.files?.[0])}
            />

            {!value ? (
                <button
                    type="button"
                    className="resume-dropzone"
                    onClick={() => inputRef.current?.click()}
                    disabled={loading}
                >
                    <span className="resume-upload-icon">↑</span>
                    <strong>{loading ? "Reading your resume..." : "Upload your resume"}</strong>
                    <small>PDF only · Max 5 MB</small>
                </button>
            ) : (
                <div className="resume-file-card">
                    <div className="resume-file-icon">PDF</div>
                    <div className="resume-file-details">
                        <strong>{value.fileName}</strong>
                        <span>{(value.fileSize / 1024 / 1024).toFixed(2)} MB · Resume text extracted</span>
                    </div>
                    <button
                        type="button"
                        className="resume-remove"
                        onClick={() => {
                            URL.revokeObjectURL(value.previewUrl);
                            onChange(null);
                            if (inputRef.current) inputRef.current.value = "";
                        }}
                    >
                        Remove
                    </button>
                </div>
            )}

            {error && <p className="resume-upload-error" role="alert">{error}</p>}
        </div>
    );
}

export default ResumeUpload;
