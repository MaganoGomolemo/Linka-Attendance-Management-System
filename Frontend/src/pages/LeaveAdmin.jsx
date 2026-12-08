import { useState, useEffect  } from 'react';
import axios from 'axios';
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
//import "./LeaveAdmin.css"; C:\Users\Gomolemom\Documents\linka\linka\src\LeaveAdmin.css
import "../CSS/LeaveAdmin.css";

export default function LeaveAdmin()
{
  //const [value, setValue] = useState(""); // Value stores the selected dropdown value, setvalue will update the value when dropdown changes
  const [Open, setOpen] = useState(false); // It controls whether the confirmation dialog is visible false == hidden
  const [action, setAction] = useState(""); // stores which button the admin clicked
  const [leaves, setLeaves] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [message, setMessage] = useState("");

const [calendarData, setCalendarData] = useState([]);
const [selectedDate, setSelectedDate] = useState(new Date());

  const FetchAdminLeaves = async () => 
  {
    setIsFetching(true);
    try 
    {
      const res = await axios.get("http://localhost/my-api/Fetch_Admin_Leaves.php", 
      {
        withCredentials: true
      });

        //console.log("FULL RESPONSE:", res);
      console.log("ADMIN LEAVES:", res.data);

      if (Array.isArray(res.data)) 
      {
        setLeaves(res.data);
      }
      else
      {
        setLeaves([]);
      }
    // const data = Array.isArray(res.data) ? res.data : [];
     //setLeaves(data);
    } 
    catch (err) 
    {
      console.error("fetch error", err);
      //alert("Failed to load leaves");
      setLeaves([]);
    }
    finally
    {
      setIsFetching(false);
    }
  };

  useEffect(() => 
  {
    FetchAdminLeaves();
  }, []);

  const fetchCalendarData = async () =>
  {
    try
    {
      const res = await axios.get("http://localhost/my-api/Get-Leave-Calendar.php",{withCredentials: true});

      if (Array.isArray(res.data))
      {
        setCalendarData(res.data);
      }
    }
    catch (err)
    {
      console.error("Calendar fetch error:", err);
    }
  };

  useEffect(() =>
  {
    /*axios.get(
      "http://localhost/my-api/Get-Leave-Calendar.php",
      {
        withCredentials: true
      }
    )

    .then(res =>
    {
      if (Array.isArray(res.data))
      {
        setCalendarData(res.data);
      }
    })

    .catch(err =>
    {
      console.error("Calendar fetch error:", err);
    });*/
    fetchCalendarData();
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
        await FetchAdminLeaves(); //, 400); // refresh list
        await fetchCalendarData();
        setMessage(""); // reset message after success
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
    }
    catch(err)
    {
      console.error( err);
      alert("Search failed");
    }
  };

  // Auto refresh when search is cleared
  useEffect(() => 
  {
    if (!search.trim()) 
    {
      FetchAdminLeaves();
    }
  }, [search]);

  const getTileClassName = ({ date, view }) =>
  {
    if (view !== "month") return null;
    
      const formattedDate = date.toISOString().split("T")[0];

      const found = calendarData.find(item => item.date === formattedDate);

      // Green Colour Available
      if (!found)
      {
        return "calendar-green";
      }

      // 1 employee on leave = green
      if(found.count === 1 )
      {
        return "calendar-green";
      }

      // 2 employee 
      if (found.count === 2)
      {
        return "calendar-yellow";
      }

      // 3 or more employees
      if (found.count >= 3)
      {
        return "calendar-red";
      }
        return "calendar-green";
  };

  return(
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 mb-8">
        
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">Leave Requests</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Review And Manage Employee Leave Applications</p>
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
      <button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl text-sm sm:text-base font-medium transition-all active:scale-95" type="submit" onClick={HandleSearch}> Search </button> 
      </div>
      </div>

      {/* Start of calendar of section */}
        <div className="mt-6 bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-5 sm:p-6 lg:p-8">
          <h3 className="text-lg sm:text-xl font-semibold mb-5">
            Leave Availability Calendar
          </h3>

           {/* Calendar Wrapper */}
      <div className="overflow-x-auto">

        <div className="min-w-[320px]">
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileClassName={getTileClassName}
          />
          </div>
              </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 mt-6 text-sm">

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span>Available</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-400 rounded-full"></div>
              <span>2 Employees on Leave</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span>3+ Employees on Leave</span>
            </div>

          </div>

      </div>
      {/* End of calendar section */}

    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border overflow-hidden mt-8">
      <div className="overflow-x-auto">
         <table className="w-full min-w-[1200px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Employee Name</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Start Date</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">End Date</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Applied Date</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Duration (Days)</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Leave Type</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Status</th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700">Message</th>
              <th className="px-4 sm:px-6 py-4 text-center text-sm sm:text-base font-semibold text-gray-700">Action</th>          
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isFetching ? (
              <tr>
              <td colSpan="9"  className="px-6 py-16 text-center text-gray-500 text-sm sm:text-base" style={{ textAlign: "center" }}>Loading leaves...</td>
            </tr> 
            ) : leaves.length === 0 ? (
              <tr><td colSpan={9} className="px-6 py-16 text-center text-gray-500 text-sm sm:text-base"> No leave records found.</td></tr>
            ) : (
            
              leaves.map((leave) => 
              (
                <tr key={leave.LEAVE_ID} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium"> {leave.EMPLOYEE_NAME}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {leave.START_DATE?.split(" ")[0] || "N/A" }</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {leave.END_DATE?.split(" ")[0] || "N/A"}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {leave.APPLIED_DATE?.split(" ")[0] || "N/A"}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium"> {leave.DURATION}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {leave.LEAVE_TYPE}</td>
                  {/* <td className="px-6 py-5"> {leave.PENDING}</td> */}

                  <td className="px-4 sm:px-6 py-4 sm:py-5"><span className={`inline-block px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full 
                      ${leave.PENDING === 'Approved' ? 'bg-green-100 text-green-700' : 
                        leave.PENDING === 'Rejected' ? 'bg-red-100 text-red-700' : 
                        'bg-yellow-100 text-yellow-700'}`}>
                      {leave.PENDING}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base break-words max-w-xs">{leave.MESSAGE || "No Message"}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5">
                      {leave.PENDING === 'Waiting For Approval' && 
                      (
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
                          <button onClick={() => handleAction(leave, "Approve")} className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95"> Approve </button>
                          <button onClick={() => handleAction(leave, "Reject")} className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95"> Reject </button> 
                        </div> 
                      )}
                    </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

    {Open && selectedLeave && (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-5 sm:p-8"> <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-4"> Confirm Action </h3>
          <p className="text-sm sm:text-lg text-gray-600">Are You Sure You Want To <strong className="text-gray-900"> {action} </strong> This Leave Request? </p>
            {/* Text area */}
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
            {/* end of text area */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button onClick={() => {setOpen(false); setMessage("")}} className="w-full py-3 sm:py-4 border border-gray-300 rounded-2xl font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base"> Cancel </button>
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