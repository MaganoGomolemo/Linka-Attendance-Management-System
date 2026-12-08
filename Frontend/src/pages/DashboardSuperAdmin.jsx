import { useContext, useState, createContext, useEffect  } from 'react';
import { NavLink, useNavigate } from "react-router-dom";
import axios from 'axios';

export default function DashboardSuperAdmin()
{
  const[user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [absentEmployees, setAbsentEmployees] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState([]);

  useEffect(() => 
  {
    axios.get("http://localhost/my-api/Dashboard_Display.php", 
    {
      withCredentials: true
    })

    .then(res => 
    {
      if (res.data.status === "success") 
      {
        setUser(res.data.name);
      }
    })
    .catch(err =>
    {
      console.error("Failed to fetch admin data:", err);
    })
    .finally(() => 
    {
      setLoading(false);
    });
  }, []);

   useEffect(() =>
  {
    axios.get("http://localhost/my-api/Get-Absent-Employee.php",
    {
      withCredentials: true
    })
.then(res =>
{
  if (Array.isArray(res.data))
  {
    setAbsentEmployees(res.data);
  }
})
.catch(err =>
{
  console.error("Failed to fetch absent employees:", err);
})
  }, []);

  useEffect(() =>
{
  axios.get(
    "http://localhost/my-api/Get-Stats.php",
    {
      withCredentials: true
    }
  )

  .then(res =>
  {
    if (Array.isArray(res.data))
    {
      setAttendanceStats(res.data);
    }
  })

  .catch(err =>
  {
    console.error("Failed to fetch stats:", err);
  });

}, []);

   return(
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="w-full">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight"> Welcome Back,{" "}
                  <span className="text-violet-600 break-words">
                    {loading ? "..." : user ? user.split(" ")[0] : "super-admin"}
                  </span>
              </h1>
            </div>
          </div>

          {/* Absent Employees Alert */}

<div className="mt-8 sm:mt-10">
  <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-4 sm:p-6">

    <h2 className="text-xl sm:text-2xl font-bold text-red-600 mb-4 sm:mb-6">
      Employees/Admins Absent 3+ Times This Month
    </h2>

    {absentEmployees.length === 0 ? (
      <p className="text-sm sm:text-base text-gray-500">
        No employees flagged this month.
      </p>
    ) : (

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Employee Name
              </th>

              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Role
              </th>

              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Absent Days
              </th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {absentEmployees.map((emp) => (
              <tr key={emp.EMP_ID} className="hover:bg-gray-50 transition">
                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base font-medium">
                  {emp.NAME}
                </td>

                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base capitalize">
                  {emp.ROLE}
                </td>

                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base text-red-600 font-bold">
                  {emp.ABSENT_DAYS}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
</div>

    {/* Attendance Statistics */}

<div className="mt-8 sm:mt-10">
  <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-4 sm:p-6">

    <h2 className="text-xl sm:text-2xl font-bold text-violet-600 mb-4 sm:mb-6">
      Attendance Statistics
    </h2>

    {attendanceStats.length === 0 ? (

      <p className="text-sm sm:text-base text-gray-500">
        No attendance statistics available.
      </p>

    ) : (

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">

          <thead className="bg-gray-50">
            <tr>

              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Employee Name
              </th>

              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Role
              </th>

              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Present Days
              </th>

              <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm sm:text-base font-semibold text-gray-700">
                Absent Days
              </th>

            </tr>
          </thead>

          <tbody className="divide-y">

            {attendanceStats.map((item) => (

              <tr key={item.EMP_ID} className="hover:bg-gray-50 transition">

                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base font-medium">
                  {item.NAME}
                </td>

                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base capitalize">
                  {item.ROLE}
                </td>

                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base text-green-600 font-bold">
                  {item.PRESENT_DAYS}
                </td>

                <td className="px-4 sm:px-6 py-4 text-sm sm:text-base text-red-600 font-bold">
                  {item.ABSENT_DAYS}
                </td>

              </tr>

            ))}

          </tbody>
        </table>
      </div>
    )}
  </div>
</div>
        </div>
    </div>
  );
}