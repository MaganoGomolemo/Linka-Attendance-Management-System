import { useContext, useState, createContext, useEffect  } from 'react';
import { NavLink, useNavigate } from "react-router-dom";
import axios from 'axios';
export default function ProfileAdmin()
{
  const [loading, setLoading] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
   const[user, setUser] = useState(null);
  const [formData, setFormData] = useState
  ({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  const handleChange = (e) => 
  {
    setFormData
    ({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  /*const handleEdit = async (item) =>
  {
    setFormData
    ({
      name:item.NAME,
      email:item.EMAIL,
      password:""
    });
    setIsUpdated(true);
  }*/

  const handleSubmit = async (e) => 
  {
    e.preventDefault();
    try
    {
      const res = await axios.post("http://localhost/my-api/Update_Admin_Profile.php", formData, {withCredentials: true});
      
      if(res.data.status === "Updated Successfully")
      {
        alert(res.data.status);
        setFormData({name: "", email: "", currentPassword: "", newPassword: "", confirmNewPassword: ""});
        //console.log(res.data);
      }
      else
      {
        alert(res.data.status || "Update Failed");
        console.log(res.data);
      }
      //console.log(res.data);
    }  
    catch(err)
    {
      console.error(err);
      alert("Something Went Wrong");
    }
  };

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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight"> 
          {loading ? "Loading" : `${user ? user.split(" ")[0] : "Admin"} Profile`}
        </h1> 
          <p className="text-sm sm:text-base text-gray-600 mt-2"> Update Your Account Information </p>
      </div>

      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 p-5 sm:p-8 lg:p-10">
        <form onSubmit={e => handleSubmit(e)} className="space-y-8 sm:space-y-10">
          <div className=''>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-5 sm:mb-6"> Personal Information </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2"> Full Name </label>
                <input type="text"name="name" value={formData.name}onChange={handleChange} placeholder="Enter your full name"
                  className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2"> Email Address </label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com"
                className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all" required />
              </div>
              <div>
              <label className="block text-sm font-medium text-gray-700 mb-2"> Phone Number </label>
              <input type="tel" name="phonenumber" value={formData.phonenumber} onChange={handleChange} placeholder="0789654321"
              className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2"> Address </label>
              <textarea type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Kempton Park Isando Road 1620"
              className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all resize-y" required />
            </div>
            </div>
          </div>

            <div className=''>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-5 sm:mb-6"> Change Password </h2>
              <div className="space-y-5 sm:space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"> Current Password </label>
                  <input type="password" name="currentPassword" value={formData.currentPassword} onChange={handleChange} placeholder="Enter your current password"
                  className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"> New Password </label>
                  <input type="password"name="newPassword" value={formData.newPassword} onChange={handleChange} placeholder="Enter new password"
                  className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all" required />
                </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2"> Confirm New Password </label>
                    <input type="password" name="confirmNewPassword"
                      value={formData.confirmNewPassword} onChange={handleChange} placeholder="Confirm new password"
                      className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all"
                      required />
                  </div>
              </div>
          </div>
          <div className="pt-2 sm:pt-4">
            <button type="submit" className="w-full sm:w-auto px-6 sm:px-10 py-3 sm:py-4 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm sm:text-base lg:text-lg rounded-2xl transition-all active:scale-[0.97] shadow-lg shadow-violet-200"> Update Profile 
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}