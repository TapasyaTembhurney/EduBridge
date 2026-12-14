
import { useRef, useState } from "react";
import api from "../api/axios";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth/mammoth.browser";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const AIQuiz = () => {
    const fileInputRef = useRef(null);

    const [topic, setTopic] = useState("");
    const [studyMaterial, setStudyMaterial] = useState("");
    const [numberOfQuestions, setNumberOfQuestions] = useState(5);

    const [selectedFile, setSelectedFile] = useState(null);
    const [extracting, setExtracting] = useState(false);

    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Extract text from uploaded files
    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setError("");
        setStudyMaterial("");
        setSelectedFile(null);

        const extension = file.name.split(".").pop().toLowerCase();

        if (!["pdf", "docx", "txt"].includes(extension)) {
            setError("Please upload only PDF, DOCX or TXT files.");
            e.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("File size must be less than 10 MB.");
            e.target.value = "";
            return;
        }

        setExtracting(true);

        try {
            let extractedText = "";

            if (extension === "pdf") {
                const buffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({
                    data: new Uint8Array(buffer),
                }).promise;

                const pages = [];

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();

                    const pageText = content.items
                        .map((item) => item.str || "")
                        .join(" ");

                    pages.push(pageText);
                }

                extractedText = pages.join("\n\n");
            }

            else if (extension === "docx") {
                const buffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({
                    arrayBuffer: buffer,
                });

                extractedText = result.value;
            }

            else if (extension === "txt") {
                extractedText = await file.text();
            }

            if (!extractedText.trim()) {
                throw new Error(
                    "No readable text found. Your PDF may be scanned or image-based."
                );
            }

            if (extractedText.trim().length < 20) {
                throw new Error("The extracted text is too short to generate a quiz.");
            }

            setStudyMaterial(extractedText);
            setSelectedFile(file);
        } catch (err) {
            console.error("File extraction error:", err);
            setError(err.message || "Unable to read this file.");
        } finally {
            setExtracting(false);
            e.target.value = "";
        }
    };

    // Remove uploaded file and its extracted text
    const handleRemoveFile = () => {
        setSelectedFile(null);
        setStudyMaterial("");
        setError("");
    };

    // Generate quiz
    const handleGenerateQuiz = async (e) => {
        e.preventDefault();

        if (studyMaterial.trim().length < 20) {
            setError("Please provide at least 20 characters of study material.");
            return;
        }

        setError("");
        setQuiz(null);
        setAnswers({});
        setSubmitted(false);
        setLoading(true);

        try {
            const response = await api.post("/ai/generate-quiz", {
                topic,
                studyMaterial,
                numberOfQuestions,
            });

            setQuiz(response.data.quiz);
        } catch (err) {
            console.error("AI Quiz API Error:", err.response?.data || err);

            setError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                "Unable to generate quiz. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Select answer
    const handleAnswer = (questionIndex, optionIndex) => {
        if (submitted) return;

        setAnswers((prev) => ({
            ...prev,
            [questionIndex]: optionIndex,
        }));
    };

    // Calculate score
    const calculateScore = () => {
        return quiz.questions.reduce((score, question, index) => {
            return score +
                (answers[index] === question.correctAnswer ? 1 : 0);
        }, 0);
    };

    const score = quiz ? calculateScore() : 0;

    const percentage = quiz
        ? Math.round((score / quiz.questions.length) * 100)
        : 0;

    const handleTryAgain = () => {
        setQuiz(null);
        setAnswers({});
        setSubmitted(false);
        setError("");
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">

            {/* Heading */}
            <div className="text-center">
                <div className="inline-block bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-3">
                    ✨ Powered by Gemini AI
                </div>

                <h1 className="text-3xl font-bold text-gray-800">
                    AI Quiz Generator
                </h1>

                <p className="text-gray-500 mt-2">
                    Upload your notes or paste study material to create a quiz.
                </p>
            </div>

            {/* Generator Form */}
            {!quiz && (
                <form
                    onSubmit={handleGenerateQuiz}
                    className="bg-white p-6 rounded-xl shadow-md border border-gray-100 space-y-5"
                >

                    {/* Topic */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Enter Topic
                        </label>

                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g. Computer Networks"
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                            required
                        />
                    </div>

                    {/* File Upload */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Upload Study Material
                        </label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.docx,.txt"
                            onChange={handleFileUpload}
                            className="hidden"
                        />

                        <div
                            onClick={() => {
                                if (!extracting) fileInputRef.current?.click();
                            }}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();

                                if (!extracting && e.dataTransfer.files.length) {
                                    const input = fileInputRef.current;

                                    if (input) {
                                        const transfer = new DataTransfer();
                                        transfer.items.add(e.dataTransfer.files[0]);
                                        input.files = transfer.files;
                                        handleFileUpload({ target: input });
                                    }
                                }
                            }}
                            className="border-2 border-dashed border-purple-300 bg-purple-50 rounded-xl p-8 text-center cursor-pointer hover:bg-purple-100 transition"
                        >
                            <div className="text-4xl mb-3">📂</div>

                            <p className="font-semibold text-gray-700">
                                Click to upload or drag and drop
                            </p>

                            <p className="text-sm text-gray-500 mt-2">
                                PDF, DOCX or TXT (Maximum 10 MB)
                            </p>
                        </div>

                        {/* Selected File */}
                        {selectedFile && (
                            <div className="mt-3 flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                                <div className="flex items-center gap-2 min-w-0">
                                    <span>📄</span>

                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-green-800 truncate">
                                            {selectedFile.name}
                                        </p>

                                        <p className="text-xs text-green-600">
                                            Text extracted successfully
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleRemoveFile}
                                    className="text-red-500 hover:text-red-700 text-sm font-semibold ml-3"
                                >
                                    Remove
                                </button>
                            </div>
                        )}

                        {extracting && (
                            <p className="text-sm text-purple-600 mt-3">
                                Reading your file and extracting text...
                            </p>
                        )}
                    </div>

                    {/* Study Material */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Or Paste Your Study Material
                        </label>

                        <textarea
                            value={studyMaterial}
                            onChange={(e) => {
                                setStudyMaterial(e.target.value);
                                setSelectedFile(null);
                            }}
                            placeholder="Paste your notes or study material here using Ctrl + V..."
                            rows={8}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500 resize-y"
                        />

                        <p className="text-xs text-gray-400 mt-1">
                            You can edit the extracted text or paste your own notes.
                            Minimum 20 characters required.
                        </p>
                    </div>

                    {/* Number of Questions */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Number of Questions
                        </label>

                        <select
                            value={numberOfQuestions}
                            onChange={(e) =>
                                setNumberOfQuestions(Number(e.target.value))
                            }
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
                        >
                            <option value={5}>5 Questions</option>
                            <option value={10}>10 Questions</option>
                        </select>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Generate Button */}
                    <button
                        type="submit"
                        disabled={loading || extracting}
                        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white font-semibold py-3 rounded-lg transition"
                    >
                        {loading
                            ? "Generating Your Quiz..."
                            : "✨ Generate AI Quiz"}
                    </button>

                    {loading && (
                        <p className="text-center text-sm text-gray-500">
                            Gemini AI is preparing your questions. Please wait...
                        </p>
                    )}
                </form>
            )}

            {/* Quiz Questions */}
            {quiz && (
                <div className="space-y-5">

                    <div className="bg-white rounded-xl shadow-sm border p-5">
                        <h2 className="text-xl font-bold text-gray-800">
                            {quiz.topic || topic}
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            {quiz.questions.length} Multiple Choice Questions
                        </p>

                        <div className="mt-4 bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-purple-600 h-2 rounded-full transition-all"
                                style={{
                                    width: `${(Object.keys(answers).length /
                                            quiz.questions.length) * 100
                                        }%`,
                                }}
                            />
                        </div>

                        <p className="text-xs text-gray-500 mt-2">
                            {Object.keys(answers).length} of {quiz.questions.length} answered
                        </p>
                    </div>

                    {quiz.questions.map((question, index) => (
                        <div
                            key={index}
                            className="bg-white p-5 rounded-xl shadow-sm border"
                        >
                            <h3 className="font-semibold text-gray-800 mb-4">
                                Q{index + 1}. {question.question}
                            </h3>

                            <div className="space-y-3">
                                {question.options.map((option, optionIndex) => {
                                    const selected = answers[index] === optionIndex;
                                    const correct =
                                        question.correctAnswer === optionIndex;

                                    let optionStyle =
                                        "border-gray-200 hover:border-purple-400";

                                    if (selected && !submitted) {
                                        optionStyle =
                                            "border-purple-600 bg-purple-50 text-purple-800";
                                    }

                                    if (submitted && correct) {
                                        optionStyle =
                                            "border-green-500 bg-green-50 text-green-800";
                                    } else if (submitted && selected && !correct) {
                                        optionStyle =
                                            "border-red-500 bg-red-50 text-red-800";
                                    }

                                    return (
                                        <button
                                            type="button"
                                            key={optionIndex}
                                            onClick={() =>
                                                handleAnswer(index, optionIndex)
                                            }
                                            disabled={submitted}
                                            className={`w-full text-left border rounded-lg p-3 transition ${optionStyle}`}
                                        >
                                            <span className="font-semibold mr-2">
                                                {String.fromCharCode(65 + optionIndex)}.
                                            </span>

                                            {option}

                                            {submitted && correct && (
                                                <span className="float-right text-green-600 font-bold">
                                                    ✓
                                                </span>
                                            )}

                                            {submitted && selected && !correct && (
                                                <span className="float-right text-red-600 font-bold">
                                                    ✕
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {submitted && (
                                <div className="mt-4 bg-blue-50 border border-blue-100 p-4 rounded-lg">
                                    <p className="font-semibold text-blue-800 text-sm">
                                        Explanation
                                    </p>

                                    <p className="text-sm text-blue-700 mt-1">
                                        {question.explanation}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}

                    {!submitted && (
                        <button
                            onClick={() => setSubmitted(true)}
                            disabled={
                                Object.keys(answers).length !== quiz.questions.length
                            }
                            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition"
                        >
                            Submit Quiz
                        </button>
                    )}

                    {submitted && (
                        <div className="bg-white p-6 rounded-xl shadow-md border text-center">
                            <div className="text-4xl mb-3">
                                {percentage >= 70 ? "🎉" : "📚"}
                            </div>

                            <h2 className="text-2xl font-bold text-gray-800">
                                Quiz Completed!
                            </h2>

                            <p className="text-4xl font-bold text-purple-600 my-4">
                                {score}/{quiz.questions.length}
                            </p>

                            <p className="text-gray-600">
                                Your Score: {percentage}%
                            </p>

                            <button
                                onClick={handleTryAgain}
                                className="mt-6 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                            >
                                Generate Another Quiz
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AIQuiz;