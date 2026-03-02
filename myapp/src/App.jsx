import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import toast, { Toaster } from 'react-hot-toast'
import SystemApps from "./Pages/SystemApps";
import Login from "./Pages/Login";
import UserLayout from "./Pages/UserLayout";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import axiosClient from "../axiosClient";
import AISetting from "./Pages/AISetting";

function App() {

  const [info,setInfo] = useState(null);

  // call electron
  const loadInfo = async () => {
    const data = await window.electronAPI.getSystemInfo();
    setInfo(data);
    console.log(data)
  };
 const [isLoggedIn,setIsLoggedIn] = useState(false);
  const [isLoginLoading,setIsLoginLoading] = useState(true);
  const [user,setUser]=useState(null);
 
    const checkIfLoggedIn = async()=>{
      const token = localStorage.getItem("token");
      if(!token){
        setUser(null);
        setIsLoggedIn(false);
        setIsLoginLoading(false);

        return;
      }
      console.log("Token found, trying to login")
      try{
  const res=await axiosClient.get('user',{
      headers: {
          'Authorization': `Bearer ${token}`
      }
  });
  setUser(res.data);
  setIsLoggedIn(true);
      }catch(error){
  setUser(null);
        setIsLoggedIn(false);
        console.log(error)
      }finally{
        setIsLoginLoading(false);

      }
    }
    useEffect(()=>{
      checkIfLoggedIn();
      loadInfo();
    },[])

  return (
    <BrowserRouter>
         <Toaster position="top-right" />
       <Routes>
       <Route path='/' element={<>
    <GuestRoute isLoggedIn={isLoggedIn} isLoginLoading={isLoginLoading}><Login checkIfLoggedIn={checkIfLoggedIn}/></GuestRoute> 
       </>}/>
       <Route path="/user" element={<>
       <ProtectedRoute isLoggedIn={isLoggedIn} isLoginLoading={isLoginLoading}>
<UserLayout/>
       </ProtectedRoute>
       </>}>
<Route path="dashboard" element={<>Dashboard</>}/>
<Route path="system_apps" element={<><SystemApps/></>}/>
<Route path="contacts" element={<>contacts</>}/>
<Route path="devices" element={<>devices</>}/>
<Route path="ai-setting" element={<><AISetting/></>}/>

       </Route>
       <Route path="layout-test" element={<UserLayout/>}/>
     </Routes>
    </BrowserRouter>
     
  );
}

export default App;