import React from 'react'
import ReactDOM from 'react-dom/client'
import { Navigate, createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/Utils/Contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import './App.css'

import AuthLayout from "@/Pages/Auth/AuthLayout";
import AdminLayout from "@/Pages/Admin/AdminLayout";
import ProtectedRoute from "@/Pages/Admin/Components/ProtectedRoute";

import Login from "@/Pages/Auth/Login/Login";
import Register from "@/Pages/Auth/Register/Register";
import Dashboard from "@/Pages/Admin/Dashboard/Dashboard";
import Mahasiswa from "@/Pages/Admin/Mahasiswa/Mahasiswa";
import MahasiswaDetail from "@/Pages/Admin/MahasiswaDetail/MahasiswaDetail";
import PageNotFound from "@/Pages/Error/PageNotFound";
import Users from "@/Pages/Admin/Users/Users";
import Dosen from "@/Pages/Admin/Dosen/Dosen";
import Matakuliah from "@/Pages/Admin/Matakuliah/Matakuliah";
import Kelas from "@/Pages/Admin/Kelas/Kelas";
import KRS from "@/Pages/Admin/KRS/KRS";

const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30 * 1000, retry: 1 } },
});

const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/login" replace />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },
    ],
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="dashboard" />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        element: <ProtectedRoute permission="users.page" />,
        children: [{ path: "users", element: <Users /> }],
      },
      {
        element: <ProtectedRoute permission="dosen.page" />,
        children: [{ path: "dosen", element: <Dosen /> }],
      },
      {
        element: <ProtectedRoute permission="matakuliah.page" />,
        children: [{ path: "matakuliah", element: <Matakuliah /> }],
      },
      {
        element: <ProtectedRoute permission="kelas.page" />,
        children: [{ path: "kelas", element: <Kelas /> }],
      },
      {
        element: <ProtectedRoute permission="krs.page" />,
        children: [{ path: "krs", element: <KRS /> }],
      },
      {
        path: "mahasiswa",
        children: [
          {
            index: true,
            element: <Mahasiswa />,
          },
          {
            path: ":id",
            element: <MahasiswaDetail />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <PageNotFound />,
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" />
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>
);