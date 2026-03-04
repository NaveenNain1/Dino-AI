const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {

  // 🔵 call main and get response
  getSystemInfo: () => ipcRenderer.invoke("get-system-info"),

  // 🔵 send data to main
  sendMessage: (msg) => ipcRenderer.send("show-message", msg),

  // 🔵 receive from main
  onReply: (callback) => ipcRenderer.on("reply", callback),

  openBrowserUrl: (url) => ipcRenderer.send("open-browser-url", url),

  getInsatlledAps:()=>ipcRenderer.invoke("get-installed-apps"),
  openApp:(path)=>ipcRenderer.invoke("open-app",path),

  getAISetting:()=>ipcRenderer.invoke("get-ai-settings"),
  updateAISetting:(data)=>ipcRenderer.invoke("write-ai-settings",data),
  
});
contextBridge.exposeInMainWorld("electronAudio",{
  sendChunk:(base64Chunk,isSpeaking,sendCompleteMessage)=>ipcRenderer.send("userAiAssistendAudioChunk",base64Chunk,isSpeaking,sendCompleteMessage),
  connectGemini:(otherSettings)=>ipcRenderer.invoke("connectGemini",otherSettings),
  closeGemini:()=>ipcRenderer.invoke("closeGemini"),
getGeminiAudio: (callback) => {
    // 1. We wrap the callback to strip the 'event' object (security best practice)
    const subscription = (event, data) => callback(data);
    
    ipcRenderer.on("gemini-audio", subscription);

    // 2. Return an "unsubscribe" function
    return () => {
      ipcRenderer.removeListener("gemini-audio", subscription);
    };
  },
  onGeminiClose: (callback)=>ipcRenderer.on("gemini-closed",callback)
});
