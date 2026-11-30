
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Upload,
  FileText,
  File,
  X,
  Trash2,
  Search,
  Users,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Download,
  Eye,
  RefreshCw,
  BriefcaseBusiness,
  Target,
  Award,
  TrendingUp,
  ChevronDown,
  UserRound,
  Clock,
  Copy,
  Filter,
  ArrowUpDown,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const MAX_FILES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

const getErrorMessage = (data, fallback) =>
  data?.message || data?.error || fallback;

async function apiRequest(url, options = {}) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    credentials: "include",
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : {};

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "Something went wrong."));
  }

  return data;
}

function getJDText(job) {
  if (!job) return "";

  const sections = [
    job.title,
    job.summary,
    job.about,
    job.details?.department &&
      `Department: ${job.details.department}`,
    job.details?.experience &&
      `Experience: ${job.details.experience}`,
    job.details?.employmentType &&
      `Employment type: ${job.details.employmentType}`,
    job.details?.workMode &&
      `Work mode: ${job.details.workMode}`,
    job.details?.location &&
      `Location: ${job.details.location}`,
    job.details?.salary && `Salary: ${job.details.salary}`,
    job.education && `Education: ${job.education}`,
    job.responsibilities?.length &&
      `Responsibilities:\n${job.responsibilities.join("\n")}`,
    job.requirements?.length &&
      `Requirements:\n${job.requirements.join("\n")}`,
    job.preferredQualifications?.length &&
      `Preferred qualifications:\n${job.preferredQualifications.join("\n")}`,
    job.skills?.length &&
      `Required skills:\n${job.skills.join(", ")}`,
    job.preferredSkills?.length &&
      `Preferred skills:\n${job.preferredSkills.join(", ")}`,
    job.benefits?.length &&
      `Benefits:\n${job.benefits.join("\n")}`,
  ];

  return sections.filter(Boolean).join("\n\n");
}

function formatDate(date) {
  if (!date) return "Recently";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getScoreColor(score) {
  if (score >= 80) return "text-emerald-600 bg-emerald-50";
  if (score >= 60) return "text-amber-600 bg-amber-50";
  return "text-rose-600 bg-rose-50";
}

function getRecommendationColor(recommendation) {
  const value = recommendation?.toLowerCase();

  if (value === "strong") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (value === "moderate") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  return "bg-rose-50 text-rose-700 border-rose-200";
}

function normalizeCandidate(item) {
  return {
    ...item,
    review: item.review || {},
    fileName: item.fileName || item.fileNameOriginal || "Resume",
    duplicate: Boolean(item.duplicate),
  };
}

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>

      {description && (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
}

function CandidateCard({ candidate, onView }) {
  const review = candidate.review || {};

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <UserRound size={23} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-900">
              {review.candidateName || "Candidate"}
            </h3>

            <p className="mt-1 truncate text-sm text-slate-500">
              {review.currentRole || candidate.fileName}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {candidate.fileName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`rounded-xl px-3 py-2 text-center ${getScoreColor(
              Number(review.matchScore || 0)
            )}`}
          >
            <p className="text-xl font-bold">
              {review.matchScore ?? 0}%
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wide">
              Match
            </p>
          </div>

          <button
            onClick={() => onView(candidate)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye size={16} />
            Review
          </button>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
        {review.summary || "No summary available."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getRecommendationColor(
            review.recommendation
          )}`}
        >
          {review.recommendation || "Not rated"}
        </span>

        {candidate.duplicate && (
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            Duplicate reused
          </span>
        )}

        <span className="ml-auto text-xs text-slate-400">
          {formatDate(candidate.createdAt)}
        </span>
      </div>
    </div>
  );
}

function ReviewModal({ candidate, onClose }) {
  if (!candidate) return null;

  const review = candidate.review || {};

  const renderList = (title, items, color = "slate") => (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-slate-800">
        {title}
      </h4>

      {items?.length ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={`${title}-${index}`}
              className="flex gap-2 text-sm leading-6 text-slate-600"
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">No information available.</p>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Candidate Review
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {candidate.fileName}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {review.candidateName || "Candidate"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {review.currentRole || "Current role not available"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Experience: {review.totalExperience || "Not specified"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`rounded-xl px-4 py-3 text-center ${getScoreColor(
                  Number(review.matchScore || 0)
                )}`}
              >
                <p className="text-3xl font-bold">
                  {review.matchScore ?? 0}%
                </p>
                <p className="text-xs font-medium">Match score</p>
              </div>

              <span
                className={`rounded-full border px-3 py-2 text-xs font-semibold ${getRecommendationColor(
                  review.recommendation
                )}`}
              >
                {review.recommendation || "Not rated"}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <h4 className="mb-2 text-sm font-semibold text-slate-800">
              AI Summary
            </h4>
            <p className="text-sm leading-7 text-slate-600">
              {review.summary || "No summary available."}
            </p>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-slate-800">
              Relevant Experience
            </h4>
            <p className="text-sm leading-7 text-slate-600">
              {review.relevantExperience || "Not available."}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {renderList("Matched Skills", review.matchedSkills)}
            {renderList("Missing Skills", review.missingSkills)}
            {renderList("Strengths", review.strengths)}
            {renderList("Concerns", review.concerns)}
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
            <h4 className="mb-2 text-sm font-semibold text-indigo-900">
              Recommendation Reason
            </h4>
            <p className="text-sm leading-7 text-slate-700">
              {review.recommendationReason || "Not available."}
            </p>
          </div>

          <p className="text-xs leading-5 text-slate-400">
            AI-generated assessments are advisory. Review the original
            resume and evaluate candidates consistently before making
            hiring decisions.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ResumeMatching() {
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("analyze");
  const [files, setFiles] = useState([]);
  const [jobDescriptions, setJobDescriptions] = useState([]);
  const [selectedJD, setSelectedJD] = useState("");
  const [manualJD, setManualJD] = useState("");

  const [results, setResults] = useState([]);
  const [savedCandidates, setSavedCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [loadingJDs, setLoadingJDs] = useState(true);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [dragActive, setDragActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [recommendationFilter, setRecommendationFilter] =
    useState("All");
  const [sortOrder, setSortOrder] = useState("highest");

  const [notice, setNotice] = useState(null);

  const notify = (message, type = "success") => {
    setNotice({ message, type });
  };

  const activeJD = useMemo(
    () => jobDescriptions.find((job) => job._id === selectedJD),
    [jobDescriptions, selectedJD]
  );

  const jobDescriptionText = selectedJD
    ? getJDText(activeJD)
    : manualJD.trim();

  const filteredResults = useMemo(() => {
    let list = [...results];

    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();

      list = list.filter((item) => {
        const review = item.review || {};

        return [
          review.candidateName,
          review.currentRole,
          item.fileName,
          review.summary,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      });
    }

    if (recommendationFilter !== "All") {
      list = list.filter(
        (item) =>
          item.review?.recommendation?.toLowerCase() ===
          recommendationFilter.toLowerCase()
      );
    }

    list.sort((a, b) => {
      const scoreA = Number(a.review?.matchScore || 0);
      const scoreB = Number(b.review?.matchScore || 0);

      return sortOrder === "highest"
        ? scoreB - scoreA
        : scoreA - scoreB;
    });

    return list;
  }, [results, searchTerm, recommendationFilter, sortOrder]);

  const filteredSavedCandidates = useMemo(() => {
    let list = [...savedCandidates];

    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();

      list = list.filter((item) => {
        const review = item.review || {};

        return [
          review.candidateName,
          review.currentRole,
          item.fileName,
          item.jobDescription,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      });
    }

    if (recommendationFilter !== "All") {
      list = list.filter(
        (item) =>
          item.review?.recommendation?.toLowerCase() ===
          recommendationFilter.toLowerCase()
      );
    }

    list.sort((a, b) => {
      const scoreA = Number(a.review?.matchScore || 0);
      const scoreB = Number(b.review?.matchScore || 0);

      return sortOrder === "highest"
        ? scoreB - scoreA
        : scoreA - scoreB;
    });

    return list;
  }, [savedCandidates, searchTerm, recommendationFilter, sortOrder]);

  const loadJobDescriptions = async () => {
    setLoadingJDs(true);

    try {
      const response = await apiRequest("/api/job-descriptions");

      const jobs = (response.data || []).map((job) => ({
        ...job,
        _id: job._id || job.id,
      }));

      setJobDescriptions(jobs);
    } catch (error) {
      notify(error.message || "Could not load job descriptions.", "error");
    } finally {
      setLoadingJDs(false);
    }
  };

  const loadSavedCandidates = async () => {
    setLoadingSaved(true);

    try {
      const response = await apiRequest(
        "/api/resume-matching/saved"
      );

      setSavedCandidates(
        (response.data || []).map(normalizeCandidate)
      );
    } catch (error) {
      notify(error.message || "Could not load saved candidates.", "error");
    } finally {
      setLoadingSaved(false);
    }
  };

  useEffect(() => {
    loadJobDescriptions();
    loadSavedCandidates();
  }, []);

  const addFiles = (incomingFiles) => {
    const incoming = Array.from(incomingFiles || []);

    if (!incoming.length) return;

    const validFiles = [];
    const errors = [];

    for (const file of incoming) {
      const extension = `.${file.name.split(".").pop().toLowerCase()}`;
      const isAccepted =
        ACCEPTED_TYPES.includes(file.type) ||
        ACCEPTED_EXTENSIONS.includes(extension);

      if (!isAccepted) {
        errors.push(`${file.name}: Only PDF and DOCX files are supported.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File size must be 5 MB or less.`);
        continue;
      }

      const alreadyAdded = files.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified
      );

      if (alreadyAdded) {
        errors.push(`${file.name}: Already added to this upload.`);
        continue;
      }

      validFiles.push(file);
    }

    const remainingSlots = MAX_FILES - files.length;
    const accepted = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      errors.push(`You can upload a maximum of ${MAX_FILES} resumes.`);
    }

    if (accepted.length) {
      setFiles((previous) => [...previous, ...accepted]);
    }

    if (errors.length) {
      notify(errors.join(" "), "error");
    }
  };

  const removeFile = (index) => {
    setFiles((previous) => previous.filter((_, i) => i !== index));
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    addFiles(event.dataTransfer.files);
  };

  const handleAnalyze = async () => {
    if (!jobDescriptionText.trim()) {
      notify("Select a saved job description or enter one manually.", "error");
      return;
    }

    if (!files.length) {
      notify("Please upload at least one resume.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("jobDescription", jobDescriptionText);

    files.forEach((file) => {
      formData.append("resumes", file);
    });

    setAnalyzing(true);
    setResults([]);

    try {
      const response = await apiRequest(
        "/api/resume-matching/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      const normalizedResults = (response.results || []).map(
        normalizeCandidate
      );

      setResults(normalizedResults);
      setActiveTab("results");
      setFiles([]);

      await loadSavedCandidates();

      notify(
        `Analysis complete: ${response.analyzed ?? 0} new, ${
          response.duplicates ?? 0
        } duplicate(s), ${response.failed ?? 0} failed.`
      );
    } catch (error) {
      notify(error.message || "Resume analysis failed.", "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const exportCSV = (items) => {
    if (!items.length) {
      notify("No candidates available to export.", "error");
      return;
    }

    const headers = [
      "Candidate",
      "Current Role",
      "Experience",
      "Match Score",
      "Recommendation",
      "Matched Skills",
      "Missing Skills",
      "Resume File",
      "Date",
    ];

    const rows = items.map((item) => {
      const review = item.review || {};

      return [
        review.candidateName,
        review.currentRole,
        review.totalExperience,
        review.matchScore,
        review.recommendation,
        (review.matchedSkills || []).join("; "),
        (review.missingSkills || []).join("; "),
        item.fileName,
        formatDate(item.createdAt),
      ];
    });

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "hiremind-candidates.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const newAnalysisCount = results.filter(
    (item) => item.success && !item.duplicate
  ).length;

  const duplicateCount = results.filter(
    (item) => item.duplicate
  ).length;

  const failedCount = results.filter(
    (item) => !item.success
  ).length;

  const averageScore = results.length
    ? Math.round(
        results.reduce(
          (total, item) =>
            total + Number(item.review?.matchScore || 0),
          0
        ) / results.filter((item) => item.success).length || 0
      )
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
                <Users size={22} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Resume Matching
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Find the right candidates with AI-powered resume analysis.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              loadJobDescriptions();
              loadSavedCandidates();
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            Refresh data
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div
            className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
              notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <div className="flex items-start gap-2">
              {notice.type === "error" ? (
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              )}
              <span>{notice.message}</span>
            </div>

            <button
              onClick={() => setNotice(null)}
              className="shrink-0 opacity-70 hover:opacity-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab("analyze")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "analyze"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles size={17} />
              Analyze Resumes
            </span>
          </button>

          <button
            onClick={() => setActiveTab("results")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "results"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="flex items-center gap-2">
              <Target size={17} />
              Latest Results
              {results.length > 0 && (
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                  {results.length}
                </span>
              )}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("saved");
              loadSavedCandidates();
            }}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "saved"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="flex items-center gap-2">
              <Users size={17} />
              Saved Candidates
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {savedCandidates.length}
              </span>
            </span>
          </button>
        </div>

        {/* Analyze tab */}
        {activeTab === "analyze" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Job description */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                    <BriefcaseBusiness size={20} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Job Description
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Select a saved JD or enter a custom description.
                    </p>
                  </div>
                </div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select saved job description
                </label>

                <div className="relative">
                  <select
                    value={selectedJD}
                    onChange={(event) => setSelectedJD(event.target.value)}
                    disabled={loadingJDs}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">
                      {loadingJDs
                        ? "Loading job descriptions..."
                        : "Choose a saved job description"}
                    </option>

                    {jobDescriptions.map((job) => (
                      <option key={job._id} value={job._id}>
                        {job.title || "Untitled job description"}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                  />
                </div>

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs font-medium text-slate-400">
                    OR
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Enter job description manually
                </label>

                <textarea
                  value={manualJD}
                  onChange={(event) => {
                    setManualJD(event.target.value);
                    if (event.target.value.trim()) {
                      setSelectedJD("");
                    }
                  }}
                  disabled={Boolean(selectedJD)}
                  rows={7}
                  placeholder="Paste the job description here..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400"
                />

                {selectedJD && (
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
                    <span>
                      Using saved JD: {activeJD?.title || "Selected job"}
                    </span>

                    <button
                      onClick={() => setSelectedJD("")}
                      className="font-semibold hover:underline"
                    >
                      Change
                    </button>
                  </div>
                )}

                {!selectedJD && manualJD.trim() && (
                  <button
                    onClick={() => setManualJD("")}
                    className="mt-2 text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Clear manual description
                  </button>
                )}
              </section>

              {/* Resume upload */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                    <Upload size={20} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Upload Resumes
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Upload up to {MAX_FILES} PDF or DOCX files.
                    </p>
                  </div>
                </div>

                <div
                  onDragEnter={(event) => {
                    event.preventDefault();
                    setDragActive(true);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={(event) => {
                    event.preventDefault();
                    setDragActive(false);
                  }}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                    dragActive
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/40"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      addFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm">
                    <Upload size={25} />
                  </div>

                  <h3 className="mt-4 font-semibold text-slate-800">
                    Drag and drop resumes here
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    or{" "}
                    <span className="font-semibold text-indigo-600">
                      browse files
                    </span>
                  </p>

                  <p className="mt-3 text-xs text-slate-400">
                    PDF or DOCX · Maximum 5 MB per file
                  </p>
                </div>

                {files.length > 0 && (
                  <div className="mt-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-800">
                        Selected files ({files.length}/{MAX_FILES})
                      </h3>

                      <button
                        onClick={() => setFiles([])}
                        className="text-xs font-medium text-rose-600 hover:underline"
                      >
                        Remove all
                      </button>
                    </div>

                    <div className="space-y-2">
                      {files.map((file, index) => (
                        <div
                          key={`${file.name}-${file.lastModified}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
                              <FileText size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-800">
                                {file.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => removeFile(index)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remove ${file.name}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Analysis sidebar */}
            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      AI Analysis
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Ready to evaluate candidates?
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Job description</span>
                    <span className="font-medium text-slate-800">
                      {jobDescriptionText.trim() ? "Added" : "Required"}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Resumes selected</span>
                    <span className="font-medium text-slate-800">
                      {files.length}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Maximum files</span>
                    <span className="font-medium text-slate-800">
                      {MAX_FILES}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={
                    analyzing ||
                    !jobDescriptionText.trim() ||
                    files.length === 0
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {analyzing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Analyzing resumes...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Analyze Resumes
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                  Previously analyzed duplicate resumes for the same job
                  will reuse their saved AI results.
                </p>
              </section>

              <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
                <div className="flex items-center gap-2 text-indigo-700">
                  <Copy size={18} />
                  <h3 className="text-sm font-semibold">
                    Duplicate protection
                  </h3>
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  HireMind checks the actual file content. Uploading the
                  same resume again for the same job reuses its previous
                  analysis instead of spending another AI request.
                </p>
              </section>
            </div>
          </div>
        )}

        {/* Latest results */}
        {activeTab === "results" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total results"
                value={results.length}
                icon={Users}
                description="Files processed in latest batch"
              />

              <StatCard
                label="New analyses"
                value={newAnalysisCount}
                icon={Sparkles}
                description="New AI evaluations"
              />

              <StatCard
                label="Duplicates reused"
                value={duplicateCount}
                icon={Copy}
                description="No additional AI call"
              />

              <StatCard
                label="Average match"
                value={`${averageScore}%`}
                icon={TrendingUp}
                description={`${failedCount} failed file(s)`}
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Candidate Results
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review and compare your analyzed candidates.
                  </p>
                </div>

                <button
                  onClick={() => exportCSV(filteredResults.filter((item) => item.success))}
                  disabled={!filteredResults.some((item) => item.success)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <Download size={16} />
                  Export CSV
                </button>
              </div>

              <div className="mt-5 flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search candidates..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <select
                  value={recommendationFilter}
                  onChange={(event) =>
                    setRecommendationFilter(event.target.value)
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All recommendations</option>
                  <option value="Strong">Strong</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="highest">Highest match</option>
                  <option value="lowest">Lowest match</option>
                </select>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <FileText size={25} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">
                  No analysis results yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Upload resumes and run your first AI analysis.
                </p>
                <button
                  onClick={() => setActiveTab("analyze")}
                  className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Analyze resumes
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredResults.map((candidate, index) =>
                  candidate.success ? (
                    <CandidateCard
                      key={candidate.savedId || `${candidate.fileName}-${index}`}
                      candidate={candidate}
                      onView={setSelectedCandidate}
                    />
                  ) : (
                    <div
                      key={`${candidate.fileName}-${index}`}
                      className="rounded-xl border border-rose-200 bg-rose-50 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <AlertCircle
                          size={19}
                          className="mt-0.5 text-rose-600"
                        />
                        <div>
                          <p className="text-sm font-semibold text-rose-800">
                            {candidate.fileName}
                          </p>
                          <p className="mt-1 text-sm text-rose-700">
                            {candidate.error || "Could not analyze this resume."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                )}

                {filteredResults.length === 0 && (
                  <p className="py-10 text-center text-sm text-slate-500">
                    No candidates match your filters.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Saved candidates */}
        {activeTab === "saved" && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                label="Saved candidates"
                value={savedCandidates.length}
                icon={Users}
                description="Stored in your MongoDB account"
              />

              <StatCard
                label="Strong matches"
                value={
                  savedCandidates.filter(
                    (item) =>
                      item.review?.recommendation?.toLowerCase() === "strong"
                  ).length
                }
                icon={Award}
                description="Candidates rated Strong"
              />

              <StatCard
                label="Average match"
                value={
                  savedCandidates.length
                    ? `${Math.round(
                        savedCandidates.reduce(
                          (total, item) =>
                            total + Number(item.review?.matchScore || 0),
                          0
                        ) / savedCandidates.length
                      )}%`
                    : "0%"
                }
                icon={TrendingUp}
                description="Across saved analyses"
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Saved Candidates
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your previously analyzed resumes and AI evaluations.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={loadSavedCandidates}
                    disabled={loadingSaved}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={16}
                      className={loadingSaved ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>

                  <button
                    onClick={() => exportCSV(filteredSavedCandidates)}
                    disabled={!filteredSavedCandidates.length}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Download size={16} />
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search by candidate, role or filename..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <select
                  value={recommendationFilter}
                  onChange={(event) =>
                    setRecommendationFilter(event.target.value)
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="All">All recommendations</option>
                  <option value="Strong">Strong</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="highest">Highest match</option>
                  <option value="lowest">Lowest match</option>
                </select>
              </div>
            </div>

            {loadingSaved ? (
              <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-16">
                <Loader2 className="animate-spin text-indigo-600" size={28} />
              </div>
            ) : savedCandidates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <Users size={25} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">
                  No saved candidates yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Analyzed candidates will appear here automatically.
                </p>
                <button
                  onClick={() => setActiveTab("analyze")}
                  className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Analyze resumes
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSavedCandidates.map((candidate) => (
                  <CandidateCard
                    key={candidate._id}
                    candidate={candidate}
                    onView={setSelectedCandidate}
                  />
                ))}

                {filteredSavedCandidates.length === 0 && (
                  <p className="rounded-xl bg-white py-10 text-center text-sm text-slate-500">
                    No candidates match your filters.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="text-center text-xs text-slate-400">
          HireMind AI · Resume analysis is decision support, not a substitute
          for human hiring review.
        </div>
      </div>

      <ReviewModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
}
