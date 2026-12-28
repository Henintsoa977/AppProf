import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import ChaptersPage from './pages/ChaptersPage';
import ClassesPage from './pages/ClassesPage';
import DashboardPage from './pages/DashboardPage';
import GradesPage from './pages/GradesPage';
import ResultsPage from './pages/ResultsPage';
import StudentPage from './pages/StudentPage';
import StudentsPage from './pages/StudentsPage';
import SubjectsPage from './pages/SubjectsPage';
import SettingsPage from './pages/SettingsPage';
import SignupPage from './pages/SignupPage';

export default function App() {
  return (
    <Routes>
      <Route path="/connexion" element={<LoginPage />} />
      <Route path="/inscription" element={<SignupPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/eleves" element={<StudentsPage />} />
          <Route path="/eleves/:id" element={<StudentPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/matieres" element={<SubjectsPage />} />
          <Route path="/chapitres" element={<ChaptersPage />} />
          <Route path="/notes" element={<GradesPage />} />
          <Route path="/resultats" element={<ResultsPage />} />
          <Route path="/parametres" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
