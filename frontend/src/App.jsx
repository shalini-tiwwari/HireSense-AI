
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // 1. Candidate and resume states
  const [candidateStatuses, setCandidateStatuses] = useState({});
  const [candidateInfo, setCandidateInfo] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [file, setFile] = useState(null);
  const [extractedText, setExtractedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // 2. Job form states
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobMessage, setJobMessage] = useState("");

  // 3. Matching and ranking states
  const [matchResult, setMatchResult] = useState(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState("");

  const [rankingResults, setRankingResults] = useState([]);
  const [rankingLoading, setRankingLoading] = useState(false);

  // 4. Load jobs from backend
useEffect(() => {
  // Fetch all jobs
  fetch("http://127.0.0.1:8000/jobs")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Could not load jobs");
      }
      return response.json();
    })
    .then((data) => setJobs(data))
    .catch((err) =>
      console.error("Could not load jobs:", err)
    );

  // Fetch all candidates from PostgreSQL
  fetch("http://127.0.0.1:8000/candidates")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Could not load candidates");
      }
      return response.json();
    })
    .then((data) => {
      setCandidateStatuses(
        Object.fromEntries(
          data.map((candidate) => [
            candidate.id,
            candidate.status || "Pending",
          ])
        )
      );
      setCandidates(
        data.map((candidate) => ({
          ...candidate,
          id: candidate.id,
          fileName: candidate.resume_filename,
          resume_id: candidate.resume_id,
          extracted_text: candidate.extracted_text,
        }))
      );
    })
    .catch((err) =>
      console.error("Could not load candidates:", err)
    );

}, []);

  // 5. Upload and analyze resume
  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setError("");
    setExtractedText("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/upload-resume",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setExtractedText(data.extracted_text);
      setCandidateInfo(data.candidate_info);

      // Add newly uploaded candidate
      setCandidates((previousCandidates) => [
  ...previousCandidates,
  {
    id: data.candidate_id,
    fileName: data.filename,
    ...data.candidate_info,
    resume_id: data.resume_id,
    extracted_text: data.extracted_text,
    status: "Pending",
  },
]);

      // Clear previous results
      setMatchResult(null);
      setRankingResults([]);
      setMatchError("");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 6. Create or update a job
  const handleCreateJob = async (e) => {
    e.preventDefault();
    setJobMessage("");

    const jobData = {
      title,
      company,
      description,
      required_skills: requiredSkills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      experience,
    };

    try {
      const url = editingJobId
        ? `http://127.0.0.1:8000/jobs/${editingJobId}`
        : "http://127.0.0.1:8000/jobs";

      const response = await fetch(url, {
        method: editingJobId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || (editingJobId ? "Could not update job" : "Could not create job")
        );
      }

      if (editingJobId) {
        setJobs((previousJobs) =>
          previousJobs.map((job) =>
            job.id === editingJobId ? data.job : job
          )
        );
        setJobMessage("Job updated successfully!");
      } else {
        setJobs((previousJobs) => [
          ...previousJobs,
          data.job,
        ]);
        setJobMessage("Job created successfully!");
      }

      // Reset form after saving
      setTitle("");
      setCompany("");
      setDescription("");
      setRequiredSkills("");
      setExperience("");
      setEditingJobId(null);

    } catch (err) {
      setJobMessage("Error: " + err.message);
    }
  };

  // Load selected job details into the form for editing
  const handleEditJob = (job) => {
    setEditingJobId(job.id);
    setTitle(job.title || "");
    setCompany(job.company || "");
    setDescription(job.description || "");
    setRequiredSkills((job.required_skills || []).join(", "));
    setExperience(job.experience || "");
    setJobMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel editing and clear the form
  const handleCancelEdit = () => {
    setEditingJobId(null);
    setTitle("");
    setCompany("");
    setDescription("");
    setRequiredSkills("");
    setExperience("");
    setJobMessage("");
  };

const handleDeleteJob = async (jobId) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this job?"
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/jobs/${jobId}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to delete job");
    }

    setJobs((prevJobs) =>
      prevJobs.filter((job) => job.id !== jobId)
    );

    if (editingJobId === jobId) {
      handleCancelEdit();
    }

    setJobMessage("Job deleted successfully!");

  } catch (error) {
    console.error("Delete Job Error:", error);
    setJobMessage("Unable to delete job. Please try again.");
  }
};

  // 7. Match latest uploaded candidate
const handleMatch = async (jobId) => {
  if (!candidateInfo || !candidateInfo.skills) {
    setMatchError("Please upload a resume first.");
    return;
  }

  setMatching(true);
  setMatchError("");
  setMatchResult(null);

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/match/${jobId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          candidate_skills: candidateInfo.skills,
          resume_text: extractedText,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Matching failed");
    }

    setMatchResult(data);

  } catch (err) {
    setMatchError(err.message);
  } finally {
    setMatching(false);
  }
};

  // 8. Update candidate status
  // This function must stay outside handleRankCandidates
  const handleCandidateStatus = async (candidateId, status) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:8000/candidates/${candidateId}/status?status=${encodeURIComponent(status)}`,
      {
        method: "PUT",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Status update failed");
    }

    // Update status in React state
    setCandidateStatuses((previousStatuses) => ({
      ...previousStatuses,
      [candidateId]: data.status,
    }));

    // Update candidate information
    setCandidates((previousCandidates) =>
      previousCandidates.map((candidate) =>
        candidate.id === candidateId
          ? { ...candidate, status: data.status }
          : candidate
      )
    );

  } catch (error) {
    console.error("Status update error:", error);
    alert(error.message);
  }
};

  // 9. Rank all uploaded candidates
  const handleRankCandidates = async (jobId) => {
    if (candidates.length === 0) {
      setMatchError("Please upload candidates first.");
      return;
    }

    setRankingLoading(true);
    setMatchError("");
    setRankingResults([]);

    try {
      const results = await Promise.all(
        candidates.map(async (candidate) => {
          const response = await fetch(
            `http://127.0.0.1:8000/match/${jobId}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                candidate_skills: candidate.skills || [],
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.detail || "Matching failed");
          }

          return {
            ...data,
            candidate_id: candidate.id,
            candidate_name:
              candidate.name || candidate.fileName,
            email: candidate.email,
          };
        })
      );

      // Highest score first
      results.sort(
        (a, b) => b.match_score - a.match_score
      );

      setRankingResults(results);

    } catch (err) {
      setMatchError(err.message);
    } finally {
      setRankingLoading(false);
    }
  };

  // 10. Dashboard statistics
  const totalCandidates = candidates.length;

  const shortlistedCandidates = Object.values(
    candidateStatuses
  ).filter((status) => status === "Shortlisted").length;

  const rejectedCandidates = Object.values(
    candidateStatuses
  ).filter((status) => status === "Rejected").length;

  const pendingCandidates =
    totalCandidates -
    shortlistedCandidates -
    rejectedCandidates;

  // 11. Frontend UI
  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>HireSense-Ai</h2>

        <nav>
          <p className="active">Dashboard</p>
          <p>Jobs</p>
          <p>Candidates</p>
          <p>Resume Screening</p>
          <p>Settings</p>
        </nav>
      </aside>

      {/* Main Dashboard */}
      <main className="main">

        {/* Dashboard Header and Resume Upload */}
        <header className="header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome back! Here's your recruitment overview.
            </p>
          </div>

          <div className="resume-upload-controls">
            <label className="upload-btn">
              + Select Resume

              <input
                type="file"
                accept=".pdf"
                hidden
                onChange={(e) => {
                  setFile(e.target.files[0]);
                  setError("");
                  setExtractedText("");
                }}
              />
            </label>

            {file && (
              <p className="selected-file">
                <span>Selected:</span> {file.name}
              </p>
            )}

            <button
              className="analyze-btn"
              onClick={handleUpload}
              disabled={loading}
            >
              {loading ? "Uploading..." : "Upload and Analyze"}
            </button>
          </div>
        </header>

        {/* Dashboard Statistics */}
        <div className="stats-container">

          <div className="card">
            <h2>{totalCandidates}</h2>
            <p>Total Candidates</p>
            <span>All uploaded resumes</span>
          </div>

          <div className="card">
            <h2>{shortlistedCandidates}</h2>
            <p>Shortlisted</p>
            <span>Selected for review</span>
          </div>

          <div className="card">
            <h2>{rejectedCandidates}</h2>
            <p>Rejected</p>
            <span>Not selected</span>
          </div>

          <div className="card">
            <h2>{pendingCandidates}</h2>
            <p>Pending</p>
            <span>Awaiting decision</span>
          </div>

        </div>

        {/* Create a New Job */}
        <section className="section">
          <h2>{editingJobId ? "Edit Job" : "Create a New Job"}</h2>

          <form onSubmit={handleCreateJob}>

            <div>
              <label>Job Title</label>
              <input
                type="text"
                placeholder="e.g. Python Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Company Name</label>
              <input
                type="text"
                placeholder="Enter company name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Job Description</label>
              <textarea
                placeholder="Describe the job responsibilities..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Required Skills</label>
              <input
                type="text"
                placeholder="Python, SQL, React, FastAPI"
                value={requiredSkills}
                onChange={(e) =>
                  setRequiredSkills(e.target.value)
                }
                required
              />
              <small>Separate skills using commas.</small>
            </div>

            <div>
              <label>Experience Required</label>
              <input
                type="text"
                placeholder="e.g. Fresher or 1-2 years"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                required
              />
            </div>

            <button type="submit">
              {editingJobId ? "Save Changes" : "Create Job"}
            </button>

            {editingJobId && (
              <button type="button" onClick={handleCancelEdit}>
                Cancel
              </button>
            )}

          </form>

          {jobMessage && <p>{jobMessage}</p>}
        </section>

        {/* Created Jobs */}
        <section className="section jobs-section">

          <div className="jobs-heading">
            <div>
              <h2>Created Jobs</h2>
              <p>Manage jobs and evaluate candidates</p>
            </div>

            <span className="job-count">
              {jobs.length} Jobs
            </span>
          </div>

          {jobs.length === 0 ? (
            <p>No jobs created yet.</p>
          ) : (
            <div className="jobs-grid">

              {jobs.map((job) => (
                <div
                  className="card job-card"
                  key={job.id}
                >

                  <div className="job-card-top">
                    <div className="job-icon">JD</div>
                    <span className="job-status">Active</span>
                  </div>

                  <h3>{job.title}</h3>

                  <p className="company-name">
                    {job.company}
                  </p>

                  <div className="job-details">
                    <p>
                      <strong>Experience:</strong>{" "}
                      {job.experience}
                    </p>
                  </div>

                  <div className="job-skills">
                    <h4>Required Skills</h4>

                    <div className="skill-tags">
                      {job.required_skills.map(
                        (skill, index) => (
                          <span key={index}>{skill}</span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="job-actions">
                    <button
                      onClick={() => handleMatch(job.id)}
                      disabled={matching}
                    >
                      {matching
                        ? "Matching..."
                        : "Match Candidate"}
                    </button>

                    <button
                      className="rank-btn"
                      onClick={() =>
                        handleRankCandidates(job.id)
                      }
                      disabled={rankingLoading}
                    >
                      {rankingLoading
                        ? "Ranking..."
                        : "Rank All Candidates"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEditJob(job)}
                    >
                      Edit Job
                    </button>

                    <button
                     type="button"
                    className="delete-btn"
                    onClick={() => handleDeleteJob(job.id)}
                    >
                    Delete Job
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}
        </section>

        {/* Matching Error */}
        {matchError && (
          <p style={{ color: "red" }}>
            {matchError}
          </p>
        )}

        {/* Single Candidate Match Result */}
        {matchResult && (
          <section className="section">
            <h2>Candidate Match Result</h2>

            <div className="card">
              <h3>{matchResult.job_title}</h3>

              <h2>{matchResult.match_score}% Match</h2>

              <p>
                <strong>Matched Skills:</strong>{" "}
                {matchResult.matched_skills.join(", ") || "None"}
              </p>

              <p>
                <strong>Missing Skills:</strong>{" "}
                {matchResult.missing_skills.join(", ") || "None"}
              </p>
            </div>
          </section>
        )}

        {/* Candidate Rankings */}
        {rankingResults.length > 0 && (
          <section className="section ranking-section">

            <div className="ranking-heading">
              <div>
                <h2>Candidate Rankings</h2>
                <p>
                  Top candidates ranked by skill-match score
                </p>
              </div>

              <span className="ranking-count">
                {rankingResults.length} Candidates
              </span>
            </div>

            <div className="ranking-grid">

              {rankingResults.map((candidate, index) => (
                <div
                  className="card ranking-card"
                  key={candidate.candidate_id}
                >

                  <div className="ranking-top">
                    <span className="rank-number">
                      #{index + 1}
                    </span>

                    <span className="candidate-status">
                      {candidateStatuses[
                        candidate.candidate_id
                      ] || "Pending"}
                    </span>
                  </div>

                  <h3>{candidate.candidate_name}</h3>

                  <p className="candidate-email">
                    {candidate.email || "Email not available"}
                  </p>

                  <div className="match-score">
                    <strong>
                      {candidate.match_score}%
                    </strong>
                    <span>Skill Match</span>
                  </div>

                  <div className="match-progress">
                    <div
                      className="match-progress-fill"
                      style={{
                        width: `${candidate.match_score}%`,
                      }}
                    ></div>
                  </div>

                  <div className="ranking-skills">

                    <div>
                      <h4>Matched Skills</h4>
                      <p className="matched-text">
                        {candidate.matched_skills.join(", ") ||
                          "None"}
                      </p>
                    </div>

                    <div>
                      <h4>Missing Skills</h4>
                      <p className="missing-text">
                        {candidate.missing_skills.join(", ") ||
                          "None"}
                      </p>
                    </div>

                  </div>

                  <div className="ranking-actions">

                    <button
                      onClick={() =>
                        handleCandidateStatus(
                          candidate.candidate_id,
                          "Shortlisted"
                        )
                      }
                    >
                      Shortlist
                    </button>

                    <button
                      className="reject-btn"
                      onClick={() =>
                        handleCandidateStatus(
                          candidate.candidate_id,
                          "Rejected"
                        )
                      }
                    >
                      Reject
                    </button>

                  </div>

                </div>
              ))}

            </div>
          </section>
        )}

        {/* Candidate Profile */}
        {selectedCandidate && (
          <section className="section profile-section">

            <div className="profile-heading">
              <h2>Candidate Profile</h2>

              <button
                onClick={() => setSelectedCandidate(null)}
              >
                Close Profile
              </button>
            </div>

            <div className="card profile-card">

              <h3>
                {selectedCandidate.name || "Candidate"}
              </h3>

              <p>
                <strong>Email:</strong>{" "}
                {selectedCandidate.email || "Not available"}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {selectedCandidate.phone || "Not available"}
              </p>

              <p>
                <strong>Resume:</strong>{" "}
                {selectedCandidate.fileName || "Not available"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {candidateStatuses[selectedCandidate.id] ||
                  "Pending"}
              </p>

              <h4>Skills</h4>

              <div className="skill-tags">
                {(selectedCandidate.skills || []).map(
                  (skill, index) => (
                    <span key={index}>{skill}</span>
                  )
                )}
              </div>

              <h4>Extracted Resume Text</h4>

              <pre>
                {selectedCandidate.extracted_text ||
                  "Resume text not available"}
              </pre>

            </div>
          </section>
        )}

        {/* All Uploaded Candidates */}
        <section className="section">

          <h2>All Uploaded Candidates</h2>

          {candidates.length === 0 ? (
            <p>No candidates uploaded yet.</p>
          ) : (
            candidates.map((candidate) => (
              <div
                className="card"
                key={candidate.id}
              >

                <h3>{candidate.fileName}</h3>

                <p>
                  Email: {candidate.email || "Not available"}
                </p>

                <p>
                  Phone: {candidate.phone || "Not available"}
                </p>

                <p>
                  Skills:{" "}
                  {(candidate.skills || []).join(", ")}
                </p>

                <p>
                  Status:{" "}
                  {candidateStatuses[candidate.id] || "Pending"}
                </p>

                <div className="candidate-actions">

                  <button
                    onClick={() =>
                      handleCandidateStatus(
                        candidate.id,
                        "Shortlisted"
                      )
                    }
                  >
                    Shortlist
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() =>
                      handleCandidateStatus(
                        candidate.id,
                        "Rejected"
                      )
                    }
                  >
                    Reject
                  </button>

                  <button
                    onClick={() =>
                      setSelectedCandidate(candidate)
                    }
                  >
                    View Profile
                  </button>

                  {candidate.resume_id && (
                    <div className="resume-actions">

                      <a
                        href={`http://127.0.0.1:8000/view-resume/${candidate.resume_id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View Resume
                      </a>

                      <a
                        href={`http://127.0.0.1:8000/download-resume/${candidate.resume_id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Download Resume
                      </a>

                    </div>
                  )}

                </div>

              </div>
            ))
          )}

        </section>

        {/* Latest Candidate Information */}
        <section className="section">

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {candidateInfo && (
            <>
              <h2>Candidate Information</h2>

              <p>
                <strong>Email:</strong>{" "}
                {candidateInfo.email}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {candidateInfo.phone}
              </p>

              <p>
                <strong>Skills:</strong>
              </p>

              <ul>
                {(candidateInfo.skills || []).map(
                  (skill, index) => (
                    <li key={index}>{skill}</li>
                  )
                )}
              </ul>
            </>
          )}

          {extractedText && (
            <>
              <h2>Extracted Resume Text</h2>

              <pre style={{ whiteSpace: "pre-wrap" }}>
                {extractedText}
              </pre>
            </>
          )}

          {/* Existing demo data */}
          <h2>Recent Candidates</h2>

          <table>
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Position</th>
                <th>Match Score</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Rahul Sharma</td>
                <td>Python Developer</td>
                <td className="score">92%</td>
                <td>Shortlisted</td>
              </tr>

              <tr>
                <td>Priya Singh</td>
                <td>Frontend Developer</td>
                <td className="score">85%</td>
                <td>Under Review</td>
              </tr>

              <tr>
                <td>Aman Verma</td>
                <td>AI Intern</td>
                <td className="score">78%</td>
                <td>Under Review</td>
              </tr>
            </tbody>
          </table>

        </section>

      </main>
    </div>
  );
}

export default App;


