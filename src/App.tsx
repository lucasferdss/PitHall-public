import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { ActiveChampionshipProvider } from "@/contexts/ActiveChampionshipContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import { AppLayout } from "./components/layout/AppLayout";
import { AuthGuard } from "./components/auth/AuthGuard";
import { RequireActiveChampionship } from "./components/auth/RequireActiveChampionship";
import Home from "./pages/app/Home";
import StandingsPage from "./pages/app/StandingsPage";
import CreateChampionship from "./pages/app/CreateChampionship";
import JoinChampionship from "./pages/app/JoinChampionship";
import CalendarPage from "./pages/app/CalendarPage";
import DriversPage from "./pages/app/DriversPage";
import Profile from "./pages/app/Profile";
import InvitePage from "./pages/app/InvitePage";
import NotFound from "./pages/NotFound";
import RaceFormPage from "./pages/app/RaceFormPage";
import RaceResultsPage from "./pages/app/RaceResultsPage";
import DriverFormPage from "./pages/app/DriverFormPage";
import DriverTransferPage from "./pages/app/DriverTransferPage";
import Support from "./pages/app/Support";
import Accessibility from "./pages/app/Accessibility";
import AuthCallback from "@/pages/AuthCallback";

const queryClient = new QueryClient();

function AppContent() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/app" element={
        <AuthGuard>
          <AppLayout />
        </AuthGuard>
      }>
        <Route index element={<Home />} />
        <Route path="join" element={<JoinChampionship />} />
        <Route path="championships/new" element={<CreateChampionship />} />
        <Route path="profile" element={<Profile />} />
        <Route path="invite" element={<InvitePage />} />
        <Route path="support" element={<Support />} />
        <Route path="accessibility" element={<Accessibility />} />
        <Route path="standings" element={
          <RequireActiveChampionship>
            <StandingsPage />
          </RequireActiveChampionship>
        } />
        <Route path="calendar" element={
          <RequireActiveChampionship>
            <CalendarPage />
          </RequireActiveChampionship>
        } />
        <Route path="drivers" element={
          <RequireActiveChampionship>
            <DriversPage />
          </RequireActiveChampionship>
        } />
        <Route path="races/new" element={
          <RequireActiveChampionship>
            <RaceFormPage />
          </RequireActiveChampionship>
        } />
        <Route path="races/:id/edit" element={
          <RequireActiveChampionship>
            <RaceFormPage />
          </RequireActiveChampionship>
        } />
        <Route path="races/:id/results" element={
          <RequireActiveChampionship>
            <RaceResultsPage />
          </RequireActiveChampionship>
        } />
        <Route path="drivers/new" element={
          <RequireActiveChampionship>
            <DriverFormPage />
          </RequireActiveChampionship>
        } />
        <Route path="drivers/:id/edit" element={
          <RequireActiveChampionship>
            <DriverFormPage />
          </RequireActiveChampionship>
        } />
        <Route path="drivers/:id/transfer" element={
          <RequireActiveChampionship>
            <DriverTransferPage />
          </RequireActiveChampionship>
        } />
      </Route>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/app/championships" element={<Navigate to="/app" replace />} />
      <Route path="/app/championships/:id" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ActiveChampionshipProvider>
            <AppContent />
          </ActiveChampionshipProvider>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
