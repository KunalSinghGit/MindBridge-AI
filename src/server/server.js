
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

    
    // Analyse the student's mistake
    const cleanedAnswer = answer.trim().replace(/\s/g, "");
    const lowerReasoning = reasoning.toLowerCase();

    let feedback =
      "Your answer is not correct. Let's check your calculation step by step. Please review your reasoning and try again.";

    // Read the fractions from the question
    const fractionMatch = question.match(
      /(-?\d+)\s*\/\s*(\d+)\s*\+\s*(-?\d+)\s*\/\s*(\d+)/
    );

    if (fractionMatch) {
      const a = Number(fractionMatch[1]);
      const b = Number(fractionMatch[2]);
      const c = Number(fractionMatch[3]);
      const d = Number(fractionMatch[4]);

      const denominatorAddition = (a + c) / (b + d);
      const numeratorOnly = (a + c) / b;
      const multipliedDenominators = (a + c) / (b * d);

      const studentValue = (() => {
        const parts = cleanedAnswer.split("/");
        if (parts.length === 2 && Number(parts[1]) !== 0) {
          return Number(parts[0]) / Number(parts[1]);
        }

        return Number(cleanedAnswer);
      })();
      console.log("QUESTION:", question);
console.log("STUDENT ANSWER:", cleanedAnswer);
console.log("FRACTION MATCH:", fractionMatch);
console.log("DENOMINATOR ADDITION:", denominatorAddition);
console.log("STUDENT VALUE:", studentValue);

      if (Math.abs(studentValue - denominatorAddition) < 0.000001) {
        console.log("DETECTED: ADDED NUMERATORS AND DENOMINATORS");
        feedback =
          "I noticed that you added both the numerators and denominators. When adding fractions, first find a common denominator, then add only the numerators.";
      } else if (
        Math.abs(studentValue - numeratorOnly) < 0.000001 &&
        b !== d
      ) {
        feedback =
          "You added the numerators but kept the original denominator. Because the denominators are different, you must first convert both fractions to an equivalent form with a common denominator.";
      } else if (
        Math.abs(studentValue - multipliedDenominators) < 0.000001
      ) {
        feedback =
          "You may have multiplied the denominators without converting the numerators. Let's find the common denominator and convert both fractions before adding.";
      } else if (
        lowerReasoning.includes("add the denominator") ||
        lowerReasoning.includes("added the denominator")
      ) {
        feedback =
          "Your reasoning suggests that you are adding the denominators directly. Remember, when adding fractions, use a common denominator and add only the numerators.";
      } else {
        feedback =
          "Your answer is different from the correct result. Check your common denominator, equivalent fractions, and numerator addition. Try explaining each calculation step again.";
      }
    } else {
      feedback =
        "Your answer is incorrect. Let's review your calculation and reasoning carefully. Check each step and try again.";
    }

    // Add a memory-based reminder when previous memory exists
    if (hasPreviousMemory) {
      feedback +=
        " Also, remember to apply what you learned from your previous practice.";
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
// Start server locally
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;