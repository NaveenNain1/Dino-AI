const { app, BrowserWindow, ipcMain,shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
  const { connectGemini, sendAudio,closeGemini } = require("./geminiFullDuplex.cjs");
  const { getApps } = require("./systemApps.cjs");
  const { initSettingFile,readSetting,writeSetting } = require("./aiSettingFileHandler.cjs");
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
     title: "DinoAI", 
     
     webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      devTools:true
    },
  });

  // dev mode
  mainWindow.loadURL("http://localhost:5173/");

  // prod mode (after build)
  // mainWindow.loadFile("dist/index.html");
}

app.whenReady().then(()=>{createWindow(); initSettingFile();});
ipcMain.handle("get-system-info", async () => {
  return {
    platform: process.platform,
    node: process.version,
    electron: process.versions.electron
  };
});
   
ipcMain.handle("get-installed-apps", async () => {
  return new Promise((resolve) => {

   resolve(getApps());

  });
});
ipcMain.handle("open-app",(event,path)=>{
  try{
exec(`open ${path}`)
return {
  message:"App Opened",
  path:path
}
  }catch(error){
return {
  message:"Error opening app: "+error,
  path:path
}
  }
})
ipcMain.handle('connectGemini',(event,otherSettings)=>{
  const setting = readSetting();
  if(!setting){
      mainWindow.webContents.send("gemini-closed","Gemini Api key not found! Please update it in AI settings")

    return [];
  }
  connectGemini(mainWindow,setting.apiKey,setting.audioModel,otherSettings);
  return [];
})
ipcMain.handle('closeGemini',(event)=>{
  closeGemini(mainWindow);
  return [];
})

// send event to react
ipcMain.on("show-message", (event, data) => {
  console.log("Message from React:", data);
});
ipcMain.on("userAiAssistendAudioChunk", (event, data,isSpeaking,sendCompleteMessage) => {
  // console.log("IPC sendAudioGemini receir");
  sendAudio(data,isSpeaking,sendCompleteMessage)
});


ipcMain.on("open-browser-url",(event,data)=>{
  console.log("Opening Browser");
  shell.openExternal(data)

})
ipcMain.handle("get-ai-settings",(event)=>{
  return readSetting()
});
ipcMain.handle("write-ai-settings",(event,data)=>{
  writeSetting(data)
  return {message:'Setting saved in offline!!'};
});