import { FaUserPen } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';
import { useState }  from 'react';
import axios from 'axios';
import { useAuth } from '../Context/AuthContext';

function Login()
{
    const navigate = useNavigate();
    const { refreshUser } = useAuth();
    const [formData, setFormData] = useState
    ({
      email: "",
      password: ""
    });

    const [remember, setRemember] = useState(false);  
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Forgot Password States
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotMessage, setForgotMessage] = useState("");
    const [forgotError, setForgotError] = useState("");

    const handleChange = (e) => 
    {
        setFormData({ ...formData, [e.target.name]: e.target.value});
    };

    // Forgot Password function

    const handleForgotPassword = async (e) => 
    {
        e.preventDefault();

        if (!forgotEmail) 
        {
            setForgotError("Please enter your email");
            return;
        }

        setForgotLoading(true);
        setForgotError("");
        setForgotMessage("");

        try 
        {
            const res = await axios.post("http://localhost/my-api/ForgotPassword.php", 
            {
                email: forgotEmail
            }, 
            {
                headers: { 'Content-Type': 'application/json' },
                withCredentials: true
            });

            if (res.data.status === "success") 
            {
                setForgotMessage(res.data.message);
                setForgotEmail(""); // clear input
            } 
            else 
            {
                setForgotError(res.data.message || "Something went wrong");
            }
        } 
        catch(err) 
        {
            console.error(err);
            setForgotError("Failed to send reset email. Please try again.");
        } 
        finally
        {
            setForgotLoading(false);
        }
    };
    // End of forgot password function

    const submitForm = async (e) => 
    {
      e.preventDefault();
      setLoading(true);
      setError("");

        try
        { // login e
            const res = await axios.post("http://localhost/my-api/Login.php",
            {
                email: formData.email,
                password: formData.password,
                remember: remember
            },
                {withCredentials: true, headers: {'Content-Type': 'application/json'}});
    
            if(res.data.status === "valid") 
            {
                console.log("Login successful!", res.data);
                if (res.data.emp_id) 
                {
                    localStorage.setItem("EMP_ID", res.data.emp_id);
                }

                // Refresh user from cookies (recommended)
                await refreshUser();

                alert(res.data.message  || "Login Successful");

                // Small delay to ensure context is updated
                    setTimeout(() => 
                    {
                        navigate("/", { replace: true });
                    },  500);
            }
            else
            {
                setError(res.data.message || "Invalid credentials");
            }
        }
    catch(err)
    {
        console.error(err);  
        setError("Login failed. Please check your credentials.");      
    }
    finally
    {
        setLoading(false);
    }
    };

    return(
        <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-100 flex items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
            <div className="w-full max-w-md sm:max-w-lg lg:max-w-md">
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xl px-5 sm:px-8 lg:px-10 py-6 sm:py-8 lg:py-10">
                    <form onSubmit={submitForm} className="space-y-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-violet-100 rounded-2xl flex items-center justify-center mb-4">
                                <FaUserPen size={36} className="text-violet-600 sm:w-12 sm:h-12" />
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Sign In</h1>
                            <p className="text-sm sm:text-base text-gray-500 mt-2"> Welcome back! Please sign in to continue. </p>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-center text-sm sm:text-base break-words">
                                {error}
                            </div>
                        )}

                        <div className="space-y-5">
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2"> Email </label>
                                <input type="email" name="email" className="w-full
                  border border-gray-300
                  rounded-2xl
                  px-4 sm:px-5
                  py-3 sm:py-3.5
                  text-sm sm:text-base
                  focus:outline-none
                  focus:border-violet-500
                  focus:ring-4 focus:ring-violet-100
                  transition-all"
                                        onChange={handleChange} value={formData.email} placeholder="your@email.com" required />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2"> Password </label>
                                <input type="password" name="password" className="w-full
                                    border border-gray-300
                                    rounded-2xl
                                    px-4 sm:px-5
                                    py-3 sm:py-3.5
                                    text-sm sm:text-base
                                    focus:outline-none
                                    focus:border-violet-500
                                    focus:ring-4 focus:ring-violet-100
                                    transition-all"
                                    onChange={handleChange} value={formData.password} placeholder="Enter Your Password" required />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <label className="flex items-center cursor-pointer">
                                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 accent-violet-600 rounded border-gray-300" />
                                <span className="ml-2 text-sm font-medium text-gray-700">Remember me</span>
                            </label>
                            <button type="button" onClick={() => setShowForgotModal(true)} className="text-sm font-medium text-violet-600 hover:text-violet-700 transition-colors text-left sm:text-right"> Forgot Password? </button>
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full
                            py-3.5 sm:py-4
                            bg-violet-600
                            hover:bg-violet-700
                            disabled:bg-violet-400
                            text-white
                            font-semibold
                            text-base sm:text-lg
                            rounded-2xl
                            transition-all
                            active:scale-[0.97]
                            shadow-lg shadow-violet-200" > {loading ? "Signing in..." : "Sign In"}
                        </button>

                        <div className="text-center pt-2">
                            <p className="text-gray-600 text-sm sm:text-base">
                                Don't have an account?{" "}
                                <button type="button" onClick={() => navigate("/register")}
                                    className="font-semibold text-violet-600 hover:text-violet-700 transition-colors"> Sign Up
                                </button>
                            </p>
                        </div>
                        

                    </form>
                </div>
            </div>
            {/* Forgot Password Code */}
                        
                            {showForgotModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Reset Password</h2>
                        <p className="text-gray-600 mb-6">
                            Enter your email and we'll send you a link to reset your password.
                        </p>

                        {forgotMessage && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl mb-4">
                                {forgotMessage}
                            </div>
                        )}

                        {forgotError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-4">
                                {forgotError}
                            </div>
                        )}

                        <form onSubmit={handleForgotPassword}>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    value={forgotEmail}
                                    onChange={(e) => setForgotEmail(e.target.value)}
                                    className="w-full border border-gray-300 rounded-2xl px-5 py-3.5 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForgotModal(false);
                                        setForgotMessage("");
                                        setForgotError("");
                                        setForgotEmail("");
                                    }}
                                    className="flex-1 py-3.5 border border-gray-300 rounded-2xl font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={forgotLoading}
                                    className="flex-1 py-3.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white font-semibold rounded-2xl transition-all"
                                >
                                    {forgotLoading ? "Sending..." : "Send Reset Link"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

                        {/* End of Forgot Password Code */}
        </div>

  );
}
export default Login;