import { useState, useEffect } from 'react';
import { useAuth } from "../Context/AuthContext";
import axios from 'axios';

export default function AssignRolesPage()
{
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [Roles, setRoles] = useState({});
    const [messages, setMessage] = useState({}); // Object for messages because i am storing a message per user

    const { refreshUser } = useAuth();

    useEffect(() => 
    {
        fetchUsers();
    }, []);

    const fetchUsers = async () => 
    {
        try 
        {
            const res = await axios.get("http://localhost/my-api/Fetch_SuperAdmin.php", 
            {
                withCredentials: true
            });

            setUsers(res.data.users || []);
            console.log(res.data);
        } 
        catch (err) 
        {
            console.error(err);
        } 
        finally 
        {
            setLoading(false);
        }
    };

    const handleAssignRole = async (id) => 
    {
      const role = Roles[id]; // || users.role;
      if(!role)
      {
        setMessage(prev => ({...prev, [id]: "Please Select A Role First"}));
            setTimeout(() => 
            {
                setMessage(prev => 
                {
                    const updated = { ...prev };
                    delete updated[id];
                    return updated;
                });
            }, 3000);
        return;
      }
        try 
        {
            const res = await axios.post
            (
                "http://localhost/my-api/Assign-Role.php", { user_id: id, role: role }, { withCredentials: true }
            );

            if (res.data.status === "success") 
            {
                setMessage(prev => ({ ...prev, [id]: "Role updated successfully!"}));

                // Refresh user data instead of full page reload
                if (refreshUser) 
                {
                    await refreshUser();        // This updates App.js state
                }

                // Optional: Small delay then refresh users list
                setTimeout(() => 
                {
                    fetchUsers();
                }, 600);

                setTimeout(() => 
                {
                    setMessage(prev => 
                    {
                        const updated = { ...prev };
                        delete updated[id];
                        return updated;
                    });
                }, 3000);
            }
        }     
        catch(err) 
        {
            console.error(err);
            setMessage(prev => ({ ...prev, [id]: "Error assigning role"}));

            setTimeout(() => 
            {
                setMessage(prev => 
                {
                    const updated = { ...prev };
                    delete updated[id];
                    return updated;
                });
            }, 3000);
        }
    }; 

    if (loading) 
    {
        return <div className="text-center py-10"> Loading... </div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900"> Assign Roles </h1>
                    <p className="text-sm sm:text-base text-gray-600 mt-2"> Manage System Roles </p>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border overflow-hidden">
                      <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm font-semibold text-gray-700"> Name </th>
                                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm font-semibold text-gray-700"> Email </th>
                                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm font-semibold text-gray-700"> Role </th>
                                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-sm font-semibold text-gray-700"> Assign </th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-t hover:bg-gray-50 transition">
                                    <td className="px-4 sm:px-6 py-4 text-sm sm:text-base">{user.name}</td>
                                    <td className="px-4 sm:px-6 py-4 text-sm sm:text-base break-words">{user.email}</td>
                                    <td className="px-4 sm:px-6 py-4 font-medium text-sm sm:text-base">{user.role}</td>

                                    <td className="px-4 sm:px-6 py-4">
                                        <div className="flex flex-col sm:flex-row gap-3">
                                            <select
                                                onChange={(e) => setRoles({...Roles, [user.id]: e.target.value})}
                                                className="border px-3 py-2 rounded-xl text-sm sm:text-base w-full sm:w-auto">
                                                    
                                                <option value=""> Select Role </option>
                                                <option value="admin"> Admin </option>
                                                <option value="employee"> Employee </option>
                                            </select>

                                            <button
                                                onClick={() => handleAssignRole(user.id)}
                                                className="bg-violet-600 text-white px-4 py-2 rounded-xl hover:bg-violet-700 transition text-sm sm:text-base w-full sm:w-auto"> Update
                                            </button>
                                        </div>

                                        {messages[user.id] && 
                                        (
                                            <p className={`text-sm mt-2 ${messages[user.id].includes("Error") ? "text-red-600" : "text-green-600"}`}>
                                                {messages[user.id]}
                                            </p>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                </div>
            </div>
        </div>
    );
}