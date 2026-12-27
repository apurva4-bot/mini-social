import { Navigate, Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import SocialPage from "./pages/SocialPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SocialPage />} />
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/signup" element={<AuthPage key="signup" isSignup />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
