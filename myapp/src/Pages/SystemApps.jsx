import { useEffect, useState } from "react"
import toast from "react-hot-toast";

const SystemApps = ()=>{
    const [apps,setApps] = useState([]);
    const [filterBy,setFilterBy] = useState("");
    const getApps = async()=>{
        try {
            const appsList = await window.electronAPI.getInsatlledAps();
            setApps(appsList)
        } catch (error) {
            console.log(error);
        }
    }
    const openApp = async(appPath)=>{
        try{
            const res = await window.electronAPI.openApp(appPath);
            console.log(appPath)
           toast.success(res.message)
        }catch(error){
console.log(error)
        }
    }
    useEffect(()=>{
        getApps();
    },[])
    return (
        <>
        <div>
            <div className="flex justify-between">
            <h2 className="text-2xl underline" >System Apps</h2>
            <input className="form-input w-auto! " value={filterBy} onChange={(e)=>{ setFilterBy(e.target.value)}} placeholder="Search"/>
            </div>
          <div className="grid grid-cols-4  gap-4 mt-5">
           {apps.filter((item)=>item.name.toLowerCase().includes(filterBy.toLowerCase())).map((item,index)=>{
            return (
                <>
                <div key={index} className="border-2 p-2 text-center bg-gray-300/10 content-center cursor-pointer min-h-20"
                onClick={()=>{openApp(item.path)}}
                >
                    {item.name}
                </div>
                </>
            )
           })}
            </div>
        </div>
        </>
    )
}
export default SystemApps;