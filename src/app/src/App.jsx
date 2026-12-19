
import { useState, useEffect } from "react";
import "./App.css";
import Dashboard from "./pages/Dashboard";
import Tutor from "./pages/Tutor";
import axios from "axios";

function App() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [showTutor, setShowTutor] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  

useEffect(() => {
  axios.get("http://localhost:5000/")
    .then((response) => {
      setBackendStatus(response.data);
    })
    .catch(() => {
      setBackendStatus("Backend connection failed");
    });
}, []);


  if (showTutor) {
  return (
    <Tutor onBack={() => setShowTutor(false)} />
  );
}

  if (showDashboard) {
  return (
    <Dashboard
      onStartLearning={() => setShowTutor(true)}
      onBackToHome={() => setShowDashboard(false)}
    />
  );
}

  return (
    <div className="app">
      <nav className="navbar">
        <h2>MindBridge <span>AI</span></h2>

        <button
          className="login-btn"
          onClick={() => setShowDashboard(true)}
        >
          Student Dashboard
        </button>
      </nav>

      <main className="hero">
      
<form
  className="student-form"
  onSubmit={(e) => {
    e.preventDefault();

    if (!studentName.trim()) {
      alert("Please enter your name.");
      return;
    }

    localStorage.setItem("studentName", studentName);
    localStorage.setItem("selectedDate", selectedDate);

    setShowDashboard(true);
  }}
>
  <h2>Start Your Learning Journey</h2>
  <p>Enter your details to track your daily progress.</p>

  <input
    type="text"
    placeholder="Enter your name"
    value={studentName}
    onChange={(e) => setStudentName(e.target.value)}
    required
  />

  <input
    type="date"
    value={selectedDate}
    onChange={(e) => setSelectedDate(e.target.value)}
    required
  />

  <button type="submit" className="submit-btn">
    Submit & Continue →
  </button>
</form>
        <div className="tag">AI POWERED PERSONAL LEARNING</div>

        <h1>
          Learn from your <span>mistakes.</span>
          <br />
          Grow with every lesson.
        </h1>

        <p>
          Your personal AI tutor remembers what you find difficult
          and helps you master it, one step at a time.
        </p>

        <button
          className="start-btn"
          onClick={() => setShowDashboard(true)}
        >
          Start Learning →
        </button>

        <div className="features">
          <div className="feature-card">
            <h3>01</h3>
            <h4>Remember</h4>
            <p>Your previous mistakes are remembered.</p>
          </div>

          <div className="feature-card">
            <h3>02</h3>
            <h4>Understand</h4>
            <p>Get explanations based on your difficulties.</p>
          </div>

          <div className="feature-card">
            <h3>03</h3>
            <h4>Improve</h4>
            <p>Practise until you master the concept.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
