import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Packages from "./pages/Packages";
import Dashboard from "./pages/DashboardNew";
import { Onboarding } from "./pages/Onboarding";
import { Rules } from "./pages/Rules";
import { Reports } from "./pages/Reports";
import { Publish } from "./pages/Publish";
import { Layout } from "./components/Layout";
import Teachers from "./pages/Teachers";
import Classes from "./pages/Classes";
import Rooms from "./pages/Rooms";
import Subjects from "./pages/Subjects";
import Constraints from "./pages/Constraints";
import Generate from "./pages/GenerateEnhanced";
import Timetable from "./pages/TimetableEditorFull";
import Export from "./pages/Export";
import TeachingWorkload from "./pages/TeachingWorkload";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/packages" element={<ProtectedRoute><Packages /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/onboarding" element={<ProtectedRoute><Layout><Onboarding /></Layout></ProtectedRoute>} />
          <Route path="/classes" element={<ProtectedRoute><Layout><Classes /></Layout></ProtectedRoute>} />
          <Route path="/teachers" element={<ProtectedRoute><Layout><Teachers /></Layout></ProtectedRoute>} />
          <Route path="/subjects" element={<ProtectedRoute><Layout><Subjects /></Layout></ProtectedRoute>} />
          <Route path="/rooms" element={<ProtectedRoute><Layout><Rooms /></Layout></ProtectedRoute>} />
          <Route path="/rules" element={<ProtectedRoute><Layout><Rules /></Layout></ProtectedRoute>} />
          <Route path="/timetable" element={<ProtectedRoute><Layout><Timetable /></Layout></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>} />
          <Route path="/publish" element={<ProtectedRoute><Layout><Publish /></Layout></ProtectedRoute>} />
          <Route path="/constraints" element={<ProtectedRoute><Layout><Constraints /></Layout></ProtectedRoute>} />
          <Route path="/generate" element={<ProtectedRoute><Layout><Generate /></Layout></ProtectedRoute>} />
          <Route path="/export" element={<ProtectedRoute><Layout><Export /></Layout></ProtectedRoute>} />
          <Route path="/workload" element={<ProtectedRoute><Layout><TeachingWorkload /></Layout></ProtectedRoute>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
