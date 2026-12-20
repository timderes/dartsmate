const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
const log = (m) => fs.appendFileSync(path.join(__dirname, "result.log"), m + "\n");
app.whenReady().then(() => {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  log("room code", code);
  let received = 0;
  for (const role of ["host", "guest"]) {
    const w = new BrowserWindow({ show: false, webPreferences: { partition: `persist:${role}`, sandbox: true } });
    w.webContents.on("console-message", (e) => {
      const m = e.message ?? "";
      log(m);
      if (m.includes("RECEIVED") && ++received === 2) { log("SUCCESS: both peers received"); app.quit(); }
    });
    void w.loadFile(path.join(__dirname, "index.html"), { hash: `${role}:${code}` });
  }
  setTimeout(() => { log("TIMEOUT: no connection in 40 s"); app.quit(); }, 35000);
});
