import { useEffect  } from 'react';
import { useNavigate } from "react-router-dom";
import { useAuth } from '../Context/AuthContext';

export default function SignOut()
{
  const { logout } = useAuth();
  const navigate = useNavigate();

   useEffect(() =>
  {
    const timer = setTimeout(async () =>
    {
      await logout();

      navigate('/login', { replace: true });

    }, 1500); // show loader for 1.5 sec

    return () => clearTimeout(timer);

  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center w-full max-w-md">
        <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-4 sm:mb-6"> </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800 leading-tight"> Signing You Out... </h2>
        <p className="text-sm sm:text-base text-gray-500 mt-2"> Please Wait </p>
      </div>
    </div>
  );
}