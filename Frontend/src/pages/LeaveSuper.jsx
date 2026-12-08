import { useState, useEffect  } from 'react';
import axios from 'axios';
export default function LeaveAdmin()
{
  const [value, setValue] = useState(""); // Value stores the selected dropdown value, setvalue will update the value when dropdown changes
  const [Open, setOpen] = useState(false); // It controls whether the confirmation dialog is visible false == hidden
  const [action, setAction] = useState(""); // stores which button the admin clicked
  const [leaves, setLeaves] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const FetchAdminLeaves = async () => 
  {
    try 
    {
      const res = await axios.get("http://localhost/my-api/Fetch-Super-Leaves.php", 
      {
        withCredentials: true
      });

       console.log("ADMIN LEAVES:", res.data);

      if (Array.isArray(res.data)) 
      {
        setLeaves(res.data);
      }
      else
      {
        console.error("Expected array but got:", res.data);

        setLeaves([]);

        // Optional
        if(res.data.message)
        {
            alert(res.data.message);
        }
      }
    } 
    catch (err) 
    {
      console.error(err);
    }
  };

  useEffect(() => 
  {
    FetchAdminLeaves();
  }, []);

  const handleAction = (leave, act) => 
  {
    setSelectedLeave(leave);
    setAction(act);
    setOpen(true);
  };

  const confirmAction2 = async () => 
  {
    if (!selectedLeave) return;
    setLoading(true);
    try 
    {
      const res = await axios.post("http://localhost/my-api/ApproveReject_Leave.php", 
      {
        leave_id: selectedLeave.LEAVE_ID,
        action: action,
        message: message
      }, { withCredentials: true });

      if (res.data.status === "success") 
      { 
        alert(res.data.message || `Leave ${action.toLowerCase()}ed successfully`);
        setOpen(false);
        FetchAdminLeaves(); // refresh list
        setMessage(""); // reset message
      }
      else
      {
        alert(res.data.message || "Action failed");
      }
    } 
    catch (err) 
    {
      console.error(err);
      alert("Action failed. Please Try Again");
    }
    finally
    {
      setLoading(false);
    }

      console.log("Selected:", selectedLeave);
      console.log("Action:", action);
  };

  /*const handleChange = (event) => // dropdown function
  {
    setValue(event.target.value);
  };*/

  const HandleSearch = async () => 
  {
    if (!search.trim()) 
    {
      FetchAdminLeaves();
      return;
    }

    try
    {
      const res = await axios.post("http://localhost/my-api/Search-Leaves.php", {search}, {withCredentials: true});
      
      if (Array.isArray(res.data)) 
      {
        setLeaves(res.data);
      } 
      else 
      {
        console.error("Invalid response:", res.data);
        setLeaves([]);
      }
      //console.log("FETCH",res.data);
    }
    catch(err)
    {
      console.error("Search Error", err);
    }
  };

  useEffect(() => 
  {
    if (!search.trim()) 
    {
      FetchAdminLeaves();
    }
  }, [search]);

  return(
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">Leave Requests</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Review And Manage Admin & Employee Leave Applications </p>
        </div>
          {/* <div className="flex items-center gap-3">
              <p className="text-gray-600 font-medium whitespace-nowrap"> Show: 
              <select value={value} onChange={handleChange} className="ml-3 border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:border-violet-500">
                <option value=""> Choose </option>
                <option value="one"> 1 </option>
                <option value="two"> 2 </option>
                <option value="three"> 3 </option>
              </select> Entries
            </p>
         </div> */}

      {/* Search Button Here */}
      <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
      <input className="w-full sm:w-72 border border-gray-300 rounded-2xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" type="text" placeholder="Search Employee By Name" value={search} onChange={(e) => setSearch(e.target.value)}/>
      <button className="w-full sm:w-auto px-5 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl font-medium transition-all active:scale-95 text-sm sm:text-base" type="submit" onClick={HandleSearch}> Search </button> 
    </div>
    </div>

    {/* Search Button Here */}
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px]">
          <thead className="bg-gray-50">
            <tr>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Employee Name </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Start Date </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> End Date </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Duration (Days) </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Leave Type </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Status </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700">Message</th>
              </tr>
          </thead>

            <tbody className="divide-y divide-gray-100">
              {leaves.length > 0 ? 
              (
                leaves.map((item) => 
                (
                  <tr key={item.LEAVE_ID} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium"> {item.EMPLOYEE_NAME} </td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base">{item.START_DATE}</td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base">{item.END_DATE}</td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium">{item.DURATION}</td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base">{item.LEAVE_TYPE}</td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5">
                      <span className={`inline-block px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full
                        ${item.PENDING === 'Approved' ? 'bg-green-100 text-green-700' :
                        item.PENDING === 'Rejected' ? 'bg-red-100 text-red-700' : 
                        'bg-yellow-100 text-yellow-700'}`}>
                        {item.PENDING}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base break-words max-w-xs">{item.MESSAGE || "No Message"}</td>
                    <td className="px-4 sm:px-6 py-4 sm:py-5">
                      {item.PENDING === 'Waiting For Approval' && 
                      (
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
                          <button onClick={() => handleAction(item, "Approve")} className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95"> Approve </button>
                          <button onClick={() => handleAction(item, "Reject")} className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95"> Reject </button> 
                        </div> 
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                    <tr>
                        <td colSpan="8" className="px-6 py-16 sm:py-20 text-center text-gray-500 text-sm sm:text-base"> No Leave Requests Found. </td>
                    </tr>
                  )}
          </tbody>
        </table>
      </div>
    </div>

    {(Open &&
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-5 sm:p-8"> 
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-4"> Confirm Action </h3>
          <p className="text-sm sm:text-lg text-gray-600">Are You Sure You Want To {" "} <strong className="text-gray-900"> {action} </strong> This Leave Request? </p>
            <div className="mt-8 flex gap-4">
              {/* textarea */}
                <div className="mt-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter Message
                  </label>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Reason for ${action.toLowerCase()}ing leave`}
                    className="w-full border border-gray-300 rounded-2xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 resize-y"
                    rows="4"
                    required
                  />
                </div>
              {/* end of textarea */}
              
              {/* Reset Message When Modal Closes */}
              <button onClick={() => {setOpen(false); setMessage("")}} className="w-full py-3 sm:py-4 border border-gray-300 rounded-2xl font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base"> Cancel </button>
              {/* Disable button if message empty */}
              <button onClick={confirmAction2} disabled={loading || !message.trim()} className={`w-full py-3 sm:py-4 rounded-2xl font-semibold text-white transition-all text-sm sm:text-base ${action === "Approve"
                ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`} >
               {loading ? "Processing..." : `Yes, ${action}`}
               </button>
            </div>
          </div>
      </div>
    </div>
    )}
</div>
  ); 
}