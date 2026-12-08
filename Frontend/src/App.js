import { BrowserRouter, Routes, Route, Navigate, Outlet} from "react-router-dom";
import { AuthProvider, useAuth } from "./Context/AuthContext";

// Image
import Image from "./Images/Linka.png";

//Sidebars Layouts
import Sidebar, { SidebarItem } from "./Components/Sidebar.jsx";

//Pages
import Form from "./Components/Form";
import Login from "./Components/Login";
import AssignRolesPage from "./pages/AssignRolesPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import DashboardAdmin from "./pages/DashboardAdmin.jsx";
import DashboardSuperAdmin from "./pages/DashboardSuperAdmin.jsx";
import Department from "./pages/Department.jsx";
import Employee from "./pages/Employee.jsx";
import LeaveAdmin from "./pages/LeaveAdmin.jsx";
import Leaves from "./pages/Leaves.jsx";
import LeaveSuper from "./pages/LeaveSuper.jsx";
import MarkAttendance from "./pages/MarkAttendance.jsx";
import Profile from "./pages/Profile.jsx";
import ProfileAdmin from "./pages/ProfileAdmin.jsx";
import ProfileSuper from "./pages/ProfileSuper.jsx";
import SignOut from "./pages/SignOut.jsx";

// Icons
import { MdAssignmentAdd, MdDashboardCustomize } from "react-icons/md";
import { RiProfileFill } from "react-icons/ri";
import { LuNotebookPen } from "react-icons/lu";
import { FcLeave, FcDepartment  } from "react-icons/fc";
import { IoLogOut } from "react-icons/io5";
import { GrUserWorker } from "react-icons/gr";

function App() // This my app function where i will be rendering my functions
{ 
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
            {/* Public Routes */}
            <Route path="/register" element={<PublicRoute> <Form /> </PublicRoute>} />
            <Route path="/login" element={<PublicRoute> <Login /> </PublicRoute>} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
            <Route path="/" element={<RoleBasedRedirect />} />

            {/* Super Admin */}
            <Route path="/super-admin/*" element={<RoleLayout role="super-admin" />}/>

            {/* Admin */}
            <Route path="/admin/*" element={<RoleLayout role="admin" />} />
          
            {/* Employee */}
            <Route path="/employee/*" element={<RoleLayout role="employee"/>} />
            </Route>

          {/* Catch All */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function PublicRoute({ children }) 
{
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
}

// Protected Route Wrapper
function ProtectedRoute() 
{
  const { user, loading } = useAuth();
  if (loading) 
  {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function RoleBasedRedirect() 
{
  const { user } = useAuth();

  //console.log("RoleBasedRedirect - Current user:", user); // temporary code

  if (!user) return <Navigate to="/login" replace />;

  const map = 
  {
    "super-admin": "/super-admin",
    "admin": "/admin",
    "employee": "/employee",
  };

  const target = map[user.role] || "/login";
  //console.log("Redirecting to:", target);
  return <Navigate to={target} replace />;
}

// Layouts
function RoleLayout({ role }) 
{
  const { user } = useAuth();

  if (user?.role !== role) 
  {
    return <Navigate to="/login" replace />;
  }

  const menuConfig = 
  {
    "super-admin": 
    [
      { icon: <MdDashboardCustomize size={20} />, text: "Dashboard", to: "/super-admin" },
      { icon: <FcDepartment size={20} />, text: "Department", to: "/super-admin/department" },
      { icon: <MdAssignmentAdd size={20} />, text: "Assign Roles", to: "/super-admin/assign-roles" },
      { icon: <GrUserWorker size={20} />, text: "Employee", to: "/super-admin/employee" },
      { icon: <FcLeave size={20} />, text: "Leave - Plea", to: "/super-admin/leaves" },
      { icon: <RiProfileFill size={20} />, text: "Profile", to: "/super-admin/profile" },
      { icon: <IoLogOut size={20} />, text: "Sign Out", to: "/super-admin/signout", isLogout: true },
    ],

    "admin": 
    [
      { icon: <MdDashboardCustomize size={20} />, text: "Dashboard", to: "/admin" },
      { icon: <GrUserWorker size={20} />, text: "Employee", to: "/admin/employee" },
      { icon: <LuNotebookPen size={20} />, text: "Mark Attendance", to: "/admin/attendance" },
      { icon: <FcLeave size={20} />, text: "Apply - Leave", to: "/admin/applyleaves" },
      { icon: <FcLeave size={20} />, text: "Leave - Plea", to: "/admin/leaves" },
      { icon: <RiProfileFill size={20} />, text: "Profile", to: "/admin/profile" },
      { icon: <IoLogOut size={20} />, text: "Sign Out", to: "/admin/signout", isLogout: true },
    ],

    "employee": 
    [
      { icon: <MdDashboardCustomize size={20} />, text: "Dashboard", to: "/employee" },
      { icon: <RiProfileFill size={20} />, text: "Profile", to: "/employee/profile" },
      { icon: <LuNotebookPen size={20} />, text: "Mark Attendance", to: "/employee/attendance" },
      { icon: <FcLeave size={20} />, text: "Apply-Leave", to: "/employee/applyleaves" },
      { icon: <IoLogOut size={20} />, text: "Sign Out", to: "/employee/signout", isLogout: true },
    ],
};

const items = menuConfig[role] || [];

return (
    <Sidebar menuItems={items.map(item => 
    (
      <SidebarItem key={item.to} {...item} />
    ))}>
      <Routes>
        {role === "super-admin" && 
        (
          <>
            <Route index element={<DashboardSuperAdmin />} />
            <Route path="department" element={<Department />} />
            <Route path="assign-roles" element={<AssignRolesPage />} />
            <Route path="employee" element={<Employee />} />
            <Route path="leaves" element={<LeaveSuper />} />
            <Route path="profile" element={<ProfileSuper />} />
            <Route path="signout" element={<SignOut />} />
          </>
        )}

        {role === "admin" && 
        (
          <>
            <Route index element={<DashboardAdmin />} />
            <Route path="profile" element={<ProfileAdmin />} />
            <Route path="employee" element={<Employee />} />
            <Route path="attendance" element={<MarkAttendance />} />
            <Route path="applyleaves" element={<Leaves />} />
            <Route path="leaves" element={<LeaveAdmin />} />
            <Route path="signout" element={<SignOut />} />
          </>
        )}

        {role === "employee" && 
        (
          <>
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="applyleaves" element={<Leaves />} />
            <Route path="attendance" element={<MarkAttendance />} />
            <Route path="signout" element={<SignOut />} />
          </>
        )}
      </Routes>
    </Sidebar>
  );

}
export default App;