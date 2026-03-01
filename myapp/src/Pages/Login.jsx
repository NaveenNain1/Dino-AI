import { useState } from 'react';
import Loginbg from '../assets/loginbg.jpg'
import toast from 'react-hot-toast';
import axiosClient from '../../axiosClient';
import { useNavigate } from 'react-router-dom';
const Login = ({checkIfLoggedIn})=>{
    const [email,setEmail] = useState("");
    const [currentStep,setCurrentStep] = useState(1);
    const [token,setToken] = useState(null);
    const [isAlreadyRegistered,setIsAlreadyRegistered] = useState(false);
    const [isLoading,setIsLoading] = useState(false);
    const [name,setName] = useState("");
    const [otp,setOtp] = useState("");
    const navigate = useNavigate();
    const sendOtp = async()=>{
setIsLoading(true);
// return;
    try{
 const res=await axiosClient.post('sendOtp',{
   email
});
setToken(res.data.token);
setIsAlreadyRegistered(res.data.isAlreadyRegistered)
setName("");
setOtp("");
setCurrentStep(2)
}catch(error){
      const errorMessage = error.response?.data?.message || 'An unexpected error occurred. Please try again.';
toast.error(errorMessage)
// console.log(error)
    }finally{
            setIsLoading(false);

    }
    }
    const verify = async()=>{
       setIsLoading(true);
     try{
 const res=await axiosClient.post('loginWithOtp',{
   token,otp,name
});
 localStorage.setItem("token",res.data.token);
 console.log(res.data.token);
 await checkIfLoggedIn();
 toast.success(res.data.message);
 navigate('/user/dashboard');
setCurrentStep(2)
}catch(error){
      const errorMessage = error.response?.data?.message || 'An unexpected error occurred. Please try again.';
toast.error(errorMessage)
// console.log(error)
    }finally{
            setIsLoading(false);

    }
    }
    return (
        <>
        <form onSubmit={(e)=>{
e.preventDefault();
if(currentStep == 1){
sendOtp();
}
if(currentStep == 2){
verify();
}
}}>
      <div className="flex flex-col gap-5 justify-center h-screen  items-center " style={{
backgroundImage: `url(${Loginbg})`
      }}>
        <h2 className="text-center text-2xl bg-transparent hover:scale-110 hover: transition-transform duration-500 ease-in-out cursor-none" style={{
textShadow:'5px 5px 13px white'
}}>Dino AI</h2>

<div className="w-100  bg-gray-600/50 rounded-2xl p-4 hover:scale-110 hover: transition-transform duration-500 ease-in-out">
{/* <hr className="mt-4" /> */}
<div className="mt-4"></div>
{currentStep == 1 && (
<div className="form-group">
    <label>Email Id</label>
    <input type="text" className="form-input" value={email}  onChange={(e)=>{ setEmail(e.target.value)}} placeholder="Enter email id..."/>
</div>
)}
{currentStep==2 && (
    <>
  {isAlreadyRegistered == false && (  <div className="form-group">
    <label>Name</label>
    <input type="text" className="form-input" value={name} onChange={(e)=>{ setName(e.target.value)}} placeholder="Enter name..."/>
</div>
)}
<div className="form-group ">
    <label>Otp</label>
    <input type="number" className="form-input" value={otp} onChange={(e)=>{ setOtp(e.target.value)}} placeholder="Enter otp..."/>
</div>
    </>
)}
<button 
  className="btn btn-info relative overflow-hidden px-6 py-2 "
  disabled={isLoading}
>
  {!isLoading && "Continue"}

  {isLoading && (
    <>
      Loading...

      {/* animated loading bar */}
      <div className="absolute bottom-0 left-0 h-1  w-full overflow-hidden">
        <div className="h-full bg-white animate-[loading_1s_linear_infinite] w-1/2"></div>
      </div>
    </>
  )}
</button>
</div>
      </div>
      <div className='absolute bottom-2 w-full text-center '>
       <b className='cursor-pointer' href="https://indiacoders.in" onClick={()=>{
        window.electronAPI.openBrowserUrl('https://indiacoders.in');
       }}>&copy; indiacoders.in</b> 
      </div>
      </form>
        </>
    )
}
export default Login;