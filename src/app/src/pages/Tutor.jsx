
import { useState } from "react";
import axios from "axios";
import "./Tutor.css";

const questions = [
  {
    question: "What is 1/2 + 1/3?",
    correctAnswer: 5 / 6,
    explanation: "Calculate the sum of these two fractions."
  },
  {
    question: "What is 1/4 + 1/4?",
    correctAnswer: 1 / 2,
    explanation: "Add the numerators."
  },
  {
    question: "What is 1/3 + 1/6?",
    correctAnswer: 1 / 2,
    explanation: "Find a common denominator and add."
  },
  {
    question: "What is 2/5 + 1/5?",
    correctAnswer: 3 / 5,
    explanation: "Add the numerators."
  },
  {
    question: "What is 3/4 + 1/8?",
    correctAnswer: 7 / 8,
    explanation: "Convert to a common denominator first."
  }
];

function Tutor({ onBack }) {
  const [answer, setAnswer] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [practiceQuestion, setPracticeQuestion] = useState("");
  const [practiceAnswer, setPracticeAnswer] = useState("");
  const [practiceFeedback, setPracticeFeedback] = useState("");
  const [practiceLoading, setPracticeLoading] = useState(false);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const currentQuestion = questions[currentQuestionIndex];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!answer.trim() || !reasoning.trim()) {
      setFeedback("Please enter your answer and explanation.");
      return;
    }

    try {
      setLoading(true);
      setFeedback("");
      setPracticeFeedback("");

      const response = await axios.post(
        "https://mind-bridge-ai-68gi.vercel.app/api/tutor/submit",
        {
          userId: "student_001",
          question: currentQuestion.question,
          correctAnswer: currentQuestion.correctAnswer,
          answer,
          reasoning
        }
      );

      setFeedback(response.data.message);

      if (response.data.isCorrect) {
        const newProgress = Math.min(progress + 25, 100);
        setProgress(newProgress);

        const studentName =
          localStorage.getItem("studentName") || "Student";

        const selectedDate =
          localStorage.getItem("selectedDate");

        const savedProgress = JSON.parse(
          localStorage.getItem("mindbridgeProgress") || "{}"
        );

        const progressKey = `${studentName}_${selectedDate}`;

        savedProgress[progressKey] = {
          studentName,
          date: selectedDate,
          completedQuestions: Math.round(newProgress / 25),
          progress: newProgress
        };

        localStorage.setItem(
          "mindbridgeProgress",
          JSON.stringify(savedProgress)
        );

        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
        } else {
          setFeedback(
            "🎉 Congratulations! You completed all the questions!"
          );
        }
      }

      setPracticeQuestion(response.data.practiceQuestion || "");
      setAnswer("");
      setReasoning("");

    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePracticeSubmit = async (e) => {
    e.preventDefault();

    if (!practiceAnswer.trim()) {
      setPracticeFeedback("Please enter your answer.");
      return;
    }

    try {
      setPracticeLoading(true);
      setPracticeFeedback("");

      const response = await axios.post(
        "https://mind-bridge-ai-68gi.vercel.app/api/tutor/practice",
        {
          answer: practiceAnswer
        }
      );

      setPracticeFeedback(
        response.data.memorySaved
          ? response.data.message + " Your progress has been saved!"
          : response.data.message
      );

    } catch (error) {
      setPracticeFeedback(
        error.response?.data?.message ||
        "Unable to check your answer. Please try again."
      );
    } finally {
      setPracticeLoading(false);
    }
  };

  return (
    <div className="tutor-page">
      <div className="tutor-container">

        <header className="tutor-topbar">
          <button
            type="button"
            className="back-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

          <span className="tutor-brand">
            MindBridge <span>AI</span>
          </span>
        </header>

        <section className="tutor-heading">
          <span className="tutor-tag">PERSONALISED LEARNING</span>

          <h1>Mathematics Tutor</h1>

          <p>
            Learn step by step. Understand your mistakes.
            Improve with every question.
          </p>
        </section>

        <section className="tutor-progress-card">
          <div className="progress-heading">
            <h3>Your Learning Progress</h3>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          {progress === 100 && (
            <p className="success-message">
              🎉 Congratulations! You completed your learning goal!
            </p>
          )}

          <button
            type="button"
            className="reset-btn"
            onClick={() => setProgress(0)}
          >
            Reset Progress
          </button>
        </section>

        <section className="question-card">
          <span className="question-label">YOUR QUESTION</span>

          <h2>{currentQuestion.question}</h2>

          <p>{currentQuestion.explanation}</p>
        </section>

        <section className="answer-card">
          <h2>Show What You Know</h2>

          <p className="answer-description">
            Enter your answer and explain how you solved it.
          </p>

          <form onSubmit={handleSubmit} className="tutor-form">

            <label htmlFor="student-answer">
              Your Answer
            </label>

            <input
              id="student-answer"
              type="text"
              placeholder="Example: 5/6"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            <label htmlFor="student-reasoning">
              Explain Your Thinking
            </label>

            <textarea
              id="student-reasoning"
              placeholder="Explain how you calculated your answer..."
              value={reasoning}
              onChange={(e) => setReasoning(e.target.value)}
            />

            <div className="tutor-actions">
              <button
                type="submit"
                className="submit-answer-btn"
                disabled={loading}
              >
                {loading ? "Checking..." : "Submit Answer →"}
              </button>

              <button
                type="button"
                className="try-again-btn"
                onClick={() => {
                  setAnswer("");
                  setReasoning("");
                  setFeedback("");
                  setPracticeQuestion("");
                  setPracticeAnswer("");
                  setPracticeFeedback("");
                }}
              >
                Try Again
              </button>
            </div>
          </form>

          {feedback && (
            <div className="feedback">
              {feedback}
            </div>
          )}
        </section>

        {practiceQuestion && (
          <section className="practice-card">
            <span className="question-label">EXTRA PRACTICE</span>

            <h2>Let's Practise Again!</h2>

            <p>{practiceQuestion}</p>

            <form
              onSubmit={handlePracticeSubmit}
              className="practice-form"
            >
              <input
                type="text"
                placeholder="Enter practice answer..."
                value={practiceAnswer}
                onChange={(e) => setPracticeAnswer(e.target.value)}
              />

              <button
                type="submit"
                className="submit-answer-btn"
                disabled={practiceLoading}
              >
                {practiceLoading
                  ? "Checking..."
                  : "Check Answer"}
              </button>
            </form>

            {practiceFeedback && (
              <div className="feedback">
                {practiceFeedback}
              </div>
            )}
          </section>
        )}

        <footer className="tutor-footer">
          <p>MindBridge AI • Learn. Improve. Grow.</p>
        </footer>

      </div>
    </div>
  );
}

export default Tutor;
