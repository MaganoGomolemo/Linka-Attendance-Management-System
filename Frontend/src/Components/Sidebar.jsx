import { LuChevronFirst, LuChevronLast, LuMenu, LuX } from "react-icons/lu";
import Image from "../Images/Linka.png";
import { useContext, useState, createContext, useEffect  } from 'react';
import { NavLink} from "react-router-dom";
import axios from 'axios';

const SidebarContext = createContext();

export default function Sidebar({menuItems, children}) 
{
    const [expanded, setExpanded] = useState(true); // Created a useState called expanded
    const [mobileOpen, setMobileOpen] = useState(false);

    const [user, setUser] = useState
    ({
        name: "",
        email: ""
    });

    // Fetch user info once
    useEffect(() =>
    {
        axios.get("http://localhost/my-api/Cookies.php", 
        {
            withCredentials: true
        })
        .then(res => 
        {
            if (res.data.status === "valid") 
            {
                setUser
                ({
                    name: res.data.name || "User",
                    email: res.data.email || ""
                });
            }
            //console.log(res.data);
        })
        .catch(console.error);
    }, []);

    return(
        <div className="flex h-screen overflow-hidden bg-gray-50">

        {/* Mobile H Button */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-white shadow-lg border" >
                {mobileOpen ? <LuX size={24} /> : <LuMenu size={24} />}
            </button>

            <aside className={`fixed lg:relative top-0 left-0 z-40 h-screen bg-white border-r shadow-sm transition-all duration-300 
                                ease-in-out overflow-hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
                                ${expanded ? 'w-64' : 'w-20'}`
                            }>

                <nav className='h-full flex flex-col'>
                        {/* Logo + Collapse */}
                    <div className='p-4 sm:p-5 border-b flex items-center justify-between'>
                        <img src={Image} className={`object-contain transition-all duration-300 ${expanded ? "w-32 sm:w-40 opacity-100" : "w-0 opacity-0" }`} alt="Linka Technology Logo"/> 
                    
                        {/* Desktop Collapse Button */} 
                        <button onClick={() => setExpanded((curr) => !curr)} className='hidden lg:flex p-2 rounded-xl hover:bg-gray-100'>
                            {expanded ? ( <LuChevronFirst size={22} /> ) : ( <LuChevronLast size={22} /> )} 
                        </button>  
                    </div>

                {/* Menu Items */}
                <SidebarContext.Provider value={{expanded}}>
                    <ul className='flex-1 px-2 sm:px-3 py-4 sm:py-6 overflow-y-auto space-y-1'>
                        {menuItems} {/* Passing the sidebar links as children (fix the code here)*/}
                        {/* {menuItems || children } Passing the sidebar links as children (fix the code here) */}
                    </ul>
                </SidebarContext.Provider>

                {/* User Footer */}
                <div className='border-t p-3 sm:p-4'>
                    <div className={`flex items-center ${expanded ? "gap-3" : "justify-center"}`}>

                        <div className="w-10 h-10 min-w-[40px] bg-violet-600 text-white rounded-full flex items-center justify-center font-semibold">
                            {user.name?.charAt(0) || "U"}
                        </div>
                        {expanded && 
                        (
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate text-sm sm:text-base">{user.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </aside>

    {/* Main Content */}
    <main className="flex-1 overflow-y-auto w-full">
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
           {children}  
        </div>
        </main>

    {/* Mobile Overlay */}
        {mobileOpen && 
        (
            <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setMobileOpen(false)} />
        )}
            </div>
   );
}

export function SidebarItem({icon,text,to,alert})
{  
    const { expanded } = useContext(SidebarContext);

    return(
        <NavLink
  to={to}
  className={({ isActive }) =>
    ` group relative flex items-center
        gap-3 px-3 sm:px-4 py-3
        rounded-2xl mb-1
        transition-all duration-200
        text-sm sm:text-base
    ${isActive ? "bg-violet-600 text-white shadow-sm" : "hover:bg-gray-100 text-gray-700"}`
  }
>
            
            {/* Icon */}
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
                {icon}
            </div>

            {/* Text */}
            <span className={`whitespace-nowrap transition-all duration-200 ${expanded ? "block opacity-100" : "hidden opacity-0"}`}> {text} </span>
                
            {/* Alert */}
            {alert && ( <div className="ml-auto w-2.5 h-2.5 bg-red-500 rounded-full shrink-0" />)}

            {/* Tooltip when collapsed */}
            {!expanded && 
            (
                <div className="absolute left-full top-1/2 -translate-y-1/2
            ml-4 px-3 py-2
            bg-gray-900 text-white text-sm
            rounded-xl whitespace-nowrap
            invisible opacity-0
            group-hover:visible group-hover:opacity-100
            transition-all duration-200
            z-50">
                  {text}
                </div>
            )}
        </NavLink>
        );
}  