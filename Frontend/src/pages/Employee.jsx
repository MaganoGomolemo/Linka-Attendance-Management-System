import { useState, useEffect  } from 'react';
import axios from 'axios';
export default function Employee()
{
  const[value, setValue] = useState("");
  const[open, setOpen] = useState(false);
  const[viewOpen, setViewOpen] = useState(false);
  const [department, setDepartments] = useState([]); // Fetching department into my Employee Component & store them on State
  const [search, setSearch] = useState("");

  // ViewOnce UseState
  const [selectedEmployee, setSelectedEmployee] = useState(null); // For View Attendance
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [data, setData] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const handleChange = (event) =>
  {
    setValue(event.target.value);
  }; 

  const[Dep, setDep] = useState
  ({
    id: "", // Just added now
    name: "",
    email: "",
    phonenumber: "",
    department: "",
    address: ""
  });

  // Fetch Data from DB
  useEffect(() =>
  {
    fetchData();
    FetchDepartments();
  },[]);

  const FetchDepartments = async () =>
  {
    try
    {
      const res = await axios.post("http://localhost/my-api/Fetch.php");
      setDepartments(res.data || []);
    }
    catch(err)
    {
      console.error(err);
      alert("Error Fetching Departments:", err);
    }
  };   
  
  const fetchData = async () =>
  {
    try
    {
      const res = await axios.post("http://localhost/my-api/Fetch_Employee.php");
      setData(res.data || []);
    }
    catch(err)
    {
      console.error("Error fetching employees:", err);
    }
  }; // Ending Fetch Data from DB

  //Delete Function
  const handleDelete = async (id) =>
  {
    if(!window.confirm("Are You Sure You Want To Delete This Employee ?")) return;

    try
    {
      const res = await axios.post("http://localhost/my-api/Delete_Employee.php", {id});
      alert(res.data.status || "Employee Deleted Successfully");
      fetchData(); // Refresh Table
    }
    catch(err)
    {
      console.error(err);
      alert("Error Deleting Employee");
    }  
  }; // Ending Delete Function

  // Fetch EMployee data on Mark Attendance Table
  const FetchAttendance = async (EmpId,EmployeeName,EmployeeEmail) =>
  {
    setLoading(true);
    setAttendanceData([]);        // Clear previous data
    setSelectedEmployee(null); // Reset first to avoid stale data
    
    try
    {
      const res = await axios.post("http://localhost/my-api/Fetch_Attendance.php",  // put api here
      {
        EMP_ID: EmpId  
      });

      //Updating name and email
      setAttendanceData(res.data || []); 
      setSelectedEmployee({ EMP_ID: EmpId, NAME: EmployeeName, EMAIL: EmployeeEmail }); // one // put this code on line 1351, replace it up
      setViewOpen(true);
    }
    catch (err) 
    {
      console.error("Error Fetching Attendance:", err);
      alert("Failed To Load Attendance Records");
    } 
    finally 
    {
      setLoading(false);
    }
  };

  const handleEdit = async (item) =>
  {
    setDep
    ({
      id:item.EMP_ID,
      name:item.NAME,
      email:item.EMAIL,
      phonenumber:item.PHONENUMBER,
      department:item.DEPARTMENT,
      address:item.ADDRESS
    });

    setIsEdit(true);
    setOpen(true);
  }
  const handleChange1 = (e) =>
  {
    setDep({...Dep,  [e.target.name]: e.target.value}) 
  }

  const closeModal = () => 
  {
    setOpen(false);
    setIsEdit(false);
    setDep
    ({
      id: "",
      name: "",
      email: "",
      phonenumber: "",
      department: "",
      address: ""
    });
};
  
  const submitForm = async (e) =>
  {
    e.preventDefault();

    try
    {
      let res; 

      if (isEdit) 
      {
        res = await axios.post("http://localhost/my-api/Update_Employee.php", Dep);
        fetchData(); // Refresh Table
      } 
      else 
      {
        res = await axios.post("http://localhost/my-api/Insert_Employee.php", Dep);
        fetchData();
      }
    
      if(res.data.status === " Saved Successfully " || res.data.status === " Updated ")
      {
        alert(res.data.status);
        fetchData();
        setOpen(false); // Close Form
        setIsEdit(false); // Reset Edit Form
        setDep({id: "", name: "", email: "", phonenumber: "", department: "", address: ""}); // I have removed this , password: ""
      }
      else 
      {
        alert(res.data.status || "Not Saved");
      }
    }  
    catch(err)
    {
      console.error(err);
      alert("Something Went Wrong");
    }
  };

  const HandleSearch = async () =>  
  {
    try
    {
      const res = await axios.post("http://localhost/my-api/Search-Employee.php", {search});
      setData(res.data || []);
    }
    catch(err)
    {
      console.error("Search Error", err);
    }
  }

  const SearchAttendanceByDate = async () =>
  {
    if (!selectedEmployee)
    {
      alert("Select employee first");
      return;
    }

    if (!fromDate || !toDate)
    {
      alert("Please select both dates");
      return;
    }

    try
    {
      const res = await axios.post(
        "http://localhost/my-api/Search-Attendance-By-Date.php",
        {
          emp_id: selectedEmployee.EMP_ID,
          fromDate: fromDate,
          toDate: toDate
        },
        {
          withCredentials: true
        }
      );

    console.log(res.data);

    if (Array.isArray(res.data))
    {
      setAttendanceData(res.data);
    }
    else
    {
      setAttendanceData([]);
      alert(res.data.message || "No records found");
    }
  }
  catch(err)
  {
    console.error(err);
    alert("Search failed");
  }
  };

  return(
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
    <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 mb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900"> Employee Management </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1"> Manage All Employees And Their Records </p>
      </div>

        {/* Search button */}
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">

        <input type="text" placeholder="Search By Employee Name" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-72 border border-gray-300 rounded-2xl px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
        <button type="submit" className="w-full sm:w-auto bg-violet-600 hover:bg-violet-700 text-white px-5 py-3 rounded-2xl text-sm sm:text-base font-medium transition-all active:scale-95" onClick={HandleSearch}> Search </button>
    </div>
    </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Name </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Email </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Phone </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Department </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Address </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-center text-sm sm:text-base font-semibold text-gray-700 min-w-[250px]"> Actions </th>
              </tr>
            </thead>
        
            <tbody className="divide-y divide-gray-100">
              {data.map((item) => (
                <tr key={item.EMP_ID} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium"> {item.NAME} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base text-gray-600 break-words"> {item.EMAIL} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {item.PHONENUMBER} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base"> {item.DEPARTMENT} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base text-gray-600 break-words"> {item.ADDRESS} </td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5">

                    <div className="flex flex-col sm:flex-row flex-wrap gap-2 justify-center">
                      <button className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95
                        " type="button" onClick={() => handleEdit(item)}> Edit 
                      </button>  

                      <button className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95" 
                         type="button" onClick={() => FetchAttendance(item.EMP_ID, item.NAME, item.EMAIL)}> Attendance 
                      </button>

                      <button className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-2xl transition-all active:scale-95
                        " type="button" onClick={() => handleDelete(item.EMP_ID)}> Delete 
                      </button> 
                    </div>
                  </td>
               </tr>
             ))}

              {data.length === 0 && 
              (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center text-gray-500 text-sm sm:text-base"> No Employees Found. </td>
                </tr>
              )}
            </tbody>
          </table>
      </div>
      </div>

      {open && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-semibold mb-6">
                {isEdit ? "Edit Employee" : "Add New Employee"}
              </h2>
              
        <form onSubmit = {e => submitForm(e)} className="space-y-6">      
            <div className="">
              <label className="block text-sm font-medium text-gray-700 mb-2"> Surname & Names </label>
              <input type="text" name="name" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="Surname & Name" onChange={handleChange1} value={Dep.name}  required />
            </div>

            <div className="">
              <label className="block text-sm font-medium text-gray-700 mb-2"> Email </label>
              <input type="email" name="email" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="name@linka.co.za" onChange={handleChange1} value={Dep.email}  required />
            </div>

            <div className="">
              <label className="block text-sm font-medium text-gray-700 mb-2">  Phone </label>
              <input type="text" name="phonenumber" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" 
              placeholder="0987654321" required onChange={handleChange1} value={Dep.phonenumber} />
            </div>

            <div className="">
              <label className="block text-sm font-medium text-gray-700 mb-2">  Department </label>
              <select name="department" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" required onChange={handleChange1} value={Dep.department} >
               
                <option value=""> Select Department </option>

                {department.map((dept) => (
                  <option key={dept.ID} value={dept.NAME}>
                    {dept.NAME}
                  </option>
                ))}
              </select>
            </div>

            <div className="">
              <label className="block text-sm font-medium text-gray-700 mb-2"> Address </label>
              <textarea type="text" name="address" className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 resize-y"
              placeholder="Kempton Park Isando Road 1620" required rows={3}
              onChange={handleChange1} value={Dep.address} />
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
              <button type="button" onClick={closeModal} className="w-full py-3 sm:py-4 border border-gray-300 rounded-2xl font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base" > Close 
              </button>

              <button type="submit" name="submit" className="w-full py-3 sm:py-4 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all active:scale-95 text-sm sm:text-base"> {isEdit ? "Update Employee" : "Save Employee"} 
              </button>
            </div>
      </form>
          </div>
          </div>
          </div> 
        )}

      {viewOpen && ( 
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-5 sm:p-8 border-b">
              <h2 className="text-xl sm:text-2xl font-semibold break-words">
                Attendance Records — {selectedEmployee?.NAME}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 break-words">{selectedEmployee?.EMAIL}</p>
            </div>

            
              {/* Search button */}
              <div className="flex flex-col lg:flex-row gap-4 p-5 sm:p-6 border-b">
                 <div className="flex flex-col w-full lg:w-auto">
              <label className='text-sm font-medium mb-1'>From:</label>
              <input type="date" placeholder="2026/05/01" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
               className="border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:border-violet-500" />
              </div>

               <div className="flex flex-col w-full lg:w-auto">
              <label className='text-sm font-medium mb-1'>To:</label>
              <input type="date" placeholder="2026/05/03" value={toDate} onChange={(e) => setToDate(e.target.value)}
               className="border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:border-violet-500" />
               </div>
              <button type="button" className="w-full lg:w-auto lg:self-end bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl transition-all active:scale-95" onClick={SearchAttendanceByDate}> Search </button>
            </div>

          <div className="flex-1 overflow-auto p-5 sm:p-8">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Date </th>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Clock In </th>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm sm:text-base font-semibold text-gray-700"> Clock Out </th>
                    <th className="px-4 sm:px-6 py-4 text-center text-sm sm:text-base font-semibold text-gray-700"> Status </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {attendanceData.length > 0 ? (
                    attendanceData.map((att) => (
                  <tr key={att.ATTENDANCE_ID} className="hover:bg-gray-50">
                              <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base">
                                {new Date(att.ACTUAL_DATE).toLocaleDateString('en-GB')}
                              </td>
                              <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium">
                                {att.CLOCK_IN ? att.CLOCK_IN.substring(0, 5) : '-'}
                              </td>
                              <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium">
                                {att.CLOCK_OUT ? att.CLOCK_OUT.substring(0, 5) : '-'}
                              </td>
                              <td className="px-4 sm:px-6 py-4 sm:py-5 text-center">
                                <span className={`inline-block px-4 sm:px-5 py-1.5 text-xs sm:text-sm font-medium rounded-full ${
                                  att.STATE === 'Present' 
                                    ? 'bg-green-100 text-green-700' 
                                    : 'bg-red-100 text-red-700'
                                }`}>
                                  {att.STATE}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="px-6 py-16 text-center text-gray-500 text-sm sm:text-base">
                              No Attendance Records Found For This Employee.
                            </td>
                          </tr>
                        )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-5 sm:p-6 border-t flex justify-center sm:justify-end">
            <button onClick={() => setViewOpen(false)} className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-2xl transition-all active:scale-95" > Close </button>
          </div>
        </div>
      </div>
      )}
    </div>  
  );
}