const { app, BrowserWindow, ipcMain,shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
  const { connectGemini, sendAudio } = require("./geminiFullDuplex.cjs");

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

app.whenReady().then(createWindow);
ipcMain.handle("get-system-info", async () => {
  return {
    platform: process.platform,
    node: process.version,
    electron: process.versions.electron
  };
});
   
ipcMain.handle("get-installed-apps", async () => {
  return new Promise((resolve) => {

    const appsDir = "/Applications";

    fs.readdir(appsDir, (err, files) => {
      if (err) {
        console.log(err);
        return resolve([]);
      }

      const apps = files
        .filter(file => file.endsWith(".app"))
        .map(file => ({
          name: file.replace(".app", ""),
          path: path.join(appsDir, file)
        }));

      resolve(apps);
    });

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
ipcMain.handle('connectGemini',(event)=>{
  connectGemini(mainWindow);
  return [];
})
// send event to react
ipcMain.on("show-message", (event, data) => {
  console.log("Message from React:", data);
});
ipcMain.on("userAiAssistendAudioChunk", (event, data) => {
  // console.log("IPC sendAudioGemini receir");
  sendAudio(data)
});


ipcMain.on("open-browser-url",(event,data)=>{
  console.log("Opening Browser");
  shell.openExternal(data)

})