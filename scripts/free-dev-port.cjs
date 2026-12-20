/**
 * Frees the dev server port if a leftover process of THIS project still holds
 * it (e.g. after closing the dev app via the window "X" / Alt+F4 on Windows).
 * Processes of other projects are never killed.
 */
const { execFileSync } = require("node:child_process");

const PORT = Number(process.env.DEV_PORT ?? 8888);
const PROJECT_DIR = process.cwd().toLowerCase().replaceAll("\\", "/");
const isWindows = process.platform === "win32";

const run = (cmd, args) =>
  execFileSync(cmd, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });

const findPids = () => {
  try {
    if (isWindows) {
      const out = run("powershell", [
        "-NoProfile",
        "-Command",
        `(Get-NetTCPConnection -LocalPort ${PORT} -State Listen -ErrorAction SilentlyContinue).OwningProcess`,
      ]);
      return [...new Set(out.split(/\s+/).filter(Boolean))];
    }
    return run("lsof", ["-ti", `tcp:${PORT}`, "-sTCP:LISTEN"])
      .split(/\s+/)
      .filter(Boolean);
  } catch {
    return [];
  }
};

const commandLine = (pid) => {
  try {
    if (isWindows) {
      return run("powershell", [
        "-NoProfile",
        "-Command",
        `(Get-CimInstance Win32_Process -Filter "ProcessId=${pid}").CommandLine`,
      ]);
    }
    return run("ps", ["-o", "command=", "-p", pid]);
  } catch {
    return "";
  }
};

for (const pid of findPids()) {
  const cmd = commandLine(pid).toLowerCase().replaceAll("\\", "/");

  if (cmd.includes(PROJECT_DIR)) {
    process.kill(Number(pid));
    console.log(
      `[free-dev-port] Stopped leftover dev process ${pid} on port ${PORT}.`,
    );
  } else {
    console.error(
      `[free-dev-port] Port ${PORT} is used by another program (PID ${pid}). Not stopping it.`,
    );
    process.exit(1);
  }
}
