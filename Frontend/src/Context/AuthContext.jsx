import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => 
{
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => 
  {
    try 
    {
      const res = await axios.get("http://localhost/my-api/Cookies.php", 
      {
        withCredentials: true,
      });

      if (res.data.status === "valid") 
      {
        setUser
        ({
          role: res.data.role,
          name: res.data.name || "",
          email: res.data.email || "",
        });
      } 
      else 
      {
        setUser(null);
      }
    } 
    catch (err) 
    {
      console.error("Auth Check Failed:", err);
      setUser(null);
    } 
    finally 
    {
      setLoading(false);
    }
  };

  useEffect(() => 
  {
    fetchUser();
  }, []);

  const refreshUser = () => fetchUser();

  const logout = async () => 
  {
    try 
    {
      await axios.post("http://localhost/my-api/Sign-Out.php", {}, { withCredentials: true });
    } 
    catch (e) 
    {
      console.error("Logout failed:", e);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);