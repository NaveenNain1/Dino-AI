const fs = require("fs");
const path = require("path");

async function getApps() {
  const appsDir = "/Applications";

  try {
    const files = await fs.promises.readdir(appsDir);

    const apps = files
      .filter(file => file.endsWith(".app"))
      .map(file => ({
        name: file.replace(".app", ""),
        path: path.join(appsDir, file)
      }));

    return apps;
  } catch (err) {
    console.log(err);
    return [];
  }
}
module.exports = {getApps}