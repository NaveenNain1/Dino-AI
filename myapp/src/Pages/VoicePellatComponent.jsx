import { Mic } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import axiosClient from "../../axiosClient";

const VoicePellatComponent = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isWebSocketConnectionSent, setIsWebSocketConnectionSent] = useState(false);
  const [currentVolume,setCurrentVolume]=useState(0);
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);
 
  const startRecording = async () => {
      let memory;
        const token = localStorage.getItem('token');

    try{
        const res = await axiosClient.get("/user/memory",{
      headers: {
          'Authorization': `Bearer ${token}`
      }
  });
 memory = res.data.memories;
    }catch(error){
 const errorMessage = error.response?.data?.message || 'An unexpected error occurred. Please try again.';
toast.error(errorMessage)
return;;
    }
    if(!memory){
      toast.error("Error getting memory")
  return;;
    }
    await window.electronAudio.connectGemini({memory,token});
    

  //  await window.electronAudio.connectGemini();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    setIsRecording(true);

    const audioContext = new AudioContext({ sampleRate: 16000 });
    audioContextRef.current = audioContext;

    const source = audioContext.createMediaStreamSource(stream);
    sourceRef.current = source;

    const processor = audioContext.createScriptProcessor(4096, 1, 1);
    processorRef.current = processor;

    source.connect(processor);
    processor.connect(audioContext.destination);
    let lastSpeakTime =null;
    processor.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0);
// -------- Detect Volume --------
  let sum = 0;
  for (let i = 0; i < input.length; i++) {
    sum += input[i] * input[i];
  }

  const rms = Math.sqrt(sum / input.length);
  const volume = rms * 100; // scale for readability
 let sendCompleteMessage = false;
  if(volume>4){
    
setCurrentVolume("Speaking");
    lastSpeakTime = Date.now();

  }else{
    setCurrentVolume("Not-Speaking");
 if (lastSpeakTime && (Date.now() - lastSpeakTime > 2500)) {
        sendCompleteMessage=true;
    }
 
  }
  // console.log("Volume:", volume);
  // --------------------------------
      const pcm16 = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        pcm16[i] = input[i] * 0x7fff;
      }

      const base64Chunk = btoa(
        String.fromCharCode(...new Uint8Array(pcm16.buffer))
      );

    //   console.log(base64Chunk);
      window.electronAudio.sendChunk(base64Chunk,volume>4,sendCompleteMessage);
      console.log("Bridge sent!!",sendCompleteMessage);
    };

    console.log("🎤 Mic started");
  };
 
/*
const startRecording = async () => {
    // 1. Initialize the Electron Bridge
    let memory;
        const token = localStorage.getItem('token');

    try{
        const res = await axiosClient.get("/user/memory",{
      headers: {
          'Authorization': `Bearer ${token}`
      }
  });
 memory = res.data.memories;
    }catch(error){
 const errorMessage = error.response?.data?.message || 'An unexpected error occurred. Please try again.';
toast.error(errorMessage)
return;;
    }
    if(!memory){
      toast.error("Error getting memory")
  return;;
    }
    await window.electronAudio.connectGemini({memory,token});
    
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    setIsRecording(true);

    // 2. Setup Audio Context at 16kHz (Gemini's preferred rate)
    const audioContext = new AudioContext({ sampleRate: 16000 });
    audioContextRef.current = audioContext;

    const source = audioContext.createMediaStreamSource(stream);
    
    // 3. THE FILTER: Cuts low-end noise (fans, hums, thumps)
    const voiceFilter = audioContext.createBiquadFilter();
    voiceFilter.type = 'highpass'; 
    voiceFilter.frequency.value = 150; // Cut everything below 150Hz
    voiceFilter.Q.value = 1.0;

    // 4. THE PROCESSOR: 4096 buffer size (~250ms chunks)
    const processor = audioContext.createScriptProcessor(4096, 1, 1);
    processorRef.current = processor;

    // CHAIN: Mic -> Filter -> Processor -> Output
    source.connect(voiceFilter);
    voiceFilter.connect(processor);
    processor.connect(audioContext.destination);

    processor.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0);
        const pcm16 = new Int16Array(input.length);
        
        // --- NOISE GATE LOGIC ---
        let sum = 0;
        for (let i = 0; i < input.length; i++) {
            sum += Math.abs(input[i]);
        }
        const averageVolume = sum / input.length;

        // If volume is below 0.01 (1%), we send zeros. 
        // This keeps the stream alive without sending background noise.
        const isSilent = averageVolume < 0.01; 

        for (let i = 0; i < input.length; i++) {
            if (isSilent) {
                pcm16[i] = 0; 
            } else {
                // Clamp and convert to 16-bit PCM
                const s = Math.max(-1, Math.min(1, input[i]));
                pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
            }
        }

        // Convert to Base64
        const base64Chunk = btoa(
            String.fromCharCode(...new Uint8Array(pcm16.buffer))
        );

        // Always send to the bridge to prevent "Wake-up Lag"
        window.electronAudio.sendChunk(base64Chunk);
        
        if (!isSilent) {
            console.log("🎙️ Sending Voice...");
        }
    };

    console.log("🎤 Mic started: Filtered and Gate-Active");
};
*/
  const stopRecording = async() => {
    console.log("🛑 stopping");
    await window.electronAudio.closeGemini();
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    setIsRecording(false);
  };
  useEffect(()=>{
    window.electronAudio.onGeminiClose(()=>{
        toast.error("Call closed from Dino side");
         if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    setIsRecording(false);
    })
  },[])
  return (
    <div className="fixed right-0 bottom-0 w-50 h-25 bg-gray-500/90 flex justify-center items-center">
      <div className="text-4xl">
        {isRecording ? (
          <div
            className="border flex justify-center items-center cursor-pointer w-15 h-15 rounded-2xl"
            onClick={stopRecording}
          >
            <div className="bg-white w-9 h-9 rounded animate-pulse"></div>
          </div>
        ) : (
          <Mic
            className="border cursor-pointer w-15 h-15 rounded-2xl p-1"
            onClick={startRecording}
          />
        )}
        {currentVolume}
      </div>
    </div>
  );
};

export default VoicePellatComponent;