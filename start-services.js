import { spawn } from "child_process";
import path from "path";
import fs from "fs";

const services = [
  { name: "auth", dir: "backend/services/auth", command: "npm", args: ["run", "dev"] },
  { name: "billing", dir: "backend/services/billing", command: "npm", args: ["run", "dev"] },
  { name: "interview", dir: "backend/services/interview", command: "npm", args: ["run", "dev"] },
  { name: "resume", dir: "backend/services/resume", command: "npm", args: ["run", "dev"] },
  { name: "roadmap", dir: "backend/services/roadmap", command: "npm", args: ["run", "dev"] },
  { name: "gateway", dir: "backend/gateway", command: "npm", args: ["run", "dev"] },
  { name: "frontend", dir: "frontend", command: "npm", args: ["run", "dev"] }
];

const logDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

console.log("Starting all FresherAI services...");

services.forEach(service => {
  const logStream = fs.createWriteStream(path.join(logDir, `${service.name}.log`), { flags: 'w' });
  
  console.log(`🚀 Starting ${service.name} in ${service.dir}...`);
  const child = spawn(service.command, service.args, {
    cwd: path.resolve(service.dir),
    shell: true
  });

  child.stdout.pipe(logStream);
  child.stderr.pipe(logStream);

  child.on("close", (code) => {
    console.log(`❌ ${service.name} exited with code ${code}`);
  });
  
  child.unref(); // Allow the parent process to exit
});

console.log("All services started in the background. Logs are written to the ./logs directory.");
