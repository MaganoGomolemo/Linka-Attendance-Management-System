import { useState, useEffect  } from 'react';
import axios from 'axios';

export default function MarkAttendance()
{
  const [CheckInTime, setCheckInTime] = useState(null); // null represents absent of value
  const [CheckOutTime, setCheckOutTime] = useState(null); // Created useState called checkout
  const [attendanceId, setAttendanceId] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [status, setStatus] = useState("Not Started"); // Present / Absent
  const [loading, setLoading] = useState(false);

  const todayDate = new Date().toISOString().split("T")[0];
  
  <h2 className="md:col-spn">  </h2>

  //Live Clock
  useEffect(() => 
  {
    const timer = setInterval(() => 
    {
       setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer); // cleanup
  }, []);

  useEffect(() =>
  {
    axios.get("http://localhost/my-api/Get-Today-Attendance.php", { withCredentials:true })

    .then(res =>
    {

      console.log("Attendance Response:", res.data);

      if(res.data.status === "success")
      {
        const record = res.data.record;

        /*console.log("CLOCK_IN:", record.CLOCK_IN);
              console.log("CLOCK_OUT:", record.CLOCK_OUT);*/

        setAttendanceId(record.ATTENDANCE_ID);

        if(record.CLOCK_IN)
        {
          setCheckInTime(new Date(record.ACTUAL_DATE + "T" + record.CLOCK_IN));
        }

        if(record.CLOCK_OUT && record.CLOCK_OUT !=="00:00:00")
        {
          setCheckOutTime(new Date(record.ACTUAL_DATE + "T" + record.CLOCK_OUT));
        }
      }
    })
     .catch(err =>
     {
      console.error(err);
     });
  }, []);

/* useEffect(() =>
{
  console.log("CheckInTime =", CheckInTime);
  console.log("CheckOutTime =", CheckOutTime);
}, [CheckInTime, CheckOutTime]);*/

  //let record;
  //let displayStatus = record.STATE;
  
  const CheckIn = async () => 
  {
    
    setLoading(true);
    
    try
    {
      const res = await axios.post("http://localhost/my-api/Check-In.php",{}, {withCredentials:true});
      
      if (res.data.status === "success") 
      {
        const now = new Date();
        setCheckInTime(now);
        setAttendanceId(res.data.attendance_id);
        let displayStatus = res.data.attendance_state;

        if(res.data.is_late)
        {
          displayStatus += " (Late)";
        }

        if(res.data.is_half_day)
        {
          displayStatus += " (Half-Day)";
        }

        setStatus(displayStatus);
      } 
      else 
      {
        alert(res.data.message || "Check-In Failed");
      }
    } 
    catch (err) 
    {
      console.error(err);
      alert("Check-in failed. Please try again.");
    }
    finally
    {
      setLoading(false);
    } 
  };

  const CheckOut = async () => 
  {
    if (!attendanceId) 
    {
      alert("No check-in record found!");
      return;
    }

    setLoading(true);
    const now = new Date();

    try
    {
      const res = await axios.post("http://localhost/my-api/Check-Out.php", { ATTENDANCE_ID: attendanceId }, { withCredentials:true });

      if(res.data.status === "success")
      {
        setCheckOutTime(now);
        let displayStatus = res.data.attendance_state;
        if(res.data.is_late)
        {
          displayStatus += " (Late)";
        }

        if(res.data.is_half_day)
        {
          displayStatus += " (Half-Day)";
        }

        setStatus(displayStatus);
      }
      else
      {
        alert(res.data.message || "Check-Out Failed");
      }
    }
    catch(err)
    {
      console.error(err);
      alert("Check-Out Failed, Please Try Again");
    }
    finally
    {
      setLoading(false);
    }
  };

  return(
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="text-center mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight"> Today Attendance </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2 px-2"> Mark Your Attendance For {new Date().toLocaleDateString('en-US', 
            { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
      </div>

      {/* Live Clock Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-5 sm:p-8 mb-8 sm:mb-10 text-center">
          <p className="text-sm text-gray-500 mb-2"> Current Time </p>
          <p className="text-3xl sm:text-4xl md:text-5xl font-mono font-semibold text-gray-900 tracking-wider break-all">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
          <p className="text-sm sm:text-base text-gray-500 mt-3">{todayDate}</p>
        </div>

      {!CheckInTime && 
      (
        <>
          {/*Before Check-In btn Clicked Display the following code*/}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-5 sm:p-8">
              <div className="text-center mb-6 sm:mb-8">
                <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 bg-amber-100 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl mb-4">
                  ⏰
                </div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-gray-800"> You Haven't Checked In Yet </h2>
                  <p className="text-sm sm:text-base text-gray-600 mt-2"> Click The Button Below To Start Your Day </p>
              </div>

                <button onClick={CheckIn} disabled={loading} className="w-full py-4 sm:py-5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white font-bold text-base sm:text-lg lg:text-xl rounded-2xl sm:rounded-3xl transition-all active:scale-[0.97] shadow-lg shadow-violet-200 flex items-center justify-center gap-3"
                > {loading ? "Checking In..." : "Check-In Now"}
                </button>
            </div>
        </>
      )}

        {/* After The CheckIn Button Has Been Clicked, But Not Checked Out */}
          {CheckInTime && !CheckOutTime && 
          (
            <>
                <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-5 sm:p-8">
                  <div className="flex items-center justify-center mb-6 sm:mb-8">
                    <div className="bg-green-100 text-green-700 px-4 sm:px-6 py-2 rounded-2xl font-medium flex items-center gap-2 text-sm sm:text-base text-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div> Currently Checked In </div>
                  </div>

                  <div className="space-y-5 sm:space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      <div className="bg-gray-50 rounded-2xl p-4 sm:p-5">
                        <p className="text-sm text-gray-500"> Date </p>
                        <p className="font-medium text-base sm:text-lg break-words">{CheckInTime.toLocaleDateString()}</p>
                      </div>
                      <div className="bg-gray-50 rounded-2xl p-4 sm:p-5">
                        <p className="text-sm text-gray-500"> Check-In Time </p>
                        <p className="font-medium text-base sm:text-lg">{CheckInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>

                    <button onClick={CheckOut} disabled={loading} className="w-full py-4 sm:py-5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-base sm:text-lg lg:text-xl rounded-2xl sm:rounded-3xl transition-all active:scale-[0.97] shadow-lg shadow-emerald-200
                    " > {loading ? "Checking Out..." : "Check-Out Now"}
                    </button>
                  </div>
                </div>
            </>
          )}
      
      {/* Checked Out */}
        {CheckInTime && CheckOutTime && 
        (
          <>
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border p-5 sm:p-8 text-center">
              <div className="mx-auto w-20 h-20 sm:w-24 sm:h-24 bg-emerald-100 rounded-3xl flex items-center justify-center text-5xl sm:text-6xl mb-5 sm:mb-6"> ✅ </div>
            
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2"> Attendance Completed! </h2>
              <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 px-2"> You have successfully Marked Your Attendance For Today. </p>

              <div className="bg-gray-50 rounded-2xl p-4 sm:p-6 text-left max-w-md mx-auto overflow-x-auto">
              <table className="w-full min-w-[280px]">
                <tbody className="">
                  <tr>
                    <td className="text-gray-500 py-2 text-sm sm:text-base"> Date </td>
                    <td className="font-medium text-right text-sm sm:text-base">{CheckInTime.toLocaleDateString()}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-500 py-2 text-sm sm:text-base"> Check-In </td>
                    <td className="font-medium text-right text-sm sm:text-base">{CheckInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-500 py-2 text-sm sm:text-base"> Check-Out </td>
                    <td className="font-medium text-right text-sm sm:text-base">{CheckOutTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-500 py-2 text-sm sm:text-base"> Status </td>
                    <td className="font-medium text-emerald-600 text-right text-sm sm:text-base"> {status} </td>
                  </tr>
                </tbody>
              </table>
            </div>
            </div>
          </>
        )}
  </div>
  );
}