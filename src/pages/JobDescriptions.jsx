
import { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  BriefcaseBusiness,
  Plus,
  Trash2,
  Search,
  Save,
  RefreshCw,
  FileText,
  Pencil,
  Check,
  X,
  Loader2,
  MapPin,
  Clock,
  Building2,
  ArrowLeft,
  Download,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const initialForm = {
  jobTitle: "",
  department: "",
  experience: "",
  employmentType: "Full-time",
  workMode: "Hybrid",
  location: "",
  salary: "",
  vacancies: "1",
  education: "",
  skills: "",
  responsibilities: "",
  qualifications: "",
  companyDescription: "",
  benefits: "",
  tone: "Professional",
};

const sections = [
  { key: "summary", title: "Job Summary", type: "text" },
  { key: "about", title: "About the Role", type: "text" },
  { key: "responsibilities", title: "Responsibilities", type: "list" },
  { key: "requirements", title: "Requirements", type: "list" },
  {
    key: "preferredQualifications",
    title: "Preferred Qualifications",
    type: "list",
  },
  { key: "skills", title: "Required Skills", type: "list" },
  { key: "preferredSkills", title: "Preferred Skills", type: "list" },
  { key: "benefits", title: "Benefits", type: "list" },
];

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    return value.split("\n").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function getErrorMessage(error) {
  return error?.message || "Something went wrong. Please try again.";
}

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }

  return result;
}

function normalizeJob(job) {
  return {
    ...job,
    responsibilities: toArray(job.responsibilities),
    requirements: toArray(job.requirements),
    preferredQualifications: toArray(job.preferredQualifications),
    skills: toArray(job.skills),
    preferredSkills: toArray(job.preferredSkills),
    benefits: toArray(job.benefits),
    details: job.details || {},
    form: job.form || {},
  };
}

export default function JobDescriptions() {
  const [form, setForm] = useState(initialForm);

  const [generatedJD, setGeneratedJD] = useState(null);
  const [savedJobs, setSavedJobs] = useState([]);
  const [activeJobId, setActiveJobId] = useState(null);

  const [activeTab, setActiveTab] = useState("generate");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(true);

  const [editingSection, setEditingSection] = useState(null);
  const [sectionDraft, setSectionDraft] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  // Load saved job descriptions from MongoDB
  useEffect(() => {
    loadSavedJobDescriptions();
  }, []);

  const loadSavedJobDescriptions = async () => {
    try {
      setLoadingSaved(true);

      const result = await apiRequest("/api/job-descriptions");

      setSavedJobs((result.data || []).map(normalizeJob));
    } catch (error) {
      showNotice(getErrorMessage(error), "error");
    } finally {
      setLoadingSaved(false);
    }
  };

  const showNotice = (message, type = "success") => {
    setNotice(message);
    setNoticeType(type);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleGenerate = async (event) => {
    event.preventDefault();

    if (!form.jobTitle.trim()) {
      showNotice("Please enter a job title.", "error");
      return;
    }

    setGenerating(true);
    setGeneratedJD(null);
    setActiveJobId(null);

    try {
      const result = await apiRequest(
        "/api/job-descriptions/generate",
        {
          method: "POST",
          body: JSON.stringify(form),
        }
      );

      if (!result.data) {
        throw new Error("The AI API returned an empty response.");
      }

      const generated = normalizeJob({
        ...result.data,
        details: {
          department: form.department,
          experience: form.experience,
          employmentType: form.employmentType,
          workMode: form.workMode,
          location: form.location,
          salary: form.salary,
          vacancies: form.vacancies,
          ...(result.data.details || {}),
        },
        form,
      });

      setGeneratedJD(generated);
      showNotice("Job description generated successfully.");
    } catch (error) {
      showNotice(getErrorMessage(error), "error");
    } finally {
      setGenerating(false);
    }
  };

  // Save generated JD to MongoDB
  const handleSave = async () => {
    if (!generatedJD) return;

    setSaving(true);

    try {
      const payload = {
        ...generatedJD,
        title: generatedJD.title || form.jobTitle,
        form,
      };

      const result = await apiRequest("/api/job-descriptions", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const savedJob = normalizeJob(result.data);

      setSavedJobs((previous) => [
        savedJob,
        ...previous.filter((item) => item._id !== savedJob._id),
      ]);

      setGeneratedJD(savedJob);
      setActiveJobId(savedJob._id);

      showNotice("Job description saved to MongoDB.");
    } catch (error) {
      showNotice(getErrorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  // Delete JD from MongoDB
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job description?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/api/job-descriptions/${id}`, {
        method: "DELETE",
      });

      setSavedJobs((previous) =>
        previous.filter((job) => job._id !== id)
      );

      if (activeJobId === id) {
        setActiveJobId(null);
        setGeneratedJD(null);
      }

      showNotice("Job description deleted successfully.");
    } catch (error) {
      showNotice(getErrorMessage(error), "error");
    }
  };

  const handleOpenSavedJob = (job) => {
    const normalized = normalizeJob(job);

    setGeneratedJD(normalized);
    setActiveJobId(normalized._id);
    setForm({
      ...initialForm,
      ...normalized.form,
      jobTitle: normalized.title || normalized.form?.jobTitle || "",
      department: normalized.details?.department || "",
      experience: normalized.details?.experience || "",
      employmentType: normalized.details?.employmentType || "Full-time",
      workMode: normalized.details?.workMode || "Hybrid",
      location: normalized.details?.location || "",
      salary: normalized.details?.salary || "",
      vacancies: String(normalized.details?.vacancies || "1"),
    });

    setActiveTab("generate");
    setEditingSection(null);
  };

  const startEditing = (section) => {
    const value = generatedJD?.[section.key];

    setEditingSection(section.key);

    setSectionDraft(
      section.type === "list"
        ? toArray(value).join("\n")
        : value || ""
    );
  };

  const saveSectionEdit = () => {
    if (!editingSection || !generatedJD) return;

    const section = sections.find(
      (item) => item.key === editingSection
    );

    const value =
      section?.type === "list"
        ? toArray(sectionDraft)
        : sectionDraft;

    setGeneratedJD((previous) => ({
      ...previous,
      [editingSection]: value,
    }));

    setEditingSection(null);
    setSectionDraft("");
    showNotice("Section updated. Save the JD to store your changes.");
  };

  const handleNewJD = () => {
    setForm(initialForm);
    setGeneratedJD(null);
    setActiveJobId(null);
    setEditingSection(null);
    setActiveTab("generate");
  };

  const filteredJobs = useMemo(() => {
    return savedJobs.filter((job) => {
      const search = searchTerm.toLowerCase();

      return (
        (job.title || "").toLowerCase().includes(search) ||
        (job.details?.department || "").toLowerCase().includes(search) ||
        (job.details?.location || "").toLowerCase().includes(search)
      );
    });
  }, [savedJobs, searchTerm]);

  const exportJD = () => {
    if (!generatedJD) return;

    const content = [
      generatedJD.title || form.jobTitle,
      "",
      ...sections.flatMap((section) => {
        const value = generatedJD[section.key];

        if (!value || (Array.isArray(value) && !value.length)) {
          return [];
        }

        return [
          section.title,
          section.type === "list"
            ? toArray(value).map((item) => `• ${item}`).join("\n")
            : value,
          "",
        ];
      }),
      "Job Details",
      `Department: ${generatedJD.details?.department || ""}`,
      `Experience: ${generatedJD.details?.experience || ""}`,
      `Employment Type: ${generatedJD.details?.employmentType || ""}`,
      `Work Mode: ${generatedJD.details?.workMode || ""}`,
      `Location: ${generatedJD.details?.location || ""}`,
      `Salary: ${generatedJD.details?.salary || ""}`,
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${(generatedJD.title || "job-description")
      .replace(/[^a-z0-9]/gi, "-")
      .toLowerCase()}.txt`;

    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-indigo-600">
            <Sparkles size={18} />
            <span className="text-sm font-semibold">
              AI RECRUITMENT TOOLS
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Job Descriptions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create professional job descriptions with AI and manage
            your saved positions.
          </p>
        </div>

        <button
          onClick={handleNewJD}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={17} />
          New Job Description
        </button>
      </div>

      {/* Notification */}
      {notice && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            noticeType === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          <span>{notice}</span>

          <button
            onClick={() => setNotice("")}
            className="ml-3"
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("generate")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "generate"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <span className="flex items-center gap-2">
            <Sparkles size={16} />
            Generate JD
          </span>
        </button>

        <button
          onClick={() => setActiveTab("saved")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "saved"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <span className="flex items-center gap-2">
            <FileText size={16} />
            Saved Job Descriptions
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {savedJobs.length}
            </span>
          </span>
        </button>
      </div>

      {/* Generate tab */}
      {activeTab === "generate" && (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
          {/* Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BriefcaseBusiness size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Job Information
                </h2>
                <p className="text-xs text-slate-500">
                  Enter the details of the position.
                </p>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Job Title *
                </label>

                <input
                  name="jobTitle"
                  value={form.jobTitle}
                  onChange={handleFormChange}
                  placeholder="e.g. Senior Angular Developer"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Department
                  </label>
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleFormChange}
                    placeholder="Engineering"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Experience
                  </label>
                  <input
                    name="experience"
                    value={form.experience}
                    onChange={handleFormChange}
                    placeholder="3-5 years"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Employment Type
                  </label>
                  <select
                    name="employmentType"
                    value={form.employmentType}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                    <option>Freelance</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Work Mode
                  </label>
                  <select
                    name="workMode"
                    value={form.workMode}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option>Hybrid</option>
                    <option>Remote</option>
                    <option>On-site</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    <MapPin size={14} className="mr-1 inline" />
                    Location
                  </label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleFormChange}
                    placeholder="e.g. Ahmedabad, India"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Salary Range
                  </label>
                  <input
                    name="salary"
                    value={form.salary}
                    onChange={handleFormChange}
                    placeholder="e.g. ₹8-12 LPA"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Number of Vacancies
                  </label>
                  <input
                    name="vacancies"
                    type="number"
                    min="1"
                    value={form.vacancies}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Writing Tone
                  </label>
                  <select
                    name="tone"
                    value={form.tone}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option>Professional</option>
                    <option>Friendly</option>
                    <option>Corporate</option>
                    <option>Technical</option>
                    <option>Creative</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Education Requirements
                </label>
                <input
                  name="education"
                  value={form.education}
                  onChange={handleFormChange}
                  placeholder="e.g. Bachelor's degree in Computer Science"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Required Skills
                </label>
                <textarea
                  name="skills"
                  value={form.skills}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Angular, TypeScript, JavaScript, RxJS..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Responsibilities
                </label>
                <textarea
                  name="responsibilities"
                  value={form.responsibilities}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Describe the main responsibilities..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Qualifications
                </label>
                <textarea
                  name="qualifications"
                  value={form.qualifications}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Describe required qualifications..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Company Description
                </label>
                <textarea
                  name="companyDescription"
                  value={form.companyDescription}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Tell candidates about your company..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Benefits
                </label>
                <textarea
                  name="benefits"
                  value={form.benefits}
                  onChange={handleFormChange}
                  rows={2}
                  placeholder="Health insurance, paid leave, flexible hours..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={generating}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generating ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Generating Job Description...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate with AI
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Generated preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <FileText size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Generated Job Description
                  </h2>
                  <p className="text-xs text-slate-500">
                    Review and edit your AI-generated content.
                  </p>
                </div>
              </div>

              {generatedJD && (
                <button
                  onClick={exportJD}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Download size={15} />
                  Export
                </button>
              )}
            </div>

            {!generatedJD ? (
              <div className="flex min-h-[480px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                  <Sparkles size={28} />
                </div>

                <h3 className="mt-5 font-semibold text-slate-800">
                  Your job description will appear here
                </h3>

                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                  Complete the job information and click Generate with AI
                  to create a professional job description.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    Job Position
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    {generatedJD.title || form.jobTitle}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                    {generatedJD.details?.department && (
                      <span className="flex items-center gap-1">
                        <Building2 size={14} />
                        {generatedJD.details.department}
                      </span>
                    )}

                    {generatedJD.details?.experience && (
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {generatedJD.details.experience}
                      </span>
                    )}

                    {generatedJD.details?.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {generatedJD.details.location}
                      </span>
                    )}
                  </div>
                </div>

                {sections.map((section) => {
                  const value = generatedJD[section.key];

                  if (
                    !value ||
                    (Array.isArray(value) && value.length === 0)
                  ) {
                    return null;
                  }

                  return (
                    <div
                      key={section.key}
                      className="rounded-xl border border-slate-100 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-slate-900">
                          {section.title}
                        </h4>

                        <button
                          onClick={() => startEditing(section)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit section"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>

                      {editingSection === section.key ? (
                        <div className="space-y-3">
                          <textarea
                            value={sectionDraft}
                            onChange={(e) =>
                              setSectionDraft(e.target.value)
                            }
                            rows={5}
                            className="w-full rounded-lg border border-indigo-200 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10"
                          />

                          <div className="flex gap-2">
                            <button
                              onClick={saveSectionEdit}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                            >
                              <Check size={14} />
                              Apply
                            </button>

                            <button
                              onClick={() => setEditingSection(null)}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>

                          <p className="text-xs text-slate-400">
                            For list sections, enter one item per line.
                          </p>
                        </div>
                      ) : section.type === "list" ? (
                        <ul className="space-y-2">
                          {toArray(value).map((item, index) => (
                            <li
                              key={`${section.key}-${index}`}
                              className="flex gap-2 text-sm leading-6 text-slate-600"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                          {value}
                        </p>
                      )}
                    </div>
                  );
                })}

                <div className="rounded-xl border border-slate-100 p-4">
                  <h4 className="mb-3 font-semibold text-slate-900">
                    Additional Job Details
                  </h4>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {[
                      ["Employment Type", generatedJD.details?.employmentType],
                      ["Work Mode", generatedJD.details?.workMode],
                      ["Salary", generatedJD.details?.salary],
                      ["Vacancies", generatedJD.details?.vacancies],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="mt-1 font-medium text-slate-700">
                          {value || "Not specified"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                  <button
                    onClick={handleSave}
                    disabled={saving || Boolean(activeJobId)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    {activeJobId
                      ? "Already Saved"
                      : saving
                      ? "Saving..."
                      : "Save to MongoDB"}
                  </button>

                  <button
                    onClick={() => {
                      setGeneratedJD(null);
                      setActiveJobId(null);
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RefreshCw size={16} />
                    Clear Preview
                  </button>
                </div>

                {activeJobId && (
                  <p className="text-center text-xs text-emerald-600">
                    <Check size={13} className="mr-1 inline" />
                    This job description is saved in your MongoDB account.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Saved jobs tab */}
      {activeTab === "saved" && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Saved Job Descriptions
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your job descriptions saved in MongoDB.
              </p>
            </div>

            <button
              onClick={loadSavedJobDescriptions}
              disabled={loadingSaved}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loadingSaved ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by job title, department or location..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {loadingSaved ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-indigo-600" size={28} />
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FileText size={25} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                {searchTerm
                  ? "No matching job descriptions"
                  : "No saved job descriptions yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {searchTerm
                  ? "Try another search term."
                  : "Generate a job description and save it to MongoDB. It will appear here."}
              </p>

              {!searchTerm && (
                <button
                  onClick={handleNewJD}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={16} />
                  Create Job Description
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredJobs.map((job) => (
                <div
                  key={job._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <BriefcaseBusiness size={20} />
                    </div>

                    <button
                      onClick={() => handleDelete(job._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete job description"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <h3 className="mt-4 line-clamp-2 font-semibold text-slate-900">
                    {job.title || "Untitled Job"}
                  </h3>

                  <div className="mt-3 space-y-2 text-xs text-slate-500">
                    {job.details?.department && (
                      <p className="flex items-center gap-2">
                        <Building2 size={14} />
                        {job.details.department}
                      </p>
                    )}

                    {job.details?.location && (
                      <p className="flex items-center gap-2">
                        <MapPin size={14} />
                        {job.details.location}
                      </p>
                    )}

                    {job.details?.experience && (
                      <p className="flex items-center gap-2">
                        <Clock size={14} />
                        {job.details.experience}
                      </p>
                    )}
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                    {job.summary || job.about || "No summary available."}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-400">
                      {job.createdAt
                        ? new Date(job.createdAt).toLocaleDateString()
                        : "Saved"}
                    </span>

                    <button
                      onClick={() => handleOpenSavedJob(job)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      View Details
                      <ArrowLeft className="rotate-180" size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
