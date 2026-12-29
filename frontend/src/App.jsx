import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  FileCheck2,
  FileText,
  Gauge,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  X,
} from "lucide-react";

async function readError(response) {
  const body = await response.json().catch(() => ({}));
  return body.detail || "Something went wrong. Please try again.";
}

function Brand() {
  return (
    <a className="brand" href="#" aria-label="Folio home">
      <span className="brand-mark">f.</span>
      <span>folio</span>
    </a>
  );
}

function Header({ onStart }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#privacy">Privacy</a>
        </nav>
        <button className="button button-dark button-small" onClick={onStart}>
          Review my resume <ArrowRight size={15} />
        </button>
      </div>
    </header>
  );
}

function PreviewCard() {
  return (
    <div className="preview-wrap" aria-hidden="true">
      <div className="preview-glow" />
      <div className="resume-preview">
        <div className="preview-top">
          <div className="avatar">JD</div>
          <div>
            <div className="preview-name">Jordan Davis</div>
            <div className="preview-role">Product designer</div>
          </div>
          <span className="preview-file"><FileCheck2 size={15} /></span>
        </div>
        <div className="preview-divider" />
        <div className="preview-label">YOUR RESUME SNAPSHOT</div>
        <div className="preview-skills">
          <span>Figma</span><span>Research</span><span>Prototyping</span>
        </div>
        <div className="preview-line wide" />
        <div className="preview-line" />
        <div className="preview-line short" />
        <div className="preview-note">
          <span className="note-icon"><Sparkles size={14} /></span>
          <span><b>Make your impact clear</b><small>One bullet could use a measurable result.</small></span>
          <ArrowUpRight size={15} />
        </div>
      </div>
      <div className="floating-score">
        <span className="score-orbit"><Check size={16} /></span>
        <span><b>Clear, useful feedback</b><small>Built around your experience</small></span>
      </div>
      <span className="decor-dot dot-one" />
      <span className="decor-dot dot-two" />
    </div>
  );
}

function UploadPanel({ onAnalyze, loading, targetRole, setTargetRole, file, setFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function chooseFile(candidate) {
    if (!candidate) return;
    if (candidate.type !== "application/pdf" && !candidate.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      return;
    }
    if (candidate.size > 4 * 1024 * 1024) {
      setError("Your PDF must be 4 MB or smaller.");
      return;
    }
    setError("");
    setFile(candidate);
  }

  return (
    <div className="upload-card" id="upload">
      <div className="upload-heading">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> START WITH YOUR RESUME</span>
          <h2>Let’s take a look.</h2>
          <p>Upload your resume and get a thoughtful, practical review.</p>
        </div>
        <div className="step-count">01 <span>/ 02</span></div>
      </div>

      <div
        className={`dropzone ${dragging ? "dropzone-active" : ""} ${file ? "dropzone-file" : ""}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          chooseFile(event.dataTransfer.files[0]);
        }}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        aria-label="Choose a PDF resume or drag it here"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onChange={(event) => chooseFile(event.target.files[0])}
        />
        {file ? (
          <>
            <span className="drop-icon drop-icon-success"><FileCheck2 size={21} /></span>
            <span className="drop-copy"><b>{file.name}</b><small>{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to review</small></span>
            <button
              className="icon-button remove-file"
              onClick={(event) => { event.stopPropagation(); setFile(null); }}
              aria-label="Remove file"
            ><X size={17} /></button>
          </>
        ) : (
          <>
            <span className="drop-icon"><Upload size={20} /></span>
            <span className="drop-copy"><b>Drop your resume here, or <em>browse</em></b><small>PDF only · Up to 4 MB</small></span>
            <span className="drop-browse">Choose file</span>
          </>
        )}
      </div>
      {error && <p className="inline-error">{error}</p>}

      <label className="field-label" htmlFor="target-role">
        Target role <span>OPTIONAL</span>
      </label>
      <div className="role-field">
        <Target size={17} />
        <input
          id="target-role"
          value={targetRole}
          onChange={(event) => setTargetRole(event.target.value)}
          maxLength={20000}
          placeholder="e.g. Senior Product Designer"
        />
        <ChevronDown size={16} className="field-chevron" />
      </div>
      <p className="field-hint">Add a role or paste a job description for a more tailored review.</p>

      <button
        className="button button-primary analyze-button"
        disabled={!file || loading}
        onClick={onAnalyze}
      >
        {loading ? <><LoaderCircle className="spin" size={18} /> Reviewing your resume…</> : <>Get my resume review <ArrowRight size={17} /></>}
      </button>
      <p className="upload-privacy"><LockKeyhole size={13} /> Your file is analyzed in memory and never stored.</p>
    </div>
  );
}

function ScoreRing({ score }) {
  return (
    <div className="score-ring" style={{ "--score": `${score * 3.6}deg` }}>
      <div className="score-ring-inner">
        <strong>{score}</strong><span>out of 100</span>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail, tone = "" }) {
  return (
    <div className="metric-card">
      <span className={`metric-icon ${tone}`}><Icon size={17} /></span>
      <div className="metric-content"><span>{label}</span><b>{value}</b><small>{detail}</small></div>
      <ArrowUpRight className="metric-arrow" size={16} />
    </div>
  );
}

function Report({ result, onReset, aiConsent, setAiConsent, suggestions, onSuggestions, aiLoading, aiError }) {
  const { report, resume_text: resumeText } = result;
  const missingSkills = report.role_skills.filter((skill) => !report.matched_skills.includes(skill));

  return (
    <section className="report-section" id="report">
      <div className="report-heading">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONALIZED REVIEW</span>
          <h2>A clearer picture of your resume.</h2>
          <p>Start with the strongest opportunities. Your score reflects transparent, evidence-based checks.</p>
        </div>
        <button className="button button-outline" onClick={onReset}><RotateCcw size={15} /> Review another</button>
      </div>

      <div className="report-overview">
        <div className="score-card">
          <div className="score-card-copy">
            <span className="score-kicker"><Gauge size={15} /> RESUME SCORE</span>
            <h3>A solid starting point.</h3>
            <p>This score comes from resume structure, bullet specificity{report.score_maximum === 100 ? ", and role alignment" : ""}.</p>
            <a href="#scoring">How scoring works <ArrowDown size={13} /></a>
          </div>
          <ScoreRing score={report.score} />
        </div>
        <div className="metrics-grid">
          <MetricCard icon={Sparkles} label="Skills detected" value={report.skills.length} detail="From your resume" tone="metric-lime" />
          <MetricCard icon={FileText} label="Experience bullets" value={report.bullets.length} detail={`${report.vague_bullets.length} could be stronger`} tone="metric-lilac" />
          <MetricCard icon={CheckCircle2} label="Sections found" value={`${Object.keys(report.sections).length}/6`} detail={report.contact_present ? "Contact details found" : "Contact details not found"} tone="metric-peach" />
        </div>
      </div>

      <div className="report-columns">
        <div className="report-main-column">
          <article className="report-card">
            <div className="card-title-row">
              <div><span className="card-icon card-icon-lime"><Sparkles size={17} /></span><div><h3>Your skills</h3><p>Skills identified in the resume text.</p></div></div>
              <span className="subtle-count">{report.skills.length} found</span>
            </div>
            {report.skills.length ? (
              <div className="skill-list">{report.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div>
            ) : <p className="empty-note">No skills from the current detection list were found.</p>}
          </article>

          {report.role_skills.length > 0 && (
            <article className="report-card">
              <div className="card-title-row">
                <div><span className="card-icon card-icon-blue"><Target size={17} /></span><div><h3>Role alignment</h3><p>{report.matched_skills.length} of {report.role_skills.length} role skills were also detected in your resume.</p></div></div>
                <span className="alignment-pill">{report.matched_skills.length}/{report.role_skills.length} match</span>
              </div>
              <div className="alignment-groups">
                <div><span className="group-label"><Check size={13} /> IN YOUR RESUME</span><div className="skill-list">{report.matched_skills.length ? report.matched_skills.map((skill) => <span className="skill-chip skill-chip-match" key={skill}>{skill}</span>) : <span className="empty-note">No matches found</span>}</div></div>
                <div><span className="group-label group-label-muted">NOT DETECTED</span><div className="skill-list">{missingSkills.length ? missingSkills.map((skill) => <span className="skill-chip skill-chip-muted" key={skill}>{skill}</span>) : <span className="empty-note">All detected role skills matched</span>}</div></div>
              </div>
              <p className="caution-note"><CircleHelp size={14} /> A missing match doesn’t mean you lack the skill—consider whether it’s relevant to highlight.</p>
            </article>
          )}

          <article className="report-card">
            <div className="card-title-row">
              <div><span className="card-icon card-icon-peach"><ArrowUpRight size={17} /></span><div><h3>Bullet points to strengthen</h3><p>These phrases may undersell the work you did.</p></div></div>
              <span className="subtle-count">{report.vague_bullets.length} to review</span>
            </div>
            {report.vague_bullets.length ? (
              <div className="bullet-list">{report.vague_bullets.map((bullet, index) => (
                <div className="bullet-item" key={`${index}-${bullet}`}>
                  <span className="bullet-dot" />
                  <p>{bullet}</p>
                  <span className="vague-tag">VAGUE PHRASE</span>
                </div>
              ))}</div>
            ) : <p className="empty-note">No common vague phrases found in the detected bullets.</p>}
            {report.bullets.length > report.quantified_bullets.length && (
              <div className="suggestion-strip"><Sparkles size={15} /><span><b>Make the impact concrete.</b> Consider adding a truthful result, scale, or metric to bullets where it fits.</span></div>
            )}
          </article>

          <article className="report-card">
            <div className="card-title-row">
              <div><span className="card-icon card-icon-lilac"><FileCheck2 size={17} /></span><div><h3>Detected sections</h3><p>Common resume sections identified in your document.</p></div></div>
            </div>
            <div className="section-list">
              {["Summary", "Experience", "Education", "Skills", "Projects", "Certifications"].map((name) => {
                const content = report.sections[name];
                return <details className="section-row" key={name}><summary><span className={content ? "section-status found" : "section-status"}>{content ? <Check size={12} /> : <X size={12} />}</span><b>{name}</b><span>{content ? "Found" : "Not detected"}</span><ChevronDown size={15} /></summary>{content && <p>{content}</p>}</details>;
              })}
            </div>
          </article>

          <article className="report-card ai-card">
            <div className="card-title-row">
              <div><span className="card-icon card-icon-lilac"><Sparkles size={17} /></span><div><h3>A little help from AI</h3><p>Get evidence-grounded bullet rewrites and tailored next steps.</p></div></div>
              <span className="ai-badge">OPTIONAL</span>
            </div>
            {!suggestions ? (
              <>
                <label className="consent-row"><input type="checkbox" checked={aiConsent} onChange={(event) => setAiConsent(event.target.checked)} /><span className="custom-check"><Check size={12} /></span><span>I agree to send my extracted resume text and target role to the configured AI provider.</span></label>
                <button className="button button-dark ai-button" disabled={!aiConsent || aiLoading} onClick={() => onSuggestions(resumeText)}>{aiLoading ? <><LoaderCircle className="spin" size={16} /> Creating suggestions…</> : <>Generate suggestions <Sparkles size={15} /></>}</button>
                {aiError && <p className="inline-error">{aiError}</p>}
                <p className="ai-privacy"><LockKeyhole size={13} /> Your resume is sent only after you consent and request suggestions.</p>
              </>
            ) : (
              <div className="ai-results">
                {suggestions.rewrites.length > 0 && <div className="rewrite-list">{suggestions.rewrites.map((rewrite, index) => <div className="rewrite-item" key={`${index}-${rewrite.original}`}><span className="group-label">BEFORE</span><p>{rewrite.original}</p><span className="group-label rewrite-after">A STRONGER VERSION</span><p className="rewrite-suggestion">{rewrite.suggestion}</p></div>)}</div>}
                {suggestions.priorities.length > 0 && <div className="ai-feedback"><b>Top priorities</b>{suggestions.priorities.map((item, index) => <p key={index}><CheckCircle2 size={15} />{item}</p>)}</div>}
                {suggestions.role_fit.length > 0 && <div className="ai-feedback"><b>Role fit</b>{suggestions.role_fit.map((item, index) => <p key={index}><Target size={15} />{item}</p>)}</div>}
              </div>
            )}
          </article>
        </div>

        <aside className="report-aside">
          <div className="aside-card" id="scoring">
            <span className="aside-eyebrow">HOW SCORING WORKS</span>
            <h3>Clear rules.<br />No black box.</h3>
            <p>Your score is based on checks you can inspect—not an opaque AI rating.</p>
            <div className="score-rule"><span>Section coverage</span><b>{report.section_points}<small> / 40</small></b><div className="rule-track"><span style={{ width: `${report.section_points / 40 * 100}%` }} /></div></div>
            <div className="score-rule"><span>Bullet specificity</span><b>{report.specificity_points}<small> / 30</small></b><div className="rule-track"><span style={{ width: `${report.specificity_points / 30 * 100}%` }} /></div></div>
            {report.score_maximum === 100 && <div className="score-rule"><span>Role alignment</span><b>{report.alignment_points || 0}<small> / 30</small></b><div className="rule-track"><span style={{ width: `${(report.alignment_points || 0) / 30 * 100}%` }} /></div></div>}
            <p className="score-footnote">Without a target role, your score is normalized over the 70 points available. Metrics are heuristic—not a judgment of your career.</p>
          </div>
          <div className="aside-privacy" id="privacy"><ShieldCheck size={18} /><div><b>Your resume stays yours.</b><p>Uploaded files are processed in memory, not saved to disk. AI feedback is always opt-in.</p></div></div>
          <a className="aside-link" href="#how-it-works">How the review works <ArrowUpRight size={14} /></a>
        </aside>
      </div>
    </section>
  );
}

function Footer() {
  return <footer className="footer"><div className="footer-inner"><Brand /><span>Thoughtful tools for your next chapter.</span><span>Resume feedback, with you in mind.</span></div></footer>;
}

export default function App() {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const fileInputAnchor = useRef(null);

  async function analyzeResume() {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    setSuggestions(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_role", targetRole);
    try {
      const response = await fetch("/api/analyze", { method: "POST", body: formData });
      if (!response.ok) throw new Error(await readError(response));
      setResult(await response.json());
      window.setTimeout(() => document.getElementById("report")?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (requestError) {
      setError(requestError.message || "We couldn't review that PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function generateSuggestions(resumeText) {
    setAiLoading(true);
    setAiError("");
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_text: resumeText, target_role: targetRole }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setSuggestions(await response.json());
    } catch (requestError) {
      setAiError(requestError.message || "Could not generate suggestions. Please try again.");
    } finally {
      setAiLoading(false);
    }
  }

  function resetReview() {
    setFile(null);
    setResult(null);
    setSuggestions(null);
    setAiConsent(false);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startReview() {
    if (result) {
      document.getElementById("report")?.scrollIntoView({ behavior: "smooth" });
    } else {
      fileInputAnchor.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <>
      <Header onStart={startReview} />
      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow"><span className="eyebrow-dot" /> A MORE HUMAN RESUME REVIEW</span>
              <h1>Tell your story.<br /><span>Make it matter.</span></h1>
              <p className="hero-description">A thoughtful second look at your resume—with clear feedback, stronger bullet points, and a little more confidence for what comes next.</p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={startReview}>Get your free review <ArrowRight size={17} /></button>
                <a className="text-link" href="#how-it-works">See how it works <ArrowDown size={14} /></a>
              </div>
              <div className="trust-row"><span><ShieldCheck size={15} /> Private by design</span><i /><span>Practical, not prescriptive</span></div>
            </div>
            <PreviewCard />
          </div>
        </section>

        <section className="workspace-section">
          <div ref={fileInputAnchor} className="workspace-inner">
            <div className="section-intro">
              <span className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT STEP</span>
              <h2>Good work deserves<br />to be easy to see.</h2>
              <p>Start with the experience you already have. We’ll help you see where your resume can bring it to life.</p>
            </div>
            <UploadPanel onAnalyze={analyzeResume} loading={loading} targetRole={targetRole} setTargetRole={setTargetRole} file={file} setFile={setFile} />
          </div>
          {error && <div className="request-error"><X size={16} />{error}</div>}
        </section>

        {result && <Report result={result} onReset={resetReview} aiConsent={aiConsent} setAiConsent={setAiConsent} suggestions={suggestions} onSuggestions={generateSuggestions} aiLoading={aiLoading} aiError={aiError} />}

        <section className="how-section" id="how-it-works">
          <div className="how-inner">
            <div className="how-heading"><span className="eyebrow"><span className="eyebrow-dot" /> A SIMPLE, THOUGHTFUL PROCESS</span><h2>Useful feedback.<br />No guesswork.</h2></div>
            <div className="how-steps">
              <article><span className="step-number">01</span><span className="step-icon"><Upload size={18} /></span><h3>Share your resume</h3><p>Upload a text-based PDF. Your file is reviewed in memory, never saved.</p></article>
              <article><span className="step-number">02</span><span className="step-icon"><Gauge size={18} /></span><h3>See what stands out</h3><p>Get clear section, skill, bullet, and optional role-alignment checks.</p></article>
              <article><span className="step-number">03</span><span className="step-icon"><Sparkles size={18} /></span><h3>Make it your own</h3><p>Ask for optional AI suggestions. Keep what sounds like you; leave what doesn’t.</p></article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
