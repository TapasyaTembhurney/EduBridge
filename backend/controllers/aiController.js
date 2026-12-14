
const { GoogleGenAI } = require("@google/genai");

const generateQuiz = async (req, res) => {
  try {
    const { topic, studyMaterial, numberOfQuestions } = req.body;

    // Validate input
    if (!studyMaterial || studyMaterial.trim().length < 20) {
      return res.status(400).json({
        message: "Please provide study material of at least 20 characters.",
      });
    }

    const count = Number(numberOfQuestions) || 5;

    if (![5, 10].includes(count)) {
      return res.status(400).json({
        message: "Choose either 5 or 10 questions.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: "Gemini API key is not configured.",
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `
You are an educational quiz generator for EduBridge.

Generate exactly ${count} multiple-choice questions based ONLY
on the study material provided below.

Topic: ${topic || "General"}

Study Material:
${studyMaterial}

Rules:
1. Generate exactly ${count} questions.
2. Each question must have exactly four options.
3. Each question must have exactly one correct answer.
4. Keep the language simple and student-friendly.
5. Provide a short explanation for each correct answer.
6. Do not introduce facts that are not supported by the study material.
7. Correct answer must be represented by its option index (0, 1, 2, or 3).
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "OBJECT",
          properties: {
            topic: { type: "STRING" },
            questions: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  question: { type: "STRING" },
                  options: {
                    type: "ARRAY",
                    items: { type: "STRING" },
                  },
                  correctAnswer: { type: "INTEGER" },
                  explanation: { type: "STRING" },
                },
                required: [
                  "question",
                  "options",
                  "correctAnswer",
                  "explanation",
                ],
              },
            },
          },
          required: ["topic", "questions"],
        },
      },
    });

    const quiz = JSON.parse(response.text);

    // Validate generated quiz
    if (
      !Array.isArray(quiz.questions) ||
      quiz.questions.length !== count ||
      quiz.questions.some(
        (q) =>
          typeof q.question !== "string" ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          !Number.isInteger(q.correctAnswer) ||
          q.correctAnswer < 0 ||
          q.correctAnswer > 3 ||
          typeof q.explanation !== "string"
      )
    ) {
      throw new Error("AI returned an invalid quiz format.");
    }

    return res.status(200).json({
      success: true,
      message: "AI quiz generated successfully.",
      quiz,
    });

  } catch (error) {
    console.error("AI Quiz Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate quiz. Please try again.",
      error: error.message,
    });
  }
};

module.exports = { generateQuiz };
