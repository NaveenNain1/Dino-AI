import { useEffect } from "react";

export default function GeminiSpeaker() {

useEffect(()=>{

let audioCtx = new AudioContext({sampleRate:24000});
let queue = [];
let playing=false;

window.electronAudio.getGeminiAudio((base64)=>{
    console.log("Data received,",base64);
    console.log("Received audio from gemini")
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i=0;i<binary.length;i++){
    bytes[i]=binary.charCodeAt(i);
  }

  const view = new DataView(bytes.buffer);
  const buffer = audioCtx.createBuffer(1, bytes.length/2, 24000);
  const ch = buffer.getChannelData(0);

  for(let i=0;i<ch.length;i++){
    ch[i]=view.getInt16(i*2,true)/32768;
  }

  queue.push(buffer);
  playNext();
});

function playNext(){
 if(playing || queue.length===0) return;

 playing=true;
 const src=audioCtx.createBufferSource();
 src.buffer=queue.shift();
 src.connect(audioCtx.destination);
 src.start();

 src.onended=()=>{
   playing=false;
   playNext();
 };
}

},[])

return null;
}