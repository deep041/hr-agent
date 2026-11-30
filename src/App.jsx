import { useState } from 'react';
import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import ModulePlaceholder from "./pages/ModulePlaceholder";
import JobDescriptions from "./pages/JobDescriptions";
import ResumeMatching from "./pages/ResumeMatching";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import InterviewQuestions from "./pages/InterviewQuestions";
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* <Route element={<ProtectedRoute />}> */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
    
            <Route path="/jobs" element={<JobDescriptions />} />
            <Route path="/resume-matching" element={<ResumeMatching />} />
            <Route path="/interview-questions" element={<InterviewQuestions />} />
    
            <Route path="*" element={<Dashboard />} />
          </Route>
        {/* </Route> */}
    </Routes>
  )
}

export default App
