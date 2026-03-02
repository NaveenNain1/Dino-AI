import { Mic } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

const VoicePellatComponent = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isWebSocketConnectionSent, setIsWebSocketConnectionSent] = useState(false);

  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);

  const startRecording = async () => {
   await window.electronAudio.connectGemini();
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

    processor.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0);

      const pcm16 = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        pcm16[i] = input[i] * 0x7fff;
      }

      const base64Chunk = btoa(
        String.fromCharCode(...new Uint8Array(pcm16.buffer))
      );

    //   console.log(base64Chunk);
      window.electronAudio.sendChunk(base64Chunk);
      console.log("Bridge sent!!");
    };

    console.log("🎤 Mic started");
  };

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
      </div>
    </div>
  );
};

export default VoicePellatComponent;