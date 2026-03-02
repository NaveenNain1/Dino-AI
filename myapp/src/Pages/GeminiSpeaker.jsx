import { useEffect } from "react";

export default function GeminiSpeaker() {

useEffect(()=>{

let audioCtx = new AudioContext({ sampleRate: 24000 });
let nextTime = 0; // when next chunk should play

window.electronAudio.getGeminiAudio((base64)=>{
    console.log("Gemini audio received");

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i=0;i<binary.length;i++){
        bytes[i] = binary.charCodeAt(i);
    }

    // PCM16 -> Float32
    const view = new DataView(bytes.buffer);
    const frameCount = bytes.length / 2;
    const audioBuffer = audioCtx.createBuffer(1, frameCount, 24000);
    const ch = audioBuffer.getChannelData(0);

    for(let i=0;i<frameCount;i++){
        ch[i] = view.getInt16(i*2, true) / 32768;
    }

    // 🔥 schedule properly
    const src = audioCtx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(audioCtx.destination);

    // if first chunk
    if(nextTime < audioCtx.currentTime){
        nextTime = audioCtx.currentTime;
    }

    src.start(nextTime);
    nextTime += audioBuffer.duration;
});

},[])

return null;
}