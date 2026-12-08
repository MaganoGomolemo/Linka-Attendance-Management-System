import { useState, useEffect  } from 'react';
import axios from 'axios';
export default function Leaves()
{
  const [value, setValue] = useState("");
  const [Open, setOpen] = useState(false);
  const [leaveId, setLeaveId] = useState(localStorage.getItem("leaveId"));
  const [employeeName, setEmployeeName] = useState("");   // New state for logged-in employee name
  const [data, setData] = useState([]);
  const [hasPendingLeave, setHasPendingLeave] = useState(false); // To disable Apply button if already applied
  const [loading, setLoading] = useState(false);

  const FetchData = async () => 
  {
    try
    {
      const res = await axios.get("http://localhost/my-api/Fetch_Leaves.php",
      {
        withCredentials: true,
        headers: {'Content-Type': 'application/json'}
      });
          if (Array.isArray(res.data))
{
   setData(res.data);

   const pending = res.data.some(
      item => item.PENDING === "Waiting For Approval"
   );

   setHasPendingLeave(pending);
}
else if (res.data.status === "error")
{
   console.error(res.data.message);
   setData([]);
}
else
{
   setData([]);
}
    }
    catch(err)
    {
      console.error("Error fetching leaves:", err);
      setData([]);
    }
  };

  // Auto-fill name when modal opens
  const openApplyModal = () => 
  {
    if (hasPendingLeave) 
    {
      alert("You have already applied for a leave. Please wait for approval or contact admin.");
      return;
    }

    setDep(prev => 
    ({
      ...prev, // remove ...prev code
      name: employeeName || "", // fill name from session and avoiding empty flicker
      leavetype: '',
      startdate: '',
      enddate: '',
      applieddate: new Date().toISOString().split('T')[0],
      duration: 0
    }));
    setOpen(true); // 
  };

  const [Dep, setDep] = useState
  ({
    leavetype: '',
    startdate: '',
    enddate: '',
    applieddate: '', // Today's date
    duration: 0   // Will be auto-calculated
  });

  const fetchEmployee = async () => 
  {
    try
    {
      const res = await axios.get("http://localhost/my-api/Get-Current-User.php", { withCredentials: true });
      
      console.log(res.data);

      if(res.data.success)
      {
        setEmployeeName(res.data.name || ""); 
        console.log(res.data);
      }
      else
      {
        //alert(res.data.error || "Name Failed To Show On Input Field");
        console.log(res.data);
        console.error(res.data.message);
      }
    }
    catch(err)
    {
      console.error("Error Fetching Employee:", err);
    }
  };

  useEffect(() =>
  {
    fetchEmployee(); // fetching name from session
    FetchData(); // fetching leave records
  }, []);

  useEffect(() => 
  {
    if (Dep.startdate && Dep.enddate) 
    {
      const start = new Date(Dep.startdate);
      const end = new Date(Dep.enddate);
      
      if (start && end && end >= start) 
      {
        //const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil((end-start ) / (1000 * 60 * 60 * 24)) + 1; // +1 to include both days
        setDep(prev => ({ ...prev, duration: diffDays }));
      } 
      else 
      {
        setDep(prev => ({ ...prev, duration: 0 }));
      }
    } 
  }, [Dep.startdate, Dep.enddate]);

  const handleChange = (e) => 
  {
    setValue(e.target.value);
    const { name, value } = e.target;
    setDep(prev => ({ ...prev, [name]: value }));
  };

    const closeModal = () => // REMOVED NAME ON THIS FUNCTION
    {
      setOpen(false);
      setDep(prev =>({...prev, leavetype: "",startdate: "",enddate: "",applieddate: new Date().toISOString().split('T')[0],duration: 0}));
    };

  const handleSubmit = async (e) => 
  {
    e.preventDefault();
    setLoading(true);

    if (!Dep.leavetype || !Dep.startdate || !Dep.enddate) 
    {
      alert("Please fill all required fields");
      setLoading(false);
      return;
    }

    try 
    {
      const res = await axios.post
        ("http://localhost/my-api/Insert_Leaves.php", {Dep},//, EMP_ID: empId,
          {
            withCredentials: true, 
            /*headers: 
            {
              'Content-Type': 'application/json'  
            }*/
          }   
        );

      console.log(res.data);

      if (res.data.status === "success") 
      {
        alert(res.data.message || "Leave request submitted successfully!");
        setOpen(false);
        FetchData(); // Reset form
        
        setDep
        ({
          leavetype: '',
          startdate: '',
          enddate: '',
          applieddate: new Date().toISOString().split('T')[0],
          duration: 0
        });
  
        console.log("Fetched data:", res.data);

        if(res.data.leaveId)
        {
          setLeaveId(res.data.leaveId);
          localStorage.setItem("leaveId", res.data.leaveId);
        }
      } 
      else 
      {
        alert(res.data.message || "Submission Failed");
        console.log("Submission failed:", res.data);
      }
    } 
    catch (err) 
    {
      console.error(err);
      alert("Error Submitting Leave Request. Try Again");
    }
    finally
    {
      setLoading(false);
    } 
  };

return(
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5 mb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900"> Leave </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1"> Apply for leave and track your requests </p>
      </div>

        <button onClick={openApplyModal} disabled={hasPendingLeave} className={`w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-2xl font-semibold text-sm sm:text-base lg:text-lg transition-all
          ${hasPendingLeave ? 'bg-gray-400 cursor-not-allowed text-white' :
          'bg-violet-600 hover:bg-violet-700 text-white active:scale-95'} `}> 
          {hasPendingLeave ? "Already Applied (Waiting for Approval)" : "Apply for Leave"}
        </button>
    </div>

    {/* Filter Table */}
    {/* <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
      <p className="text-gray-600 font-medium">  Show: 
        <select value={value} onChange={(e) => setValue(e.target.value)} className="ml-3 border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:border-violet-500">
          <option value=""> Choose </option>
          <option value="one"> 1 </option>
          <option value="two"> 2 </option>
          <option value="three"> 3 </option>
        </select> Entries
      </p>
    </div> */}

    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Employee Name </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Start Date </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> End Date </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Applied Date </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Duration (Days) </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Leave Type </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Status </th>
              <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Admin Message</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {data.length > 0 ? 
            (
              data.map((item) => 
              (
                <tr key={item.LEAVE_ID} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium"> {item.EMPLOYEE_NAME} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {item.START_DATE} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {item.END_DATE} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {item.APPLIED_DATE} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium"> {item.DURATION} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {item.LEAVE_TYPE}  </td>
                  
                  <td className="px-4 sm:px-6 py-4 sm:py-5">

                    <span className={`inline-block px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full
                      ${item.PENDING === 'Approved' ? 'bg-green-100 text-green-700' : 
                        item.PENDING === 'Rejected' ? 'bg-red-100 text-red-700' : 
                        'bg-yellow-100 text-yellow-700'}`}>
                      {item.PENDING}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base break-words max-w-xs">{item.MESSAGE || "No Message"}</td>
                </tr>
              ))
            ) : 
            (
              <tr> 
              <td
                  colSpan="8" 
                  className="px-6 py-16 text-center text-gray-500 text-sm sm:text-base"> 
                  No leave records found. 
               </td> 
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>

   {/* Apply Leave Modal */}
    {Open &&
    (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="p-5 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-6"> Leave Form </h2>
              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                <div className=""> <label className="block text-sm font-medium text-gray-700 mb-2"> Employee Name </label>
                  <input type="text" name="name" className="w-full bg-gray-50 border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none" readOnly value={employeeName} />
                </div>

                <div className=""> <label className="block text-sm font-medium text-gray-700 mb-2"> Leave Type </label>
                  <select className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" name="leavetype" 
                    value={Dep.leavetype} onChange={handleChange} required>
                      <option value=""> Select Leave Type </option>
                      <option value="Annual Leave"> Annual Leave </option>
                      <option value="Sick Leave"> Sick Leave </option>
                      <option value="Family Responsibility"> Family Responsibility </option>
                      <option value="Maternity Leave"> Maternity Leave </option>
                      <option value="Paternity Leave"> Paternity Leave </option>
                      <option value="Other"> Other </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className=""> <label className="block text-sm font-medium text-gray-700 mb-2"> Start Date </label>
                    <input type="date" name="startdate" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" value={Dep.startdate} onChange={handleChange} required/>
                  </div>

                  <div className=""> <label className="block text-sm font-medium text-gray-700 mb-2"> End Date </label>
                    <input type="date" name="enddate" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" value={Dep.enddate} onChange={handleChange} required />
                  </div>

                  <div className=""> <label className="block text-sm font-medium text-gray-700 mb-2"> Applied Date </label>
                    <input type="date" name="applieddate" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" value={Dep.applieddate} onChange={handleChange} required />
                  </div>
                </div>

                <div className=""> <label className="block text-sm font-medium text-gray-700 mb-2"> Duration </label>
                  <input type="text" name="duration" className="w-full bg-gray-50 border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none" readOnly value={Dep.duration} />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
                  <button type="button" onClick={closeModal} className="w-full py-3 sm:py-4 border border-gray-300 rounded-2xl font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base" > Cancel </button>
                  <button type="submit" disabled={loading} className="w-full py-3 sm:py-4 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white font-semibold rounded-2xl transition-all active:scale-95 text-sm sm:text-base"> {loading ? "Submitting..." : "Submit Leave Request"} </button>
                </div>
              </form>
          </div>
        </div>
      </div>
    )}
</div>
  ); 
}