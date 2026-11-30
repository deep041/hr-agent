
import { useEffect, useState } from "react";
import {
  Sparkles,
  BriefcaseBusiness,
  MessageSquareText,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Check,
  FileText,
  Code2,
  Users,
  Brain,
  Target,
  X,
  AlertCircle,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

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
    throw new Error(
      data.message || data.error || "Something went wrong."
    );
  }

  return data;
}

function getJDText(job) {
  if (!job) return "";

  return [
    job.title,
    job.summary,
    job.about,
    job.details?.department &&
      `Department: ${job.details.department}`,
    job.details?.experience &&
      `Experience: ${job.details.experience}`,
    job.details?.employmentType &&
      `Employment type: ${job.details.employmentType}`,
    job.details?.location &&
      `Location: ${job.details.location}`,
    job.responsibilities?.length &&
      `Responsibilities:\n${job.responsibilities.join("\n")}`,
    job.requirements?.length &&
      `Requirements:\n${job.requirements.join("\n")}`,
    job.skills?.length &&
      `Required skills: ${job.skills.join(", ")}`,
    job.preferredSkills?.length &&
      `Preferred skills: ${job.preferredSkills.join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

const categoryOptions = [
  { value: "technical", label: "Technical", icon: Code2 },
  { value: "behavioral", label: "Behavioral", icon: Users },
  { value: "situational", label: "Situational", icon: Brain },
  { value: "role_specific", label: "Role Specific", icon: Target },
];

function QuestionCard({ question, index }) {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  const copyAnswer = async () => {
    const content = [
      `Question: ${question.question}`,
      `Answer: ${question.answer || ""}`,
      question.keyPoints?.length
        ? `Key Points: ${question.keyPoints.join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-indigo-200">
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
              {(question.category || "General").replace("_", " ")}
            </span>

            {question.difficulty && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
                {question.difficulty}
              </span>
            )}
          </div>

          <h3 className="font-semibold leading-7 text-slate-900">
            {question.question}
          </h3>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label={expanded ? "Collapse answer" : "Expand answer"}
        >
          {expanded ? (
            <ChevronUp size={19} />
          ) : (
            <ChevronDown size={19} />
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4 border-t border-slate-100 bg-slate-50/70 p-5">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold text-slate-800">
                Suggested Answer
              </h4>

              <button
                onClick={copyAnswer}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {question.answer || "No suggested answer available."}
            </p>
          </div>

          {question.keyPoints?.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-800">
                Key Evaluation Points
              </h4>

              <div className="flex flex-wrap gap-2">
                {question.keyPoints.map((point, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-700"
                  >
                    {point}
                  </span>
                ))}
              </div>
            </div>
          )}

          {question.followUp && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
              <p className="text-xs font-semibold text-amber-800">
                Follow-up Question
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                {question.followUp}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InterviewQuestions() {
  const [jobDescriptions, setJobDescriptions] = useState([]);
  const [selectedJD, setSelectedJD] = useState("");
  const [manualJD, setManualJD] = useState("");

  const [questionCount, setQuestionCount] = useState("15");
  const [difficulty, setDifficulty] = useState("mixed");
  const [selectedCategories, setSelectedCategories] = useState([
    "technical",
    "behavioral",
    "situational",
    "role_specific",
  ]);

  const [questions, setQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [loadingJDs, setLoadingJDs] = useState(true);
  const [notice, setNotice] = useState(null);

  const activeJD = jobDescriptions.find(
    (job) => job._id === selectedJD
  );

  const jobDescription = selectedJD
    ? getJDText(activeJD)
    : manualJD.trim();

  const notify = (message, type = "success") => {
    setNotice({ message, type });
  };

  const loadJobDescriptions = async () => {
    setLoadingJDs(true);

    try {
      const response = await apiRequest("/api/job-descriptions");

      setJobDescriptions(
        (response.data || []).map((job) => ({
          ...job,
          _id: job._id || job.id,
        }))
      );
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoadingJDs(false);
    }
  };

  useEffect(() => {
    loadJobDescriptions();
  }, []);

  const toggleCategory = (category) => {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
  };

  const generateQuestions = async () => {
    if (!jobDescription.trim()) {
      notify("Please select a job description or enter one manually.", "error");
      return;
    }

    if (!selectedCategories.length) {
      notify("Select at least one question category.", "error");
      return;
    }

    setGenerating(true);
    setQuestions([]);

    try {
      const response = await apiRequest(
        "/api/interview-questions/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jobDescription,
            jobTitle: activeJD?.title || "",
            questionCount: Number(questionCount),
            difficulty,
            categories: selectedCategories,
          }),
        }
      );

      const generated = response.data?.questions || response.questions || [];

      if (!generated.length) {
        throw new Error("No questions were returned. Please try again.");
      }

      setQuestions(generated);
      notify(`${generated.length} interview questions generated.`);
    } catch (error) {
      notify(error.message || "Failed to generate questions.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const exportQuestions = () => {
    if (!questions.length) return;

    const content = questions
      .map((item, index) => {
        return [
          `QUESTION ${index + 1}`,
          item.question,
          "",
          "SUGGESTED ANSWER",
          item.answer || "",
          "",
          "KEY EVALUATION POINTS",
          (item.keyPoints || []).map((point) => `- ${point}`).join("\n"),
          item.followUp ? `\nFOLLOW-UP QUESTION\n${item.followUp}` : "",
        ].join("\n");
      })
      .join("\n\n----------------------------------------\n\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "hiremind-interview-questions.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  const copyAll = async () => {
    const content = questions
      .map(
        (item, index) =>
          `${index + 1}. ${item.question}\n\nAnswer: ${item.answer || ""}`
      )
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(content);
      notify("All questions and answers copied.");
    } catch {
      notify("Unable to copy. Please try exporting instead.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-3 text-white">
              <MessageSquareText size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Interview Questions
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Generate role-specific interview questions and suggested answers with AI.
              </p>
            </div>
          </div>

          <button
            onClick={loadJobDescriptions}
            disabled={loadingJDs}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              size={16}
              className={loadingJDs ? "animate-spin" : ""}
            />
            Refresh job descriptions
          </button>
        </div>

        {/* Notification */}
        {notice && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
              notice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === "error" ? (
                <AlertCircle size={18} />
              ) : (
                <Check size={18} />
              )}
              {notice.message}
            </div>

            <button onClick={() => setNotice(null)}>
              <X size={17} />
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Configuration */}
          <div className="space-y-5 lg:col-span-1">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <BriefcaseBusiness size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Job Description
                  </h2>
                  <p className="text-xs text-slate-500">
                    Choose the role to prepare for
                  </p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Saved job descriptions
              </label>

              <div className="relative">
                <select
                  value={selectedJD}
                  onChange={(event) => setSelectedJD(event.target.value)}
                  disabled={loadingJDs}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 pr-9 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">
                    {loadingJDs
                      ? "Loading..."
                      : "Select a job description"}
                  </option>

                  {jobDescriptions.map((job) => (
                    <option key={job._id} value={job._id}>
                      {job.title || "Untitled job"}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                />
              </div>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">OR</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Paste job description
              </label>

              <textarea
                rows={7}
                value={manualJD}
                disabled={Boolean(selectedJD)}
                onChange={(event) => {
                  setManualJD(event.target.value);
                  if (event.target.value.trim()) setSelectedJD("");
                }}
                placeholder="Paste the job description here..."
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm leading-6 outline-none focus:border-indigo-500 disabled:bg-slate-50"
              />

              {selectedJD && (
                <button
                  onClick={() => setSelectedJD("")}
                  className="mt-2 text-xs font-medium text-indigo-600 hover:underline"
                >
                  Use a manual description instead
                </button>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold text-slate-900">
                Generation Settings
              </h2>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Number of questions
                </label>

                <select
                  value={questionCount}
                  onChange={(event) => setQuestionCount(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                  <option value="15">15 Questions</option>
                  <option value="20">20 Questions</option>
                  <option value="25">25 Questions</option>
                </select>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Difficulty level
                </label>

                <select
                  value={difficulty}
                  onChange={(event) => setDifficulty(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="mixed">Mixed difficulty</option>
                  <option value="easy">Beginner</option>
                  <option value="medium">Intermediate</option>
                  <option value="hard">Advanced</option>
                </select>
              </div>

              <div className="mt-5">
                <label className="mb-3 block text-sm font-medium text-slate-700">
                  Question categories
                </label>

                <div className="space-y-2">
                  {categoryOptions.map((category) => {
                    const Icon = category.icon;
                    const checked = selectedCategories.includes(
                      category.value
                    );

                    return (
                      <button
                        key={category.value}
                        onClick={() => toggleCategory(category.value)}
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-sm transition ${
                          checked
                            ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon size={17} />
                          {category.label}
                        </span>

                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                            checked
                              ? "border-indigo-600 bg-indigo-600 text-white"
                              : "border-slate-300"
                          }`}
                        >
                          {checked && <Check size={13} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={generateQuestions}
                disabled={generating || !jobDescription.trim()}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {generating ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate Questions
                  </>
                )}
              </button>
            </section>
          </div>

          {/* Generated questions */}
          <div className="space-y-5 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Generated Questions & Answers
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    AI-generated interview preparation based on your JD.
                  </p>
                </div>

                {questions.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={copyAll}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Copy size={16} />
                      Copy all
                    </button>

                    <button
                      onClick={exportQuestions}
                      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      <Download size={16} />
                      Export
                    </button>
                  </div>
                )}
              </div>

              {questions.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-indigo-50 p-3">
                    <p className="text-xs text-indigo-600">Total Questions</p>
                    <p className="mt-1 text-xl font-bold text-indigo-800">
                      {questions.length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-3">
                    <p className="text-xs text-emerald-600">With Answers</p>
                    <p className="mt-1 text-xl font-bold text-emerald-800">
                      {questions.filter((q) => q.answer).length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-violet-50 p-3">
                    <p className="text-xs text-violet-600">Categories</p>
                    <p className="mt-1 text-xl font-bold text-violet-800">
                      {new Set(questions.map((q) => q.category)).size}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {generating && (
              <div className="rounded-2xl border border-indigo-100 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Sparkles size={27} className="animate-pulse" />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                  Creating interview questions...
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Analyzing job requirements and preparing relevant answers.
                </p>

                <Loader2
                  size={22}
                  className="mx-auto mt-5 animate-spin text-indigo-600"
                />
              </div>
            )}

            {!generating && questions.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <MessageSquareText size={29} />
                </div>

                <h3 className="mt-5 font-semibold text-slate-900">
                  No questions generated yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Select a job description, configure your preferences, and
                  generate interview questions with suggested answers.
                </p>
              </div>
            )}

            {!generating && questions.length > 0 && (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <QuestionCard
                    key={question._id || index}
                    question={question}
                    index={index}
                  />
                ))}
              </div>
            )}

            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <div className="flex items-start gap-2">
                <FileText
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-700"
                />
                <p className="text-xs leading-5 text-amber-800">
                  Suggested answers are reference material for interviewers,
                  not mandatory scripts. Evaluate candidates based on their
                  actual knowledge, experience, and explanations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
