import { useState, useEffect  } from 'react';
import axios from 'axios';
export default function Department()
{
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");

  const[Dep, setDep] = useState
  ({
    name: "",
    description: ""
  });

  // Fetch Data from DB
  const [data, setData] = useState([]);

  useEffect(() =>
  {
    fetchData();
  }, []);

  const fetchData = async () =>
  {
    try
    {
      const res = await axios.post("http://localhost/my-api/Fetch.php");
      if(Array.isArray(res.data))
      {
        setData(res.data);
      }
      else
      {
        console.error("Expected array, got:", res.data);
        setData([]);
      }
    }
    catch(error)
    {
      console.error("Error Fetching Departments:", error);
    }
  }; // Ending Fetch Data from DB

  //Delete Function
  const handleDelete = async (id) =>
  {
    if(!window.confirm("Are You Sure You Want To Delete This Record ? ")) return;
    
    try
    {
      const res = await axios.post("http://localhost/my-api/Delete.php", {id});
      alert(res.data.status || "Deleted Successfully");
      fetchData(); // Refresh Table
      console.log(res.data.message);
    }
    catch(error)
    {
      console.error(error);
      alert("Error Deleting Record");
    }
  }; // Ending Delete Function

  const handleEdit = async (item,e) =>
  {
    setDep({id: item.ID,name:item.NAME,description:item.DESCRIPTION});
    setIsEdit(true);
    setOpen(true);
  }

  const handleChange1 = (e) =>
  {
    setDep({...Dep,  [e.target.name]: e.target.value}) 
  }

 const submitForm = async (e) =>
  {
    e.preventDefault();

    try
    {
      let res; 
      if (isEdit) 
      {
        res = await axios.post("http://localhost/my-api/Update.php", Dep);
      } 
      else 
      {
        res = await axios.post("http://localhost/my-api/Employer.php", Dep);
      }
      //console.log(res.data.message);

      if(res.data.message === "valid" || res.data.status === "success")
      {
        alert("Saved Successfully");
        fetchData();
        setOpen(false);
        setIsEdit(false);
        setDep({id: null, name: "", description: ""});
      }
      else
      {
        alert(res.data.status || "Operation Failed");
      }
      //console.log(res.data.message);  
    }
    
    catch(error)
    {
      console.error(error);
      alert("Something Went Wrong");
    }
  };
  const handleChange = (event) =>
  {
    setValue(event.target.value);
  };

  const Search = async () =>
  {
    try
    {
      const res = await axios.post("http://localhost/my-api/Search-Department.php", {search});
      setData(res.data || []);
      //console.log(res.data);
    }
    catch(error)
    {
      console.error("Search Error", error);
      alert("Search Error");
    }
  }

  return(
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900"> Departments </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1"> Manage All Departments In The System </p>
          </div>

           <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <button className="w-full sm:w-auto px-5 sm:px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all active:scale-95 text-sm sm:text-base" 
            onClick={() =>
              { 
                setIsEdit(false);
                setDep({ id: null, name: "", description: "" }); 
                setOpen(true);
              }}> 
              Add New Department 
          </button>

          {/* Search Button */}
          <input type="text" placeholder="Search Department By Name" value={search}
          onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-64 border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 text-sm sm:text-base"/>

          <button type="submit" className="w-full sm:w-auto px-5 py-3 bg-gray-900 hover:bg-black text-white rounded-2xl transition-all text-sm sm:text-base" onClick={Search}> Search </button>
      </div>

      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Name </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700"> Description </th>
                <th className="px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-gray-700 w-40"> Actions </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {data.map((item) => 
              (
                <tr key={item.ID} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base font-medium">{item.NAME}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5 text-sm sm:text-base text-gray-600 break-words">{item.DESCRIPTION}</td>
                  <td className="px-4 sm:px-6 py-4 sm:py-5">

                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
                      <button onClick={() => handleEdit(item)}
                        className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-2xl transition-all"> Edit 
                      </button>
                      <button onClick={() => handleDelete(item.ID)}
                        className="w-full sm:w-auto px-4 sm:px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-2xl transition-all"> Delete 
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {data.length === 0 && 
              (
                <tr>
                  <td colSpan="3" className="px-6 py-16 sm:py-20 text-center text-gray-500 text-sm sm:text-base"> No Departments Found. </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {open && 
      (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-semibold mb-6">
                {isEdit ? "Edit Department" : "Add New Department"}
              </h2>

              <form onSubmit={submitForm} className="space-y-5 sm:space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2"> Department Name </label>
                  <input type="text" name="name" value={Dep.name} onChange={handleChange1} required placeholder="Enter department name" 
                    className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"/>
                </div>

                <div> <label className="block text-sm font-medium text-gray-700 mb-2"> Description </label>
                  <textarea
                    name="description" value={Dep.description} onChange={handleChange1} required rows={4} placeholder="Enter department description"
                    className="w-full border border-gray-300 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 resize-y"/>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
                  <button type="button" onClick={() => setOpen(false)} className="w-full py-3 sm:py-4 border border-gray-300 rounded-2xl font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base"> Close
                  </button>

                  <button type="submit" className="w-full py-3 sm:py-4 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all active:scale-95 text-sm sm:text-base">
                    {isEdit ? "Update Department" : "Save Department"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );   
} 