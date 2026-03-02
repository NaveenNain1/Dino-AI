const fs = require("fs");
const path = require("path");
const { app } = require("electron");

let fileName = "aiSettings.json";
let filePath;
function initSettingFile(){
      const userDataPath = app.getPath("userData");

       filePath = path.join(userDataPath,fileName);
      if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({}, null, 2), "utf8");
      }
        console.log("📁 JSON storage:", filePath);

}
function readSetting() {
  try {
        if (!filePath) throw new Error("fileHandler not initialized");

    const raw = fs.readFileSync(filePath, "utf8");
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.error("Read JSON error:", err);
    return {};
  }
} 

function writeSetting(data = {}) {
  try {
    if (!filePath) throw new Error("fileHandler not initialized");

    const temp = filePath + ".tmp";
    fs.writeFileSync(temp, JSON.stringify(data, null, 2));
    fs.renameSync(temp, filePath);
    return true;
  } catch (err) {
    console.error("Write JSON error:", err);
    return false;
  }
}
function setSetting(key, value) {
  const data = readSetting();
  data[key] = value;
  return writeSetting(data);
}
module.exports = { initSettingFile,readSetting,writeSetting };