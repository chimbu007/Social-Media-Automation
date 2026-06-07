import { Navigate, Route, Routes } from "react-router-dom";
import { useStore } from "./data/store";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";

import AdminDashboard from "./pages/admin/AdminDashboard";
import Accounts from "./pages/admin/Accounts";
import Companies from "./pages/admin/Companies";
import Users from "./pages/admin/Users";
import Approvals from "./pages/admin/Approvals";
import Messages from "./pages/admin/Messages";

import ManagerDashboard from "./pages/manager/ManagerDashboard";
import CreatePost from "./pages/manager/CreatePost";
import Submissions from "./pages/manager/Submissions";

export default function App() {
  const { currentUser } = useStore();

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to={`/${currentUser.role}`} replace /> : <Login />}
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="companies" element={<Companies />} />
        <Route path="users" element={<Users />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="messages" element={<Messages />} />
      </Route>

      <Route
        path="/manager"
        element={
          <ProtectedRoute role="manager">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ManagerDashboard />} />
        <Route path="create" element={<CreatePost />} />
        <Route path="submissions" element={<Submissions />} />
      </Route>

      <Route path="*" element={<Navigate to={currentUser ? `/${currentUser.role}` : "/login"} replace />} />
    </Routes>
  );
}
