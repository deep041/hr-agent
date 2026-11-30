import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Users,
  FileCheck2,
  Target,
  ArrowUpRight,
  Plus,
  Sparkles,
  ArrowRight,
  Clock3,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const statConfig = [
  {
    key: "totalJobDescriptions",
    title: "Job Descriptions",
    icon: BriefcaseBusiness,
    color: "bg-blue-50 text-blue-600",
    description: "Total created",
  },
  {
    key: "totalResumesAnalyzed",
    title: "Resumes Analyzed",
    icon: Users,
    color: "bg-violet-50 text-violet-600",
    description: "Total analyzed",
  },
  {
    key: "averageMatchScore",
    title: "Average Match Score",
    icon: FileCheck2,
    color: "bg-emerald-50 text-emerald-600",
    suffix: "%",
    description: "Across analyzed resumes",
  },
  {
    key: "strongMatches",
    title: "Strong Matches",
    icon: Target,
    color: "bg-amber-50 text-amber-600",
    description: "Recommended candidates",
  },
];

const statusStyles = {
  Shortlisted: "bg-emerald-50 text-emerald-700",
  Interview: "bg-blue-50 text-blue-700",
  "Under Review": "bg-amber-50 text-amber-700",
  New: "bg-slate-100 text-slate-600",
};

const initialDashboardData = {
  stats: {
    totalJobDescriptions: 0,
    totalResumesAnalyzed: 0,
    averageMatchScore: 0,
    strongMatches: 0,
  },
  chartData: [],
  recentCandidates: [],
  recentJobDescriptions: [],
};

function formatDate(date) {
  if (!date) return "Recently";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(
    initialDashboardData
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_BASE}/api/dashboard/stats`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load dashboard."
        );
      }

      setDashboardData({
        ...initialDashboardData,
        ...result.data,
        stats: {
          ...initialDashboardData.stats,
          ...result.data?.stats,
        },
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const {
    stats,
    chartData,
    recentCandidates,
    recentJobDescriptions,
  } = dashboardData;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, HR Admin 👋
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your recruitment today.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => navigate("/jobs")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Job Description
          </button>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="text-sm font-semibold text-red-700 hover:text-red-900"
          >
            Try again
          </button>
        </div>
      )}

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((stat) => {
          const Icon = stat.icon;
          const value = stats[stat.key] ?? 0;

          return (
            <div
              key={stat.key}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={18} className="text-slate-300" />
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {loading ? (
                  <span className="inline-block h-8 w-16 animate-pulse rounded bg-slate-100" />
                ) : (
                  `${value}${stat.suffix || ""}`
                )}
              </h2>

              <p className="mt-2 text-xs font-medium text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Chart and AI card */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                Recruitment Activity
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Resume analyses over the last seven days
              </p>
            </div>

            <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
              Last 7 days
            </span>
          </div>

          <div className="mt-6 h-64">
            {loading ? (
              <div className="flex h-full animate-pulse items-end gap-5 px-5 pb-6">
                {[35, 55, 40, 75, 50, 65, 45].map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-t-md bg-slate-100"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={26}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94A3B8", fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94A3B8", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "#F1F5F9" }}
                    formatter={(value) => [
                      value,
                      "Resumes analyzed",
                    ]}
                  />
                  <Bar
                    dataKey="candidates"
                    fill="#4F7DF3"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#4338CA] p-6 text-white">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/10" />

          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Sparkles size={23} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-blue-100">
              Your AI HR Assistant
            </p>

            <h2 className="mt-2 text-2xl font-bold leading-tight">
              Let AI handle the busywork.
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-blue-100">
              Create job descriptions, analyze resumes and discover
              the right candidates faster.
            </p>

            <button
              onClick={() => navigate("/assistant")}
              className="mt-7 flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Open AI Assistant
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Recent candidates */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Recent Candidates
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Latest resume analysis results
            </p>
          </div>

          <button
            onClick={() => navigate("/candidates")}
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View all <ArrowRight size={16} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Candidate</th>
                <th className="px-5 py-4">Applied Role</th>
                <th className="px-5 py-4">Experience</th>
                <th className="px-5 py-4">AI Match</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {!loading && recentCandidates.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center"
                  >
                    <Users
                      size={30}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No candidates yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Analyze resumes to see candidates here.
                    </p>
                    <button
                      onClick={() => navigate("/resume-matching")}
                      className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Analyze resumes
                    </button>
                  </td>
                </tr>
              )}

              {loading &&
                [1, 2, 3].map((item) => (
                  <tr key={item}>
                    <td colSpan={5} className="px-5 py-5">
                      <div className="h-8 animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                recentCandidates.map((candidate) => {
                  const initials = candidate.name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase();

                  return (
                    <tr
                      key={candidate.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">
                            {initials || "NA"}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {candidate.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {candidate.email ||
                                formatDate(candidate.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {candidate.role}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {candidate.experience}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-800">
                          {candidate.score}%
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[candidate.status] ||
                            statusStyles.New
                          }`}
                        >
                          {candidate.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent job descriptions */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-900">
              Recent Job Descriptions
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Your latest created job descriptions
            </p>
          </div>

          <button
            onClick={() => navigate("/jobs")}
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View all <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : recentJobDescriptions.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <BriefcaseBusiness
              size={30}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No job descriptions created
            </p>
            <button
              onClick={() => navigate("/jobs")}
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Create your first job description
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentJobDescriptions.map((job) => (
              <div
                key={job._id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BriefcaseBusiness size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {job.title || "Untitled position"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {job.details?.department || "Department not specified"}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-400">
                  {formatDate(job.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="flex items-center gap-2 text-xs text-slate-400">
        <Clock3 size={14} />
        Dashboard statistics are updated from your saved recruitment data.
      </p>
    </div>
  );
}