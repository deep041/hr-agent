
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  BriefcaseBusiness,
  FileSearch,
  Users,
  GitCompareArrows,
  ClipboardList,
  ChartNoAxesCombined,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Job Descriptions", path: "/jobs", icon: BriefcaseBusiness },
  { label: "Resume Matching", path: "/resume-matching", icon: FileSearch },
  { label: "Interview Questions", path: "/interview-questions", icon: Users },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <Sparkles size={21} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                HireMind<span className="text-blue-600"> AI</span>
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[2px] text-slate-400">
                Intelligent HR
              </p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={19} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 hover:bg-slate-50"
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <div className="mt-4 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white">
            <Sparkles size={20} />
            <p className="mt-3 text-sm font-semibold">AI-powered hiring</p>
            <p className="mt-1 text-xs leading-relaxed text-blue-100">
              Simplify your recruitment workflow with intelligent automation.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
