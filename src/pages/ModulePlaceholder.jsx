
import { useLocation } from "react-router-dom";
import { Sparkles, Construction } from "lucide-react";

const modules = {
  "/assistant": {
    title: "AI HR Assistant",
    description: "Your intelligent assistant for recruitment workflows.",
  },
  "/jobs": {
    title: "Job Descriptions",
    description: "Create, manage and organize your job descriptions.",
  },
  "/resumes": {
    title: "Resume Reviews",
    description: "Upload resumes and get AI-powered candidate insights.",
  },
  "/candidates": {
    title: "Candidate Management",
    description: "Manage your recruitment pipeline and candidate profiles.",
  },
  "/matching": {
    title: "Candidate Matching",
    description: "Find suitable candidates based on job requirements.",
  },
  "/interviews": {
    title: "Interview Preparation",
    description: "Generate interview questions and evaluation criteria.",
  },
  "/analytics": {
    title: "Recruitment Analytics",
    description: "Track recruitment performance and hiring insights.",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your workspace and preferences.",
  },
};

export default function ModulePlaceholder() {
  const { pathname } = useLocation();
  const module = modules[pathname] ?? modules["/assistant"];

  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
        <Construction size={34} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-slate-900">
        {module.title}
      </h1>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {module.description}
      </p>

      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700">
        <Sparkles size={15} />
        Coming in the next development milestone
      </div>
    </div>
  );
}
