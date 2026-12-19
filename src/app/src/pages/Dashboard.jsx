import { useState } from "react";
import "./Dashboard.css";

function Dashboard({ onStartLearning, onBackToHome }) {
    const studentName = localStorage.getItem("studentName") || "Student";

const [progressRecords] = useState(() => {
  const saved = JSON.parse(
    localStorage.getItem("mindbridgeProgress") || "{}"
  );

  return Object.values(saved).filter(
    (record) => record.studentName === studentName
  );
});
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>MindBridge <span>AI</span></h2>

        <nav>
          <a className="active">Dashboard</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Learn • Improve • Grow</p>
        </div>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h2>Student Dashboard</h2>
            <p>Welcome back! Ready to learn something new?</p>
          </div>

          <button
            className="home-btn"
            onClick={onBackToHome}
          >
            ← Back to Home
          </button>
        </header>

        <section className="welcome-card">
          <div>
            <p>YOUR LEARNING JOURNEY</p>
            <h1>Every mistake is a step towards success.</h1>
            <span>
              Learn at your own pace and improve with every lesson.
            </span>
          </div>

          <div className="welcome-icon">🧠</div>
        </section>
        <section className="progress-section">
  <h2>My Daily Progress</h2>
  <p>Track your learning journey date by date.</p>

  {progressRecords.length === 0 ? (
    <p className="no-progress">
      No progress recorded yet. Start learning to see your progress!
    </p>
  ) : (
    <div className="progress-list">
      {progressRecords
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((record, index) => (
          <div className="progress-card" key={index}>
            <h3>{record.date}</h3>

            <p>
              Questions completed: {record.completedQuestions}
            </p>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${record.progress}%` }}
              />
            </div>

            <strong>{record.progress}% completed</strong>
          </div>
        ))}
    </div>
  )}
</section>

        <section className="learning-section">
          <h2>Continue Your Learning</h2>
          <p className="section-description">
            Choose your learning space and start improving your skills.
          </p>

          <div className="subject-grid">
            <div className="subject-card featured-subject">
              <span className="subject-icon">📐</span>

              <h3>Mathematics</h3>

              <p>
                Strengthen your mathematical skills through interactive
                questions, step-by-step feedback and personalised practice.
              </p>

              <button onClick={onStartLearning}>
                Start Learning →
              </button>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}

export default Dashboard;