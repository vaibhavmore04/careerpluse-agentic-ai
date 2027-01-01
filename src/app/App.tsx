import { CertificateVerificationPage } from '@/features/profile/CertificateVerificationPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider, PreviewLessonBoundary } from '@/services/learningStore';
import { AppShell } from '@/components/layout/AppShell';
import { LandingPage } from '@/features/landing/LandingPage';
import { RoadmapPage } from '@/features/roadmap/RoadmapPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LessonWorkspacePage } from '@/features/lesson-workspace/LessonWorkspacePage';
import { AIWorkbenchPage } from '@/features/workbenches/AIWorkbenchPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LearningProvider>
          <BrowserRouter>
            <AppShell>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/roadmap" element={<RoadmapPage />} />
                <Route path="/verify/:certificateId?" element={<CertificateVerificationPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/learn" element={import.meta.env.DEV ? <PreviewLessonBoundary><LessonWorkspacePage initialView="hub" /></PreviewLessonBoundary> : <LessonWorkspacePage initialView="hub" />} />
                <Route path="/learn/:moduleId/:lessonId" element={import.meta.env.DEV ? <PreviewLessonBoundary><LessonWorkspacePage /></PreviewLessonBoundary> : <LessonWorkspacePage />} />
                <Route path="/workbench" element={<AIWorkbenchPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </BrowserRouter>
        </LearningProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
