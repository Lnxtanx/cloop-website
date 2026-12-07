import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./features/landing/Index";
import About from "./features/landing/About";
import Contact from "./features/landing/Contact";
import Privacy from "./features/landing/Privacy";
import Support from "./features/landing/Support";
import Terms from "./features/landing/Terms";

import Signup from "./features/auth/Signup";
import Dashboard from "./features/dashboard/Dashboard";
import Chapters from "./features/subjects/Chapters";
import Topics from "./features/subjects/Topics";
import TopicChat from "./features/chat/TopicChat";
import DemoLauncher from "./features/demo/DemoLauncher";
import Sessions from "./features/sessions/Sessions";
import Statistics from "./features/statistics/Statistics";
import Chat from "./features/chat/Chat";
import VoiceChat from "./features/chat/VoiceChat";
import AvatarTutor from "./features/avatar/AvatarTutor";
import Profile from "./features/profile/Profile";
import PracticeTest from "./features/practice/PracticeTest";
import PracticeDashboard from "./features/practice/PracticeDashboard";
import Notifications from "./features/notifications/Notifications";
import Feedback from "./features/feedback/Feedback";
import Billing from "./features/billing/Billing";
import AdminBilling from "./features/billing/AdminBilling";
import PublicCurriculumPage from "./features/curriculum/PublicCurriculumPage";
import NotFound from "./features/common/NotFound";

import { PracticeModeProvider } from "./contexts/PracticeModeContext";
import { SeoHead } from "./components/seo/SeoHead";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const PRIVATE_ROUTE_PREFIXES = [
  "/dashboard",
  "/chapters",
  "/topics",
  "/topic-chat",
  "/feedback",
  "/demo",
];

const PrivateRouteSeoGuard = () => {
  const { pathname } = useLocation();
  const isPrivate = PRIVATE_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!isPrivate) return null;

  return (
    <SeoHead
      title="Cloop Learning App"
      description="Personalized Socratic AI learning workspace on Cloop."
      canonicalPath={pathname}
      noindex
    />
  );
};

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <PracticeModeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <PrivateRouteSeoGuard />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/curriculum" element={<PublicCurriculumPage />} />
              <Route path="/curriculum/:boardSlug" element={<PublicCurriculumPage />} />
              <Route path="/curriculum/:boardSlug/:gradeSlug" element={<PublicCurriculumPage />} />
              <Route path="/curriculum/:boardSlug/:gradeSlug/:subjectSlug" element={<PublicCurriculumPage />} />
              <Route path="/curriculum/:boardSlug/:gradeSlug/:subjectSlug/:chapterSlug" element={<PublicCurriculumPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/support" element={<Support />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/practice" element={<PracticeDashboard />} />
              <Route path="/chapters" element={<Chapters />} />
              <Route path="/topics" element={<Topics />} />
              <Route path="/topic-chat" element={<TopicChat />} />
              <Route path="/demo" element={<DemoLauncher />} />
              <Route path="/demo/force" element={<DemoLauncher />} />
              <Route path="/dashboard/sessions" element={<Sessions />} />
              <Route path="/dashboard/statistics" element={<Statistics />} />
              <Route path="/dashboard/chat" element={<Chat />} />
              <Route path="/dashboard/voice-chat" element={<VoiceChat />} />
              <Route path="/dashboard/avatar" element={<AvatarTutor />} />
              <Route path="/dashboard/profile" element={<Profile />} />
              <Route path="/dashboard/billing" element={<Billing />} />
              <Route path="/dashboard/admin/billing" element={<AdminBilling />} />
              <Route path="/dashboard/test-your-self" element={<PracticeTest />} />
              <Route path="/dashboard/notifications" element={<Notifications />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </PracticeModeProvider>
    </QueryClientProvider>
  );
};

export default App;
