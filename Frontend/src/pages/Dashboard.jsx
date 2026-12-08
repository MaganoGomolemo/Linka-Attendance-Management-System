import { useState, useEffect  } from 'react';
import axios from 'axios';

export default function Dashboard()
{
  const[user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
      console.error("Failed To Fetch User Data:", err);
      alert("Something Went Wrong");
    })
    .finally(() =>
    {
        setLoading(false);
    });
  }, []);

  return(
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="w-full">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight"> Welcome Back,{" "}
                  <span className="text-violet-600 break-words">
                    {loading ? "..." : user ? user.split(" ")[0] : "employee"}
                  </span>
              </h1>
            </div>
          </div>
        </div>
    </div>
  );
} 