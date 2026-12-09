
import { useState } from "react";
import "./App.css";

const API_URL = "https://skillbridge-ai-you1.onrender.com";

function App() {
  // Resume Analysis States
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState("upload");

  // Learning Roadmap States
  const [completedTasks, setCompletedTasks] = useState({});
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [expandedSkills, setExpandedSkills] = useState({});

  // AI Mock Interview States
  const [mockSkill, setMockSkill] = useState("Java");
  const [sessionId, setSessionId] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answerText, setAnswerText] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [interviewReport, setInterviewReport] = useState(null);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState("");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(5);

  // Helper: Read API response safely
  const readResponse = async (response) => {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : "Something went wrong. Please try again."
      );
    }

    return data;
  };

  // Analyze Resume and Job Description
  const handleAnalyze = async () => {
    if (!resume || !jobDescription.trim()) {
      setError("Please upload your resume and enter a job description.");
      return;
    }

    if (!resume.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF resume.");
      return;
    }

    const formData = new FormData();
    formData.append("file", resume);
    formData.append("job_description", jobDescription);

    try {
      setLoading(true);
      setError("");
      setResult(null);
      setCompletedTasks({});
      setRevealedAnswers({});
      setExpandedSkills({});

      const response = await fetch(`${API_URL}/match-job`, {
        method: "POST",
        body: formData,
      });

      const data = await readResponse(response);

      setResult(data);
      setCurrentPage("dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Remove Duplicate Interview Questions
  const uniqueQuestions = result
    ? [
        ...new Map(
          (result.interview_questions || []).map((item) => [
            `${item.skill}-${item.question}`,
            item,
          ])
        ).values(),
      ]
    : [];

  // Update Learning Task Progress
  const handleTaskChange = (taskId, checked) => {
    setCompletedTasks((previous) => ({
      ...previous,
      [taskId]: checked,
    }));
  };

  // Expand or Collapse Skills
  const toggleSkill = (skillIndex) => {
    setExpandedSkills((previous) => ({
      ...previous,
      [skillIndex]: !previous[skillIndex],
    }));
  };

  // Show or Hide Interview Answer
  const toggleAnswer = (questionId) => {
    setRevealedAnswers((previous) => ({
      ...previous,
      [questionId]: !previous[questionId],
    }));
  };

  // Reset Mock Interview Data
  const resetMockInterview = () => {
    setSessionId("");
    setCurrentQuestion(null);
    setAnswerText("");
    setEvaluation(null);
    setInterviewReport(null);
    setInterviewError("");
    setQuestionNumber(1);
    setTotalQuestions(5);
  };

  // Start a New Resume Analysis
  const handleNewAnalysis = () => {
    setResume(null);
    setJobDescription("");
    setResult(null);
    setError("");
    setCompletedTasks({});
    setRevealedAnswers({});
    setExpandedSkills({});

    resetMockInterview();
    setCurrentPage("upload");
  };

  // Start AI Mock Interview
  const handleStartInterview = async () => {
    if (!mockSkill.trim()) {
      setInterviewError("Please enter a skill.");
      return;
    }

    try {
      setInterviewLoading(true);
      setInterviewError("");
      resetMockInterview();

      const response = await fetch(`${API_URL}/mock-interview/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          skill: mockSkill.trim(),
        }),
      });

      const data = await readResponse(response);

      setSessionId(data.session_id);
      setCurrentQuestion(data.question);
      setQuestionNumber(data.question_number || 1);
      setTotalQuestions(data.total_questions || 5);
      setCurrentPage("mockInterview");
    } catch (err) {
      setInterviewError(err.message || "Unable to start interview.");
    } finally {
      setInterviewLoading(false);
    }
  };

  // Submit Answer for AI Evaluation
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      setInterviewError("Please enter your answer before submitting.");
      return;
    }

    if (!sessionId) {
      setInterviewError("Interview session not found. Please start again.");
      return;
    }

    try {
      setInterviewLoading(true);
      setInterviewError("");

      const response = await fetch(`${API_URL}/mock-interview/answer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          answer: answerText.trim(),
        }),
      });

      const data = await readResponse(response);

      setEvaluation(data.evaluation);

      if (data.interview_completed) {
        const reportResponse = await fetch(
          `${API_URL}/mock-interview/result/${sessionId}`
        );

        const reportData = await readResponse(reportResponse);

        setInterviewReport(reportData);
        setCurrentPage("mockReport");
      }
    } catch (err) {
      setInterviewError(err.message || "Unable to evaluate your answer.");
    } finally {
      setInterviewLoading(false);
    }
  };

  // Move to the Next Interview Question
  const handleNextQuestion = async () => {
    if (!sessionId) {
      setInterviewError("Interview session not found. Please start again.");
      return;
    }

    try {
      setInterviewLoading(true);
      setInterviewError("");

      const response = await fetch(`${API_URL}/mock-interview/next`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
        }),
      });

      const data = await readResponse(response);

      setCurrentQuestion(data.question);
      setQuestionNumber(data.question_number);
      setTotalQuestions(data.total_questions || 5);

      setAnswerText("");
      setEvaluation(null);
    } catch (err) {
      setInterviewError(err.message || "Unable to load the next question.");
    } finally {
      setInterviewLoading(false);
    }
  };

  // Start Another Mock Interview
  const handleRestartInterview = () => {
    resetMockInterview();
    setCurrentPage("mockSetup");
  };

  // Calculate Learning Progress
  const roadmap = result?.learning_roadmap || [];

  const allTasks = roadmap.flatMap((item, skillIndex) =>
    (item.tasks || []).map((_, taskIndex) => `${skillIndex}-${taskIndex}`)
  );

  const completedCount = allTasks.filter(
    (taskId) => completedTasks[taskId]
  ).length;

  const overallProgress = allTasks.length
    ? Math.round((completedCount / allTasks.length) * 100)
    : 0;

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <h2>SKILLBRIDGE AI</h2>
        <span>AI Career Assistant</span>
      </nav>

      <main className="container">

        {/* PAGE 1: RESUME UPLOAD */}

        {currentPage === "upload" && (
          <>
            <section className="welcome">
              <h1>Build Your Career with AI</h1>
              <p>
                Analyze your resume, discover missing skills,
                and prepare for your dream job.
              </p>
            </section>

            <section className="upload-card">
              <h2>1. Upload Your Resume</h2>
              <p>Select your resume in PDF format.</p>

              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  setResume(e.target.files[0] || null);
                  setError("");
                }}
              />

              {resume && <p>Selected: {resume.name}</p>}
            </section>

            <section className="upload-card">
              <h2>2. Enter Job Description</h2>

              <textarea
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </section>

            {error && (
              <div className="upload-card error-card">
                <h3>Something went wrong</h3>
                <p>{error}</p>
              </div>
            )}

            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={!resume || !jobDescription.trim() || loading}
            >
              {loading ? "Analyzing Your Resume..." : "Analyze My Career"}
            </button>
          </>
        )}

        {/* PAGE 2: PROFESSIONAL CAREER DASHBOARD */}

        {currentPage === "dashboard" && result && (
          <section className="dashboard-page">

            <div className="dashboard-header">
              <div>
                <span className="dashboard-label">SkillBridge AI</span>
                <h1>Welcome to Your Dashboard</h1>
                <p>
                  Your personalized career insights and recommendations.
                </p>
              </div>

              <button
                className="dashboard-new-btn"
                onClick={handleNewAnalysis}
              >
                + New Analysis
              </button>
            </div>

            {/* HERO MATCH SCORE */}
            <div className="dashboard-hero">
              <div className="hero-content">
                <span className="hero-label">
                  YOUR RESUME MATCH SCORE
                </span>

                <h2>
                  {Number(result.match_score || 0).toFixed(1)}%
                </h2>

                <p>
                  Your resume matches{" "}
                  {result.matched_skills?.length || 0} out of{" "}
                  {result.total_required_skills || 0} required skills.
                </p>

                <div className="hero-stats">
                  <div>
                    <strong>
                      {result.matched_skills?.length || 0}
                    </strong>
                    <span>Matched Skills</span>
                  </div>

                  <div>
                    <strong>
                      {result.missing_skills?.length || 0}
                    </strong>
                    <span>Skills to Improve</span>
                  </div>
                </div>
              </div>

              <div className="hero-score">
                <div
                  className="hero-score-circle"
                  style={{
                    "--score": Math.min(
                      100,
                      Math.max(0, Number(result.match_score) || 0)
                    ),
                  }}
                >
                  <div className="hero-score-inner">
                    <strong>
                      {Number(result.match_score || 0).toFixed(0)}%
                    </strong>
                    <span>Match</span>
                  </div>
                </div>
              </div>
            </div>

            {/* QUICK STATISTICS */}
            <div className="dashboard-stats">

              <div className="dashboard-stat-card">
                <div className="stat-icon blue-icon">✓</div>
                <div>
                  <h3>{result.matched_skills?.length || 0}</h3>
                  <p>Matched Skills</p>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-icon orange-icon">+</div>
                <div>
                  <h3>{result.missing_skills?.length || 0}</h3>
                  <p>Missing Skills</p>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="stat-icon purple-icon">◎</div>
                <div>
                  <h3>{result.total_required_skills || 0}</h3>
                  <p>Required Skills</p>
                </div>
              </div>

            </div>

            {/* SKILL ANALYSIS */}
            <div className="dashboard-section">
              <div className="section-heading">
                <div>
                  <h2>Skill Analysis</h2>
                  <p>Understand your current job readiness.</p>
                </div>
              </div>

              <div className="dashboard-skills-grid">

                <div className="dashboard-skill-card">
                  <h3>
                    <span className="skill-dot matched-dot"></span>
                    Matched Skills
                  </h3>

                  <div className="dashboard-skill-list">
                    {result.matched_skills?.length > 0 ? (
                      result.matched_skills.map((skill, index) => (
                        <span
                          className="dashboard-matched-skill"
                          key={index}
                        >
                          ✓ {skill}
                        </span>
                      ))
                    ) : (
                      <p>No matched skills found.</p>
                    )}
                  </div>
                </div>

                <div className="dashboard-skill-card">
                  <h3>
                    <span className="skill-dot missing-dot"></span>
                    Skills to Improve
                  </h3>

                  <div className="dashboard-skill-list">
                    {result.missing_skills?.length > 0 ? (
                      result.missing_skills.map((skill, index) => (
                        <span
                          className="dashboard-missing-skill"
                          key={index}
                        >
                          + {skill}
                        </span>
                      ))
                    ) : (
                      <p>Great! No missing skills found.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* CAREER DEVELOPMENT TOOLS */}
            <div className="dashboard-section">
              <div className="section-heading">
                <div>
                  <h2>Your Career Development Tools</h2>
                  <p>
                    Continue improving your technical and interview skills.
                  </p>
                </div>
              </div>

              <div className="dashboard-tools-grid">

                <div className="dashboard-tool-card">
                  <div className="tool-icon learning-icon">📚</div>
                  <h3>Personalized Learning</h3>
                  <p>
                    Follow your AI-generated learning roadmap,
                    complete tasks, and track your progress.
                  </p>

                  <button
                    onClick={() => setCurrentPage("roadmap")}
                  >
                    Explore Learning Roadmap →
                  </button>
                </div>

                <div className="dashboard-tool-card">
                  <div className="tool-icon preparation-icon">🎯</div>
                  <h3>Interview Preparation</h3>
                  <p>
                    Practice technical questions, reveal answers,
                    and improve your interview knowledge.
                  </p>

                  <button
                    onClick={() => setCurrentPage("interview")}
                  >
                    Practice Questions →
                  </button>
                </div>

                <div className="dashboard-tool-card">
                  <div className="tool-icon mock-icon">🤖</div>
                  <h3>AI Mock Interview</h3>
                  <p>
                    Attend personalized AI interviews and receive
                    scores, feedback, and improved answers.
                  </p>

                  <button
                    onClick={() => {
                      setInterviewError("");
                      setCurrentPage("mockSetup");
                    }}
                  >
                    Start Mock Interview →
                  </button>
                </div>

              </div>
            </div>

            {/* DASHBOARD FOOTER */}
            <div className="dashboard-footer">
              <p>
                Keep learning, keep practicing, and move closer
                to your dream career.
              </p>
              <strong>ALL THE BEST! </strong>
            </div>

          </section>
        )}

        {/* PAGE 3: PERSONALIZED LEARNING */}

        {currentPage === "roadmap" && result && (
          <section className="results-section">

            <button
              className="back-btn"
              onClick={() => setCurrentPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

            <h1 className="results-heading">
              Personalized Learning Platform
            </h1>

            <p className="results-subtitle">
              Develop the skills required for your target job
              through your personalized AI learning plan.
            </p>

            <div className="score-card">
              <h3>Overall Learning Progress</h3>

              <div className="score-number">
                {overallProgress}%
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>

              <p>
                {completedCount} of {allTasks.length} learning tasks completed
              </p>
            </div>

            {roadmap.length > 0 ? (
              roadmap.map((item, skillIndex) => {
                const tasks = Array.isArray(item.tasks) ? item.tasks : [];

                const skillCompleted = tasks.filter(
                  (_, taskIndex) =>
                    completedTasks[`${skillIndex}-${taskIndex}`]
                ).length;

                const skillProgress = tasks.length
                  ? Math.round((skillCompleted / tasks.length) * 100)
                  : 0;

                const isExpanded = !!expandedSkills[skillIndex];

                return (
                  <div
                    className="result-card roadmap-item"
                    key={`${item.skill}-${skillIndex}`}
                  >
                    <div className="roadmap-header">
                      <button
                        type="button"
                        className="roadmap-toggle"
                        onClick={() => toggleSkill(skillIndex)}
                        aria-expanded={isExpanded}
                      >
                        <span className="roadmap-title-group">
                          <span className="roadmap-skill-name">
                            {skillIndex + 1}. {item.skill}
                          </span>

                          <span className="roadmap-chevron">
                            {isExpanded ? "▼" : "▶"}
                          </span>
                        </span>

                        <span className="roadmap-duration">
                          {item.duration || "Duration not specified"}
                        </span>
                      </button>
                    </div>

                    <div className="roadmap-summary">
                      <div className="progress-info">
                        <span>Learning Progress</span>
                        <strong>{skillProgress}%</strong>
                      </div>

                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${skillProgress}%` }}
                        />
                      </div>

                      <p className="task-count">
                        {skillCompleted} of {tasks.length} tasks completed
                      </p>
                    </div>

                    {isExpanded && (
                      <div className="roadmap-content">
                        <h4>
                          {item.topic || `Learn ${item.skill}`}
                        </h4>

                        <h4>Learning Tasks</h4>

                        <div className="roadmap-tasks">
                          {tasks.length > 0 ? (
                            tasks.map((task, taskIndex) => {
                              const taskId = `${skillIndex}-${taskIndex}`;

                              return (
                                <label
                                  className="roadmap-task"
                                  key={taskId}
                                >
                                  <input
                                    type="checkbox"
                                    checked={!!completedTasks[taskId]}
                                    onChange={(e) =>
                                      handleTaskChange(
                                        taskId,
                                        e.target.checked
                                      )
                                    }
                                  />

                                  <div>
                                    {typeof task === "string" ? (
                                      <p>{task}</p>
                                    ) : (
                                      <>
                                        <strong>
                                          {task.day_range
                                            ? `${task.day_range}: `
                                            : ""}
                                          {task.title || "Learning task"}
                                        </strong>

                                        {task.description && (
                                          <p>{task.description}</p>
                                        )}
                                      </>
                                    )}
                                  </div>
                                </label>
                              );
                            })
                          ) : (
                            <p>No detailed tasks available for this skill.</p>
                          )}
                        </div>

                        {Array.isArray(item.resources) &&
                          item.resources.length > 0 && (
                            <>
                              <h4>Recommended Learning Resources</h4>

                              <ul className="roadmap-resources">
                                {item.resources.map((resource, index) => (
                                  <li key={index}>
                                    {typeof resource === "string"
                                      ? resource
                                      : resource.title ||
                                        resource.name ||
                                        JSON.stringify(resource)}
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}

                        {item.mini_project && (
                          <div className="mini-project">
                            <strong>Practical Mini Project</strong>
                            <p>{item.mini_project}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="result-card">
                <p>No learning roadmap available.</p>
              </div>
            )}

          </section>
        )}

        {/* PAGE 4: EXISTING INTERVIEW PREPARATION */}

        {currentPage === "interview" && result && (
          <section className="results-section">

            <button
              className="back-btn"
              onClick={() => setCurrentPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

            <h1 className="results-heading">
              AI Interview Preparation
            </h1>

            <p className="results-subtitle">
              Test your technical knowledge. Try answering each
              question yourself before revealing the answer.
            </p>

            {uniqueQuestions.length > 0 ? (
              uniqueQuestions.map((item, index) => {
                const questionId = `${item.skill}-${index}`;
                const isRevealed = !!revealedAnswers[questionId];

                return (
                  <div
                    className="result-card question-item"
                    key={questionId}
                  >
                    <span>
                      {item.skill || "General"} |{" "}
                      {item.difficulty || "General"}
                    </span>

                    <h3>
                      Q{index + 1}. {item.question}
                    </h3>

                    <button
                      className="analyze-btn"
                      onClick={() => toggleAnswer(questionId)}
                    >
                      {isRevealed ? "Hide Answer ↑" : "Reveal Answer ↓"}
                    </button>

                    {isRevealed && (
                      <div className="interview-answer">
                        {item.answer && (
                          <>
                            <h4>Answer</h4>
                            <p>{item.answer}</p>
                          </>
                        )}

                        {item.explanation && (
                          <>
                            <h4>Explanation</h4>
                            <p>{item.explanation}</p>
                          </>
                        )}

                        {!item.answer && !item.explanation && (
                          <p>No answer or explanation is available.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="result-card">
                <p>No interview questions available.</p>
              </div>
            )}
          </section>
        )}

        {/* PAGE 5: MOCK INTERVIEW SETUP */}

        {currentPage === "mockSetup" && (
          <section className="results-section">

            <button
              className="back-btn"
              onClick={() => setCurrentPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

            <h1 className="results-heading">
              🤖 AI Mock Interview
            </h1>

            <p className="results-subtitle">
              Choose a technical skill and let AI conduct your
              personalized mock interview.
            </p>

            <div className="result-card">
              <h3>Choose Your Interview Skill</h3>

              <input
                type="text"
                value={mockSkill}
                onChange={(e) => setMockSkill(e.target.value)}
                placeholder="Example: Java, Python, SQL"
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "12px",
                  marginBottom: "15px",
                  boxSizing: "border-box",
                }}
              />

              <p>Number of questions: 5</p>

              <p>
                Difficulty: Starts Easy and adjusts based on your performance.
              </p>

              {interviewError && (
                <p style={{ color: "red" }}>{interviewError}</p>
              )}

              <button
                className="analyze-btn"
                onClick={handleStartInterview}
                disabled={interviewLoading || !mockSkill.trim()}
              >
                {interviewLoading ? "Starting Interview..." : "Start Interview"}
              </button>
            </div>
          </section>
        )}

        {/* PAGE 6: LIVE MOCK INTERVIEW */}

        {currentPage === "mockInterview" && currentQuestion && (
          <section className="results-section">

            <h1 className="results-heading">
              AI Mock Interview
            </h1>

            <p className="results-subtitle">
              Skill: {mockSkill} | Question {questionNumber} of {totalQuestions}
            </p>

            <div className="score-card">
              <h3>Interview Progress</h3>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(questionNumber / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <p>
                Question {questionNumber} / {totalQuestions}
              </p>
            </div>

            <div className="result-card">
              <span>
                {currentQuestion.skill || mockSkill} |{" "}
                {currentQuestion.difficulty || "General"} Level
              </span>

              <h2 style={{ marginTop: "15px" }}>
                Q{questionNumber}. {currentQuestion.question}
              </h2>

              {!evaluation ? (
                <>
                  <textarea
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Type your answer here..."
                    rows={7}
                    style={{
                      width: "100%",
                      padding: "12px",
                      marginTop: "15px",
                      boxSizing: "border-box",
                    }}
                  />

                  <button
                    className="analyze-btn"
                    onClick={handleSubmitAnswer}
                    disabled={interviewLoading || !answerText.trim()}
                  >
                    {interviewLoading
                      ? "Evaluating Your Answer..."
                      : "Submit Answer"}
                  </button>
                </>
              ) : (
                <div className="interview-answer">
                  <h3>
                    Your Score: {evaluation.score}/10
                  </h3>

                  <h4>AI Feedback</h4>
                  <p>{evaluation.feedback}</p>

                  <h4>Improved Answer</h4>
                  <p>{evaluation.improved_answer}</p>

                  <button
                    className="analyze-btn"
                    onClick={handleNextQuestion}
                    disabled={interviewLoading}
                  >
                    {interviewLoading
                      ? "Loading Next Question..."
                      : "Next Question →"}
                  </button>
                </div>
              )}
            </div>

            {interviewError && (
              <div className="result-card">
                <p style={{ color: "red" }}>{interviewError}</p>
              </div>
            )}

            <button
              className="back-btn"
              onClick={handleRestartInterview}
              disabled={interviewLoading}
            >
              Restart Interview
            </button>

          </section>
        )}

        {/* PAGE 7: FINAL MOCK INTERVIEW REPORT */}

        {currentPage === "mockReport" && interviewReport && (
          <section className="results-section">

            <h1 className="results-heading">
              🎉 Mock Interview Completed!
            </h1>

            <p className="results-subtitle">
              Here is your AI-generated interview performance report.
            </p>

            <div className="score-card">
              <h3>Overall Performance</h3>

              <div className="score-number">
                {Number(interviewReport.average_score || 0).toFixed(1)}/10
              </div>

              <h2>
                {interviewReport.performance || "Completed"}
              </h2>

              <p>
                Total Score: {interviewReport.total_score || 0}/
                {interviewReport.total_questions * 10 || 50}
              </p>

              <p>
                Questions Answered: {interviewReport.answered_questions || 0}
              </p>
            </div>

            <h2 className="results-heading">
              Question-wise Performance
            </h2>

            {(interviewReport.question_details || []).map(
              (item, index) => (
                <div className="result-card" key={index}>
                  <h3>
                    Q{index + 1}. {item.question}
                  </h3>

                  <p>
                    <strong>Difficulty:</strong> {item.difficulty || "N/A"}
                  </p>

                  <p>
                    <strong>Your Answer:</strong> {item.answer || "N/A"}
                  </p>

                  <p>
                    <strong>Score:</strong> {item.score}/10
                  </p>

                  <p>
                    <strong>Feedback:</strong> {item.feedback || "N/A"}
                  </p>
                </div>
              )
            )}

            <button
              className="analyze-btn"
              onClick={handleRestartInterview}
            >
              Start Another Mock Interview
            </button>

            <button
              className="back-btn"
              onClick={() => setCurrentPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

          </section>
        )}

      </main>

      {/* RESUME ANALYSIS LOADING OVERLAY */}

      {loading && (
        <div className="loading-overlay">
          <div className="loading-card">

            <div className="loading-spinner"></div>

            <h2></h2>

            <h3>Analyzing Your Career Profile</h3>

            <p>
              Please wait while AI analyzes your resume
              and prepares your personalized career plan.
            </p>

            <div className="loading-steps">
              <div>✓ Extracting resume information</div>
              <div>✓ Identifying relevant skills</div>
              <div>⏳ Comparing job requirements</div>
              <div>✦ Preparing your learning roadmap</div>
              <div>✦ Generating interview questions</div>
            </div>

            <p className="loading-note">
              This may take a few seconds. Please don't refresh the page.
            </p>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
