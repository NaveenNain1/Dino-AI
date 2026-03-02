import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const AISetting = ()=>{
    const [apiKey,setApiKey] = useState("");
    const [audioModel,setAudioModel] = useState("");
    const [availableAudioModel,setAvailableAudioModel] = useState([
    {value:'',text:'Select Model...'}
    ]);
    const storeAiSetting = async()=>{
        try{
       const res= await window.electronAPI.updateAISetting({
            apiKey,
            audioModel
        });
        toast.success(res.message);
    }catch(error){
        toast.error("Error saving gemini setting")
    }
    }
    const loadAiSetting = async()=>{
                try{
const res = await window.electronAPI.getAISetting();
setApiKey(res.apiKey);
setAudioModel(res.audioModel);
                }catch(error){
        toast.error("Error getting gemini setting")

                }
    }
    useEffect(()=>{
        loadAiSetting();
    },[])
    useEffect(()=>{

if(apiKey=="") return;
const fetchModel = async()=>{
  setAvailableAudioModel([
    {value:'',text:'Loading...'}
    ]) ;
try{
    const res = await axios.get("https://generativelanguage.googleapis.com/v1beta/models?key="+apiKey);
    let ModelLists = res.data.models.map((obj)=>{
        return {
            value:obj.name,
            text:obj.displayName,
            supportedGenerationMethods:obj.supportedGenerationMethods
        }
    });;
    setAvailableAudioModel(ModelLists.filter((item)=>item.supportedGenerationMethods.includes("bidiGenerateContent")))
}catch(Error){
  setAvailableAudioModel([
    {value:'',text:'Select Model...'}
    ]) ;
    toast.error("Your API token is not working!!!");
    console.log(Error)
}
}
fetchModel();
    },[apiKey]);
     return (<>
                 <h2 className="text-2xl underline" >AI Settings.</h2>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                    <form onSubmit={(e)=>{
                        e.preventDefault();
storeAiSetting();
                    }}>
<div className="border p-3">
    <h2 className="text-xl">Gemini Setting.</h2>
    <hr />
    <div className="form-group">
<label >Gemini API Key</label>
<input type="text" className="form-input" value={apiKey} onChange={(e)=>setApiKey(e.target.value)} placeholder="Enter API Key..." required />
    </div>
     <div className="form-group">
<label >Gemini Audio Model</label>
<select type="text" className="form-input" value={audioModel} onChange={(e)=>setAudioModel(e.target.value)}  required>
{availableAudioModel.map((i)=>{
   return <option value={i.value}>{i.text}</option>
})}
</select>
    </div>
    <button   className="btn btn-info relative overflow-hidden px-6 py-2 "
>Save</button>
</div>
</form>
                 </div>

     </>)
}
export default AISetting;