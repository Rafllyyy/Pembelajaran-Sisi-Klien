import { Navigate, Outlet } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const ProtectedRoute = ({ permission, children }) => {
    const { user } = useAuthStateContext();

    if (!user) return <Navigate to="/login" replace />;

    // tidak diarahkan ke dashboard supaya tidak looping untuk user tanpa dashboard.page
    if (permission && !user.permission?.includes(permission)) {
        return (
            <div className="text-center py-10">
                <h2 className="text-2xl font-bold">403</h2>
                <p className="text-gray-600">Kamu tidak punya akses ke halaman ini.</p>
            </div>
        );
    }

    // dipakai sebagai wrapper -> render children, dipakai sebagai route -> render Outlet
    return children ?? <Outlet />;
};

export default ProtectedRoute;