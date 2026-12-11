
import { useMemo, useRef, useState } from "react";
import {
  Home, PenLine, CloudUpload, Sparkles, ShieldCheck, FileText,
  ChartNoAxesColumn, Settings, Bell, CircleHelp, Search, Plus,
  ArrowUpRight, Download, Eye, Clock3, CheckCircle2, AlertCircle,
  File, X, UploadCloud, Play, WandSparkles, FileCheck2, Zap,
  UserCircle
} from "lucide-react";
import "./global.css";

const nav = [
  ["Dashboard", Home],
  ["Create Report", PenLine],
  ["Upload Documents", CloudUpload],
  ["AI Report Generation", Sparkles],
  ["Report Validation", ShieldCheck],
  ["Report Preview", FileText],
  ["Workflow Simulator", ChartNoAxesColumn],
  ["Settings", Settings]
];

const sections = [
  "Executive summary",
  "Introduction & objectives",
  "Methodology",
  "System architecture",
  "Results & discussion",
  "Limitations",
  "Conclusion",
  "References"
];

const sectionAliases = {
  "Executive summary": ["executive summary", "summary"],
  "Introduction & objectives": ["introduction", "objectives"],
  "Methodology": ["methodology", "methods", "approach"],
  "System architecture": ["system architecture", "architecture", "technical approach"],
  "Results & discussion": ["results", "discussion", "results and discussion"],
  "Limitations": ["limitations", "constraints"],
  "Conclusion": ["conclusion", "conclusions"],
  "References": ["references", "bibliography"]
};

function Button({
  children,
  primary = false,
  onClick,
  className = "",
  disabled = false
}) {
  return (
    <button
      disabled={disabled}
      className={`btn ${primary ? "primary" : ""} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function PageTitle({ title, subtitle, children }) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function Stat({ icon: Icon, label, value, trend, tone = "blue" }) {
  return (
    <Card className="stat">
      <div className={`stat-icon ${tone}`}>
        <Icon size={21} />
      </div>
      <div className="stat-copy">
        <small>{label}</small>
        <strong>{value}</strong>
        <em>{trend}</em>
      </div>
      <div className="spark">⌁⌁</div>
    </Card>
  );
}

function Steps({ active }) {
  const labels = [
    "Report details",
    "Upload documents",
    "AI generation",
    "Validation",
    "Preview & export"
  ];

  return (
    <div className="steps">
      {labels.map((s, i) => (
        <div
          className={
            i + 1 === active
              ? "current"
              : i + 1 < active
              ? "completed"
              : ""
          }
          key={s}
        >
          <b>{i + 1 < active ? "✓" : i + 1}</b>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
}

function getValidationDetails(validation, reportText) {
  const missingFromBackend = Array.isArray(validation?.missing_sections)
    ? validation.missing_sections
    : null;

  const headings = reportText
    .split("\n")
    .filter(line => /^#{1,6}\s+/.test(line))
    .map(line =>
      line
        .replace(/^#{1,6}\s+/, "")
        .replace(/[*_`]/g, "")
        .trim()
        .toLowerCase()
    );

  const detectedMissing = sections.filter(section => {
    const aliases = sectionAliases[section] || [section.toLowerCase()];

    return !headings.some(heading =>
      aliases.some(alias => heading.includes(alias))
    );
  });

  const missingSections = missingFromBackend
    ? missingFromBackend
    : detectedMissing;

  const presentSections = sections.filter(section =>
    !missingSections.some(missing =>
      String(missing).toLowerCase() === section.toLowerCase()
    )
  );

  const total = validation?.total_sections ?? sections.length;
  const missingCount = missingSections.length;
  const presentCount =
    validation?.present_count ?? Math.max(0, total - missingCount);

  const completeness =
    validation?.completeness ??
    Math.round((presentCount / Math.max(total, 1)) * 100);

  return {
    missingSections,
    presentSections,
    total,
    presentCount,
    completeness
  };
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export default function App() {
  // Navigation
  const [page, setPage] = useState("Dashboard");

  // Document states
  const [files, setFiles] = useState([]);
  const [uploadedDocuments, setUploadedDocuments] = useState(0);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  // Report details
  const [reportTitle, setReportTitle] = useState("AI Project Report");
  const [reportType, setReportType] = useState("Technical project report");
  const [industry, setIndustry] = useState("Information technology");
  const [description, setDescription] = useState(
    "Design and evaluation of an AI-powered technical reporting workspace. Include system architecture, implementation approach and key findings."
  );
  const [audience, setAudience] = useState("Technical stakeholders");
  const [tone, setTone] = useState("Professional");

  // Generation states
  const [generated, setGenerated] = useState(false);
  const [reportText, setReportText] = useState("");
  const [notice, setNotice] = useState("");
  const [generating, setGenerating] = useState(false);
  const [validation, setValidation] = useState(null);

  // Session report history
  const [reports, setReports] = useState([]);
  const [currentReportId, setCurrentReportId] = useState(null);

  // Workflow simulator
  const [simReportType, setSimReportType] = useState("Technical report");
  const [simDocuments, setSimDocuments] = useState("3");
  const [simComplexity, setSimComplexity] = useState("Standard");
  const [simulation, setSimulation] = useState(null);

  const totalSize = useMemo(
    () =>
      (
        files.reduce((total, file) => total + file.size, 0) /
        1024 /
        1024
      ).toFixed(2),
    [files]
  );

  const validationDetails = useMemo(
    () => getValidationDetails(validation, reportText),
    [validation, reportText]
  );

  const go = (nextPage) => {
    setPage(nextPage);
    setNotice("");
  };

  // Add selected files and avoid duplicate selections
  const addFiles = (list) => {
    const selected = Array.from(list || []);

    const accepted = selected.filter(file =>
      /\.(pdf|docx|txt)$/i.test(file.name)
    );

    const rejected = selected.length - accepted.length;

    const newFiles = accepted.filter(
      file =>
        !files.some(
          existing =>
            existing.name === file.name &&
            existing.size === file.size
        )
    );

    setFiles(old => [...old, ...newFiles]);

    setUploadedDocuments(old => old + newFiles.length);

    setNotice(
      rejected
        ? `${rejected} unsupported file(s) skipped. Use PDF, DOCX or TXT.`
        : ""
    );
  };

  // Open an existing session report
  const openReport = (report) => {
    setCurrentReportId(report.id);
    setReportTitle(report.title);
    setReportType(report.type);
    setReportText(report.content);
    setValidation(report.validation);
    setFiles(report.files || []);
    setGenerated(true);
    go("Report Preview");
  };

  // Export PDF or DOCX
  const downloadExport = async (format) => {
    if (!reportText) {
      setNotice("Generate a report before exporting.");
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/reports/export/${format}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: reportTitle,
            content: reportText
          })
        }
      );

      if (!response.ok) {
        throw new Error("Export failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download =
        `${reportTitle.replace(/[^a-z0-9-_]/gi, "_")}.${format}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
      setNotice(`${format.toUpperCase()} export completed.`);
    } catch (error) {
      setNotice(
        `${error.message} Check that the backend is running.`
      );
    }
  };

  // Generate report using Gemini backend
  const generate = async () => {
    if (!reportTitle.trim()) {
      setNotice("Please enter a report title.");
      return;
    }

    if (!files.length && !description.trim()) {
      setNotice("Add source text or upload at least one document.");
      return;
    }

    setGenerating(true);
    setNotice("");

    try {
      const form = new FormData();

      form.append("title", reportTitle);
      form.append("report_type", reportType);
      form.append("industry", industry);
      form.append("description", description);
      form.append("audience", audience);
      form.append("tone", tone);

      if (files.length > 0) {
        files.forEach(file => {
        form.append("files", file);
        });
      }
      const apiBase =
        import.meta.env.VITE_API_URL || "http://localhost:8000";

      const response = await fetch(
        `${apiBase}/api/reports/generate`,
        {
          method: "POST",
          body: form
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Report generation failed."
        );
      }

      const newReport = {
        id: Date.now(),
        title: reportTitle,
        type: reportType,
        content: data.report,
        validation: data.validation,
        files: [...files],
        date: new Date().toISOString(),
        checked: false
      };

      setReportText(data.report);
      setValidation(data.validation);
      setGenerated(true);
      setCurrentReportId(newReport.id);

      setReports(old => [newReport, ...old]);

      go("AI Report Generation");
    } catch (error) {
      setNotice(
        `${error.message} Check that the backend is running and GEMINI_API_KEY is configured.`
      );
    } finally {
      setGenerating(false);
    }
  };

  // Mark the current report as reviewed
  const openValidation = () => {
    if (!reportText) {
      setNotice("Generate a report before validating.");
      return;
    }

    setReports(old =>
      old.map(report =>
        report.id === currentReportId
          ? { ...report, checked: true }
          : report
      )
    );

    go("Report Validation");
  };

  // Run the workflow simulation
  const runSimulation = () => {
    const documentCount = Number(simDocuments);

    const complexityMultiplier = {
      Low: 0.8,
      Standard: 1,
      High: 1.35
    }[simComplexity];

    const typeMultiplier = {
      "Technical report": 1,
      "Research report": 1.15
    }[simReportType];

    const documentMultiplier = documentCount / 3;

    const manual = [
      Math.round(30 * documentMultiplier * complexityMultiplier),
      Math.round(55 * typeMultiplier * complexityMultiplier),
      Math.round(20 * complexityMultiplier),
      15
    ];

    const assisted = [
      Math.round(6 * documentMultiplier * complexityMultiplier),
      Math.round(12 * typeMultiplier * complexityMultiplier),
      Math.round(8 * complexityMultiplier),
      10
    ];

    const manualTotal = manual.reduce((a, b) => a + b, 0);
    const assistedTotal = assisted.reduce((a, b) => a + b, 0);

    const saved = manualTotal - assistedTotal;

    const efficiency =
      manualTotal > 0
        ? Math.round((saved / manualTotal) * 100)
        : 0;

    setSimulation({
      manual,
      assisted,
      manualTotal,
      assistedTotal,
      saved,
      efficiency,
      documentCount,
      complexity: simComplexity,
      type: simReportType
    });
  };

  // Dashboard
  const renderDashboard = () => (
    <>
      <PageTitle
        title={
          <>
            Welcome to <span>ReportIQ</span>
          </>
        }
        subtitle="Transform your raw information into structured technical reports."
      >
        <div className="title-actions">
          <Button primary onClick={() => go("Create Report")}>
            <Plus size={15} /> Create New Report
          </Button>

          <Button onClick={() => go("Upload Documents")}>
            <CloudUpload size={15} /> Upload Document
          </Button>
        </div>
      </PageTitle>

      <div className="stats-grid">
        <Stat
          icon={FileText}
          label="Reports Generated"
          value={reports.length}
          trend="Current session"
        />

        <Stat
          icon={CloudUpload}
          label="Documents Uploaded"
          value={uploadedDocuments}
          trend="Current session"
          tone="teal"
        />

        <Stat
          icon={ShieldCheck}
          label="Reports Reviewed"
          value={reports.filter(r => r.checked).length}
          trend="User-reviewed checks"
          tone="green"
        />

        <Stat
          icon={Clock3}
          label="Estimated Time Saved"
          value={simulation ? `${simulation.efficiency}%` : "—"}
          trend="Run the simulator"
          tone="purple"
        />
      </div>

      <div className="dashboard-grid">
        <Card className="recent">
          <div className="card-heading">
            <h3>Recent Reports</h3>
            <a onClick={() => go("Report Preview")}>View Reports →</a>
          </div>

          {reports.length === 0 ? (
            <div className="empty-files">
              <FileText size={22} />
              <p>No reports generated yet.</p>
              <small>Create your first report to see it here.</small>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Report Name</th>
                  <th>Created Date</th>
                  <th>Document Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {reports.slice(0, 5).map(report => (
                  <tr key={report.id}>
                    <td>{report.title}</td>
                    <td>{formatDate(report.date)}</td>
                    <td>
                      <span className="tag">{report.type}</span>
                    </td>
                    <td>
                      <span className="status done">Generated</span>
                    </td>
                    <td>
                      <button
                        className="icon-btn"
                        onClick={() => openReport(report)}
                        title="View report"
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        className="icon-btn"
                        onClick={() => openReport(report)}
                        title="Open report for export"
                      >
                        <Download size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="quick">
          <h3>Quick Actions</h3>

          <div className="quick-grid">
            {[
              ["Create Report", PenLine],
              ["Upload Document", CloudUpload],
              ["View Reports", FileText],
              ["Run Simulation", Play]
            ].map(([title, Icon]) => (
              <button
                key={title}
                onClick={() =>
                  go(
                    title === "Upload Document"
                      ? "Upload Documents"
                      : title === "View Reports"
                      ? "Report Preview"
                      : title === "Run Simulation"
                      ? "Workflow Simulator"
                      : "Create Report"
                  )
                }
              >
                <Icon size={18} />
                {title}
              </button>
            ))}
          </div>
        </Card>

        <Card className="analytics">
          <h3>
            <ChartNoAxesColumn size={17} /> Reports Analytics
          </h3>

          {reports.length === 0 ? (
            <div className="empty-files">
              <p>Analytics will appear after report generation.</p>
            </div>
          ) : (
            <div className="analytics-summary">
              <strong>{reports.length}</strong>
              <p>Reports generated in this session.</p>
              <small>
                {reports.filter(r => r.checked).length} reports reviewed.
              </small>
            </div>
          )}
        </Card>

        <Card className="validation">
          <h3>
            <ShieldCheck size={17} /> Validation Status
          </h3>

          {reports.length === 0 ? (
            <div className="empty-files">
              <p>No validation data yet.</p>
            </div>
          ) : (
            <>
              <div className="donut">
                <b>
                  {Math.round(
                    (reports.filter(r => r.checked).length /
                      reports.length) *
                      100
                  )}
                  %
                </b>
              </div>
              <small>Reports reviewed in this session</small>
            </>
          )}
        </Card>

        <Card className="tip">
          <h3>
            <Zap size={18} /> Pro Tip!
          </h3>
          <p>
            Upload a PDF or DOCX file to prepare source material
            for a technical report.
          </p>
          <a onClick={() => go("Upload Documents")}>
            Upload a document →
          </a>
        </Card>
      </div>
    </>
  );

  // Create report page
  const renderCreate = () => (
    <>
      <PageTitle
        title="Create Report"
        subtitle="Turn your technical information into a clear, structured report."
      />

      <Steps active={1} />

      <div className="two-col">
        <Card>
          <h3>Report details</h3>
          <p className="muted">
            Start with the essentials. You can edit these details later.
          </p>

          <label>Report title *</label>
          <input
            value={reportTitle}
            onChange={e => setReportTitle(e.target.value)}
          />

          <div className="form-row">
            <div>
              <label>Report type *</label>
              <select
                value={reportType}
                onChange={e => setReportType(e.target.value)}
              >
                <option>Technical project report</option>
                <option>Research report</option>
                <option>Engineering study</option>
                <option>Project documentation</option>
              </select>
            </div>

            <div>
              <label>Industry</label>
              <select
                value={industry}
                onChange={e => setIndustry(e.target.value)}
              >
                <option>Information technology</option>
                <option>Engineering</option>
                <option>Education</option>
                <option>Science & research</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <label>Project description</label>
          <textarea
            rows="4"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />

          <div className="form-row">
            <div>
              <label>Audience</label>
              <select
                value={audience}
                onChange={e => setAudience(e.target.value)}
              >
                <option>Technical stakeholders</option>
                <option>Students</option>
                <option>Researchers</option>
                <option>General audience</option>
              </select>
            </div>

            <div>
              <label>Writing tone</label>
              <select
                value={tone}
                onChange={e => setTone(e.target.value)}
              >
                <option>Professional</option>
                <option>Academic</option>
                <option>Concise</option>
                <option>Detailed</option>
              </select>
            </div>
          </div>

          <div className="form-footer">
            <Button onClick={() => go("Dashboard")}>Cancel</Button>

            <Button primary onClick={() => go("Upload Documents")}>
              Continue to upload <ArrowUpRight size={15} />
            </Button>
          </div>
        </Card>

        <div className="side-stack">
          <Card>
            <h3>Your report structure</h3>
            <p className="muted">
              A complete technical report, from start to finish.
            </p>

            {sections.map((section, i) => (
              <div className="outline" key={section}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {section}
              </div>
            ))}
          </Card>

          <Card className="info-card">
            <h3>Built for technical clarity</h3>
            <p>
              Gemini can help organize source material into a
              coherent draft. Review every AI-generated report
              before sharing.
            </p>
          </Card>
        </div>
      </div>
    </>
  );

  // Upload documents page
  const renderUpload = () => (
    <>
      <PageTitle
        title="Upload Documents"
        subtitle="Add your source material. ReportIQ will extract the information that matters."
      />

      <Steps active={2} />

      <div className="two-col upload-layout">
        <Card>
          <div className="card-heading">
            <h3>Source documents</h3>
            <span className="status done">
              {files.length} documents
            </span>
          </div>

          <div
            className={`dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={e => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
          >
            <UploadCloud size={32} />
            <strong>
              Drag and drop files here, or <u>browse files</u>
            </strong>
            <small>PDF, DOCX and TXT • Up to 20 MB per file</small>

            <input
              ref={inputRef}
              hidden
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              onChange={e => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          {notice && <p className="notice">{notice}</p>}

          {files.length === 0 ? (
            <div className="empty-files">
              <File size={22} />
              No documents added yet. Choose files or drag them above.
            </div>
          ) : (
            <div className="file-list">
              {files.map((file, i) => (
                <div
                  className="file-row"
                  key={`${file.name}-${i}`}
                >
                  <div className="file-badge">
                    {file.name.split(".").pop().toUpperCase()}
                  </div>

                  <div className="file-meta">
                    <b>{file.name}</b>
                    <small>
                      {(file.size / 1024).toFixed(0)} KB
                    </small>
                  </div>

                  <span className="status done">Ready</span>

                  <button
                    className="icon-btn"
                    onClick={() =>
                      setFiles(old =>
                        old.filter((_, index) => index !== i)
                      )
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="form-footer">
            <Button onClick={() => go("Create Report")}>
              ← Report details
            </Button>

            <Button
              primary
              onClick={() => go("AI Report Generation")}
            >
              Continue to generation <ArrowUpRight size={15} />
            </Button>
          </div>
        </Card>

        <div className="side-stack">
          <Card>
            <h3>Ready for generation</h3>
            <b>{reportTitle}</b>

            <div className="detail-line">
              <span>Documents</span>
              <b>{files.length} files</b>
            </div>

            <div className="detail-line">
              <span>Total size</span>
              <b>{totalSize} MB</b>
            </div>

            <div className="detail-line">
              <span>Allowed formats</span>
              <b>PDF / DOCX / TXT</b>
            </div>

            <span className="status done">
              ✓ Files selected
            </span>

            <p className="muted tiny">
              Selected documents will be sent to the backend
              for text extraction during report generation.
            </p>
          </Card>

          <Card>
            <h3>Your documents stay private</h3>
            <p className="muted">
              Files are selected for this guest workspace.
              Avoid uploading sensitive personal information.
            </p>

            <b>For the best results</b>

            <ul className="muted">
              <li>Use clear, text-based documents.</li>
              <li>Include project requirements and findings.</li>
              <li>Review the generated draft before sharing.</li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );

  // AI generation page
  const renderGeneration = () => (
    <>
      <PageTitle
        title="AI Report Generation"
        subtitle="From source documents to a structured technical report, powered by Gemini."
      />

      <Steps active={3} />

      {notice && <p className="notice">{notice}</p>}

      <div className="success-banner">
        <CheckCircle2 />

        <div>
          <b>
            {generated
              ? "Your report draft is ready"
              : "Ready to prepare your report"}
          </b>

          <p>
            {generated
              ? "Gemini returned a structured draft. Review it carefully before sharing."
              : "Review your report details and source files before generating."}
          </p>
        </div>

        <span className="status done">
          {generated ? "Draft created" : "Waiting"}
        </span>
      </div>

      <div className="generation-grid">
        <Card>
          <h3>Generation activity</h3>

          {[
            "Documents selected",
            "Report details captured",
            "Draft structure prepared",
            "Review required"
          ].map((item, i) => (
            <div className="activity" key={item}>
              <CheckCircle2 />

              <div>
                <b>{item}</b>
                <small>
                  {i === 0
                    ? `${files.length} files selected`
                    : i === 1
                    ? reportType
                    : i === 2
                    ? generated
                      ? "Gemini returned a report draft"
                      : "Waiting for generation"
                    : "Human review recommended"}
                </small>
              </div>
            </div>
          ))}

          <small className="muted">
            AI provider: Gemini API through the FastAPI backend
          </small>
        </Card>

        <Card>
          <div className="card-heading">
            <h3>{reportTitle}</h3>
            <span className="status progress">Draft</span>
          </div>

          <div className="metrics">
            <b>
              {reportText
                ? reportText.split(/\n(?=#{1,6}\s)/).filter(Boolean).length
                : 0}
              <small>Text sections</small>
            </b>

            <b>
              {files.length}
              <small>Source files</small>
            </b>

            <b>
              {reportText
                ? reportText.trim().split(/\s+/).length
                : 0}
              <small>Words</small>
            </b>
          </div>

          <div className="preview-snippet">
            {reportText
              ? reportText.slice(0, 650)
              : "Your report draft will appear here after generation."}
          </div>

          <p className="muted tiny">
            AI-generated content may contain inaccuracies.
            Review before sharing.
          </p>

          <div className="form-footer">
            <Button
              onClick={() => {
                setGenerated(false);
                go("Create Report");
              }}
            >
              Edit details
            </Button>

            <Button
              primary
              onClick={() => {
                if (!reportText) {
                  generate();
                } else {
                  openValidation();
                }
              }}
              disabled={generating}
            >
              {generating
                ? "Generating…"
                : reportText
                ? "Validate report"
                : "Generate report with Gemini"}

              <ArrowUpRight size={15} />
            </Button>
          </div>
        </Card>
      </div>
    </>
  );

  // Validation page
  const renderValidation = () => (
    <>
      <PageTitle
        title="Report Validation"
        subtitle="Check section completeness before you export."
      />

      <Steps active={4} />

      {!reportText ? (
        <Card>
          <h3>No report available</h3>
          <p className="muted">
            Generate a report before checking its sections.
          </p>
          <Button primary onClick={() => go("AI Report Generation")}>
            Go to generation
          </Button>
        </Card>
      ) : (
        <>
          <div className="stats-grid validation-stats">
            <Stat
              icon={ChartNoAxesColumn}
              label="Completeness score"
              value={`${validationDetails.completeness}%`}
              trend="Section presence only"
            />

            <Stat
              icon={FileCheck2}
              label="Sections present"
              value={`${validationDetails.presentCount} of ${validationDetails.total}`}
              trend="Content structure check"
              tone="teal"
            />

            <Stat
              icon={AlertCircle}
              label="Missing sections"
              value={validationDetails.missingSections.length}
              trend="Review recommended"
              tone="orange"
            />

            <Stat
              icon={ShieldCheck}
              label="Technical accuracy"
              value="Not assessed"
              trend="Human review needed"
              tone="green"
            />
          </div>

          <div className="two-col">
            <Card>
              <h3>Section completeness</h3>

              {sections.map((section, i) => {
                const missing =
                  validationDetails.missingSections.some(
                    item =>
                      String(item).toLowerCase() ===
                      section.toLowerCase()
                  );

                return (
                  <div className="check-row" key={section}>
                    <span>
                      {missing ? "○" : "✓"}　{section}
                    </span>

                    <span
                      className={`status ${
                        missing ? "warning" : "done"
                      }`}
                    >
                      {missing ? "Review" : "Present"}
                    </span>
                  </div>
                );
              })}
            </Card>

            <Card>
              <h3>
                {validationDetails.missingSections.length === 0
                  ? "All listed sections are present"
                  : `${validationDetails.missingSections.length} sections need attention`}
              </h3>

              <p className="muted">
                Check whether missing sections are required
                for your particular report.
              </p>

              {validationDetails.missingSections.length === 0 ? (
                <div className="attention">
                  <b>Section check completed</b>
                  <p>
                    The listed report sections were found by
                    the available section checks.
                  </p>
                </div>
              ) : (
                validationDetails.missingSections.map(
                  (section, index) => (
                    <div className="attention" key={String(section)}>
                      <b>
                        {String(index + 1).padStart(2, "0")}　
                        {section}
                      </b>
                      <p>
                        Review the report and add verified
                        information if this section is required.
                      </p>
                    </div>
                  )
                )
              )}

              <small className="muted">
                These checks examine section presence only.
                They do not prove technical correctness.
              </small>
            </Card>
          </div>

          <div className="form-footer">
            <Button onClick={() => go("AI Report Generation")}>
              ← Back to draft
            </Button>

            <Button
              primary
              onClick={() => go("Report Preview")}
            >
              Continue to preview <ArrowUpRight size={15} />
            </Button>
          </div>
        </>
      )}
    </>
  );

  // Report preview page
  const renderPreview = () => (
    <>
      <PageTitle
        title="Report Preview"
        subtitle="Review, edit and prepare your technical report."
      >
        <div className="title-actions">
          <Button onClick={() => downloadExport("docx")}>
            <Download size={15} /> Export DOCX
          </Button>

          <Button primary onClick={() => downloadExport("pdf")}>
            <Download size={15} /> Export PDF
          </Button>
        </div>
      </PageTitle>

      {notice && <p className="notice">{notice}</p>}

      <div className="preview-layout">
        <Card>
          <h3>Report outline</h3>

          {sections.map((section, i) => (
            <div className="outline" key={section}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {section}
            </div>
          ))}
        </Card>

        <Card className="editor">
          <div className="editor-toolbar">
            <span>Normal text⌄</span>
            <span>Inter⌄</span>
            <span>14⌄</span>
            <b>B</b>
            <i>I</i>
            <u>U</u>
          </div>

          <textarea
            value={
              reportText ||
              `# ${reportTitle}\n\nYour report preview will appear here. Create a report draft to populate this editor.`
            }
            onChange={e => setReportText(e.target.value)}
          />
        </Card>

        <Card>
          <h3>Document details</h3>

          <p className="muted tiny">Status</p>
          <b>Draft — review required</b>

          <p className="muted tiny">Format</p>
          <b>{reportType}</b>

          <p className="muted tiny">Workspace</p>
          <b>Guest User</b>

          <hr />

          <b>Source documents</b>
          <p className="muted tiny">{files.length} file(s) selected</p>

          <Button onClick={() => go("Report Validation")}>
            Review validation
          </Button>
        </Card>
      </div>
    </>
  );

  // Workflow simulator
  const renderSimulator = () => (
    <>
      <PageTitle
        title="Workflow Simulator"
        subtitle="Compare manual reporting with an AI-assisted workflow and estimate time savings."
      />

      <Card className="sim-setup">
        <b>Simulation setup</b>

        <select
          value={simReportType}
          onChange={e => {
            setSimReportType(e.target.value);
            setSimulation(null);
          }}
        >
          <option>Technical report</option>
          <option>Research report</option>
        </select>

        <select
          value={simDocuments}
          onChange={e => {
            setSimDocuments(e.target.value);
            setSimulation(null);
          }}
        >
          <option value="1">1 source document</option>
          <option value="3">3 source documents</option>
          <option value="5">5 source documents</option>
        </select>

        <select
          value={simComplexity}
          onChange={e => {
            setSimComplexity(e.target.value);
            setSimulation(null);
          }}
        >
          <option>Standard</option>
          <option>Low</option>
          <option>High</option>
        </select>

        <Button primary onClick={runSimulation}>
          <Play size={14} /> Run simulation
        </Button>
      </Card>

      {!simulation ? (
        <Card>
          <h3>Ready to simulate</h3>
          <p className="muted">
            Select the report type, number of documents and
            complexity, then run the simulation to calculate
            estimated time savings.
          </p>
        </Card>
      ) : (
        <>
          <div className="stats-grid">
            <Stat
              icon={Clock3}
              label="Manual workflow"
              value={`${simulation.manualTotal} min`}
              trend="Estimated"
            />

            <Stat
              icon={Zap}
              label="AI-assisted workflow"
              value={`${simulation.assistedTotal} min`}
              trend="Estimated"
              tone="blue"
            />

            <Stat
              icon={Clock3}
              label="Time saved per report"
              value={`${simulation.saved} min`}
              trend="Illustrative"
              tone="teal"
            />

            <Stat
              icon={ChartNoAxesColumn}
              label="Efficiency improvement"
              value={`${simulation.efficiency}%`}
              trend="Illustrative"
              tone="purple"
            />
          </div>

          <div className="two-col">
            <Card>
              <h3>Time by workflow stage</h3>

              {[
                "Document review",
                "Report drafting",
                "Validation",
                "Formatting & export"
              ].map((stage, index) => (
                <div className="bar-row" key={stage}>
                  <span>{stage}</span>

                  <div>
                    <i
                      style={{
                        width: `${
                          (simulation.manual[index] /
                            Math.max(...simulation.manual, 1)) *
                          100
                        }%`
                      }}
                    />

                    <i
                      style={{
                        width: `${
                          (simulation.assisted[index] /
                            Math.max(...simulation.manual, 1)) *
                          100
                        }%`
                      }}
                    />
                  </div>

                  <small>
                    {simulation.manual[index]} /{" "}
                    {simulation.assisted[index]} min
                  </small>
                </div>
              ))}
            </Card>

            <Card className="info-card">
              <h3>More time for technical work</h3>

              <strong className="big-blue">
                {simulation.efficiency}%
              </strong>

              <p>
                estimated reduction in documentation workflow time.
              </p>

              <small>
                Based on illustrative assumptions, not measured
                product usage.
              </small>
            </Card>
          </div>

          <Card>
            <h3>Workflow comparison</h3>

            <p className="muted tiny">
              {simulation.type} • {simulation.documentCount} source
              document(s) • {simulation.complexity} complexity
            </p>

            <table>
              <thead>
                <tr>
                  <th>Workflow</th>
                  <th>Document review</th>
                  <th>Drafting</th>
                  <th>Validation</th>
                  <th>Export</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>Manual</td>
                  {simulation.manual.map((time, i) => (
                    <td key={i}>{time} min</td>
                  ))}
                  <td>{simulation.manualTotal} min</td>
                </tr>

                <tr>
                  <td>AI-assisted</td>
                  {simulation.assisted.map((time, i) => (
                    <td key={i}>{time} min</td>
                  ))}
                  <td>{simulation.assistedTotal} min</td>
                </tr>
              </tbody>
            </table>

            <small className="muted">
              Illustrative estimates; not measured results.
              Actual time savings may vary.
            </small>
          </Card>
        </>
      )}
    </>
  );

  // Settings page
  const renderSettings = () => (
    <>
      <PageTitle
        title="Settings"
        subtitle="Personalize your workspace, reporting preferences and exports."
      />

      <div className="settings-tabs">
        <button className="active">Workspace</button>
        <button>Report defaults</button>
        <button>AI preferences</button>
        <button>Export settings</button>
      </div>

      <div className="two-col">
        <Card>
          <h3>Workspace preferences</h3>

          <div className="user-row">
            <UserCircle size={34} />
            <div>
              <b>Guest User</b>
              <small>Open-access workspace • No account required</small>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Display name</label>
              <input defaultValue="Guest User" />
            </div>

            <div>
              <label>Language</label>
              <select>
                <option>English (US)</option>
                <option>English (UK)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Default report format</label>
              <select>
                <option>Technical project report</option>
              </select>
            </div>

            <div>
              <label>Default export format</label>
              <select>
                <option>PDF</option>
                <option>DOCX</option>
              </select>
            </div>
          </div>

          <h3>Generation & validation</h3>

          {[
            "Automatically check missing sections",
            "Include source references",
            "Use concise writing"
          ].map((item, i) => (
            <label className="toggle-row" key={item}>
              {item}
              <input type="checkbox" defaultChecked={i !== 2} />
            </label>
          ))}

          <div className="form-footer">
            <Button
              onClick={() =>
                setNotice("Default settings restored for this session.")
              }
            >
              Reset to defaults
            </Button>

            <Button
              primary
              onClick={() =>
                setNotice("Settings saved for this session.")
              }
            >
              Save changes
            </Button>
          </div>

          {notice && <p className="notice">{notice}</p>}
        </Card>

        <div className="side-stack">
          <Card className="info-card">
            <h3>Designed for open access</h3>
            <p>
              Start reporting immediately. No sign-in,
              registration or account setup required.
            </p>
            <b>You're working as Guest User.</b>
          </Card>

          <Card>
            <h3>AI & data</h3>
            <b>Gemini</b>
            <p className="muted">Technical report generation</p>

            <div className="detail-line">
              <span>Model</span>
              <b>Gemini (backend configuration)</b>
            </div>

            <div className="detail-line">
              <span>Validation</span>
              <b>Section completeness checks</b>
            </div>

            <small className="muted">
              Always review AI-generated content before exporting
              or sharing.
            </small>
          </Card>
        </div>
      </div>
    </>
  );

  // Main application layout
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <FileText size={28} />
            <Sparkles size={13} />
          </div>

          <b>
            Report<span>IQ</span>
          </b>
        </div>

        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={page === name ? "selected" : ""}
              onClick={() => go(name)}
            >
              <Icon size={16} />
              {name}
            </button>
          ))}
        </nav>

        <div className="guest">
          <UserCircle size={26} />
          <span>Guest User</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search">
            <Search size={15} />
            <input placeholder="Search features..." />
          </div>

          <div className="top-icons">
            <Bell size={17} />
            <CircleHelp size={17} />
          </div>
        </header>

        <div className="content">
          {page === "Dashboard"
            ? renderDashboard()
            : page === "Create Report"
            ? renderCreate()
            : page === "Upload Documents"
            ? renderUpload()
            : page === "AI Report Generation"
            ? renderGeneration()
            : page === "Report Validation"
            ? renderValidation()
            : page === "Report Preview"
            ? renderPreview()
            : page === "Workflow Simulator"
            ? renderSimulator()
            : renderSettings()}
        </div>
      </main>
    </div>
  );
}
