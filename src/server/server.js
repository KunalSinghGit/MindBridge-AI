
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const client = require("../memory/geniffy");

const app = express();

app.use(cors());
app.use(express.json());

// Demo student ID
const STUDENT_ID = "student_001";

// Check whether two fractions are equivalent
function isCorrectFraction(answer, correctAnswer) {
  const cleaned = answer.trim().replace(/\s/g, "");

  const match = cleaned.match(/^(-?\d+)\/(-?\d+)$/);

  if (match) {
    const numerator = Number(match[1]);
    const denominator = Number(match[2]);

    if (denominator === 0) return false;

    return numerator / denominator === correctAnswer;
  }

  return Number(cleaned) === correctAnswer;
}

// Test route
app.get("/", (req, res) => {
  res.send("MindBridge AI Backend is Running!");
});

// Submit answer
app.post("/api/tutor/submit", async (req, res) => {
  try {
    const { question, answer, reasoning, correctAnswer } = req.body;

    if (!question || !answer?.trim() || !reasoning?.trim()) {
      return res.status(400).json({
        message: "Please provide your answer and reasoning."
      });
    }

    const mem = client.space(STUDENT_ID);
    const previousMemory = await mem.briefing({
  cue: "Previous fraction practice attempts and mistakes"
});

console.log("PREVIOUS PRACTICE MEMORY:", previousMemory);

    // Retrieve previous memories
   
    console.log("PREVIOUS MEMORY:", previousMemory);

    const hasPreviousMemory =
      Boolean(previousMemory && String(previousMemory).trim());

    const correct = isCorrectFraction(answer, Number(correctAnswer));

    // Correct answer
    if (correct) {
      return res.json({
        message: "Excellent! Your answer is correct. Great work!",
        isCorrect: true,
        previousMemoryAvailable: hasPreviousMemory
      });
    }

    // Identify a common fraction mistake
    const cleanedAnswer = answer.trim().replace(/\s/g, "");
    const lowerReasoning = reasoning.toLowerCase();

    let feedback =
      "Your answer is not correct. Let's review the fraction addition step by step.";

    if (
      cleanedAnswer === "2/5" ||
      lowerReasoning.includes("add the denominator") ||
      lowerReasoning.includes("added the denominator")
    ) {
      feedback =
        "It looks like you may be adding the denominators directly. Remember, fractions need a common denominator before adding!";
    }

    // Give a reminder when a previous memory exists
   if (hasPreviousMemory) {
  feedback =
    "Welcome back! I remember your previous mistake. You were adding the numerators and denominators directly. Let's try a different approach: first find a common denominator, then add the numerators. " +
    feedback;
}

    // Save the student's actual answer and reasoning
    const source = await mem.memories.add(
      `Student's question: ${question}. Student's answer: ${answer}. Student's reasoning: ${reasoning}.`
    );

    await mem.sources.wait(source.id);

   res.json({
  message: feedback,
  isCorrect: false,
  memorySaved: true,
  previousMemoryAvailable: hasPreviousMemory,
  practiceQuestion: "What is 1/4 + 1/4?"
});

  } catch (error) {
    console.error("Tutor API error:", error.message);
    console.error("Request ID:", error.requestId || "Not available");

    res.status(500).json({
      message: "Unable to process your answer right now."
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
