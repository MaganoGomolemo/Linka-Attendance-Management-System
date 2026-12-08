import { LiaUserPlusSolid } from "react-icons/lia";
import { useState }  from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';

function Form()
{
    const navigate = useNavigate();
    const { refreshUser } = useAuth();

    const [data, setData] = useState
    ({
        name: "",
        email: "",
        password: "",
        confirm_password: "",
    });

  const handleChange = (e) => 
  {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitForm = async (e) => 
  {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    // Basic client-side validation
    if (data.password !== data.confirm_password) 
    {
        setError("Passwords do not match!");
        setLoading(false);
        return;
    }

    try
    {
      const res = await axios.post("http://localhost/my-api/Register.php", data, {withCredentials: true, headers: {'Content-Type': 'application/json'}});

      if(res.data.status === "valid") 
      {
        await refreshUser(); // just added this for checking
        setMessage(res.data.message || "Registration successful!");
        alert(res.data.message || "Account created successfully!");

        // Reset form
        setData
        ({
            name: "",
            email: "",
            password: "",
            confirm_password: "",
        });
        
        // Redirect to login after successful registration
        setTimeout(() => 
        {
            navigate("/login");
        },  800);       
      } 
      else 
      {
        setError(res.data.message || "Registration failed");
      }
      //console.log(res.data);
    }
    catch(err)
    {
        console.error(err);
        setError("Something went wrong. Please try again.");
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
                                <LiaUserPlusSolid size={36} className="text-violet-600 sm:w-12 sm:h-12" />
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Sign Up</h1>

                            <p className="text-sm sm:text-base text-gray-500 mt-2"> Create your account to get started. </p>
                        </div>

                        {error && 
                        (
                            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-center text-sm sm:text-base break-words">
                                {error}
                            </div>
                        )}

                        {message && 
                        (
                            <div className="bg-green-50 border border-green-100 text-green-600 px-4 py-3 rounded-2xl text-center text-sm sm:text-base break-words">
                                {message}
                            </div>
                        )}

                        <div className="space-y-5">
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2"> Full Name </label>
                                <input type="text" required className=" w-full
                                    border border-gray-300
                                    rounded-2xl
                                    px-4 sm:px-5
                                    py-3 sm:py-3.5
                                    text-sm sm:text-base
                                    focus:outline-none
                                    focus:border-violet-500
                                    focus:ring-4 focus:ring-violet-100
                                    transition-all"
                                    placeholder="Enter Your Name" name="name" onChange={handleChange} value={data.name} />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2"> Email </label>
                                    <input type="email" required className=" w-full
                                            border border-gray-300
                                            rounded-2xl
                                            px-4 sm:px-5
                                            py-3 sm:py-3.5
                                            text-sm sm:text-base
                                            focus:outline-none
                                            focus:border-violet-500
                                            focus:ring-4 focus:ring-violet-100
                                            transition-all"
                                        placeholder="Enter Your Email" name="email" onChange={handleChange} value={data.email} />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2"> Password </label>
                                <input type="password" required className="  w-full
                                        border border-gray-300
                                        rounded-2xl
                                        px-4 sm:px-5
                                        py-3 sm:py-3.5
                                        text-sm sm:text-base
                                        focus:outline-none
                                        focus:border-violet-500
                                        focus:ring-4 focus:ring-violet-100
                                        transition-all"
                                    placeholder="Enter Your Password" name="password" onChange={handleChange} value={data.password}
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2"> Confirm Password </label>
                                <input type="password" required className=" w-full
                                    border border-gray-300
                                    rounded-2xl
                                    px-4 sm:px-5
                                    py-3 sm:py-3.5
                                    text-sm sm:text-base
                                    focus:outline-none
                                    focus:border-violet-500
                                    focus:ring-4 focus:ring-violet-100
                                    transition-all"
                                    placeholder="Confirm Your Password" name="confirm_password" onChange={handleChange} value={data.confirm_password}
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="  w-full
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
                            shadow-lg shadow-violet-200">
                            {loading ? "Creating Account..." : "Sign Up"}
                        </button>

                        <div className="text-center pt-2">
                            <p className="text-gray-600 text-sm sm:Text-base"> Already have an account? {" "}
                                <button type="button" onClick={() => navigate("/login")}
                                    className="font-semibold text-violet-600 hover:text-violet-700 transition-colors"> Sign In
                                </button>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
        ); 
}
export default Form;