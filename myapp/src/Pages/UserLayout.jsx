import { Menu, User, UserCircle } from "lucide-react";
import Loginbg from '../assets/loginbg.jpg'
import { Link, Outlet } from "react-router-dom";
import VoicePellatComponent from "./VoicePellatComponent";
import GeminiSpeaker from "./GeminiSpeaker";
 
const UserLayout = ()=>{
    const menus = [
        {
            name:'Dashboard',
            pathTo:'/user/dashboard'
        },
         {
            name:'System Apps',
            pathTo:'/user/system_apps'
        },
        {
            name:'Contacts',
            pathTo:'/user/contacts'
        },
        {
            name:'Devices',
            pathTo:'/user/devices'
        }
        ,
        {
            name:'AI Setting',
            pathTo:'/user/ai-setting'
        }
    ]
return (
    <>
    <div className="h-screen bg-cover bg-center bg-no-repeat bg-fixed flex flex-col" style={{
    backgroundImage: `url(${Loginbg})`
          }}>
    <nav className="flex justify-between p-4   border-2 ">
        <h2 className="text-2xl">DINO AI</h2>
        <div>
    <UserCircle className="cursor-pointer text-2xl"/>

     
    </div>
    </nav>
    <div className="flex justify-start overflow-hidden">
        <div className="hidden sm:block w-70 border-x-2 h-screen overflow-y-auto ">
            <h2 className="text-2xl p-4">Main Menu</h2>
            <hr />
        <div className="flex flex-col">
               {menus.map((item)=>(
          <Link  className="border-b-2 text-xl p-2 cursor-pointer w-full" key={item.pathTo} to={item.pathTo}>{item.name}</Link>

               ))}
            </div>
        </div>
        <div className="p-3 h-auto overflow-auto w-full">
            <Outlet />
        </div>
    </div>
    </div>
    <VoicePellatComponent/>
    <GeminiSpeaker/>
     </>
)
}
export default UserLayout;