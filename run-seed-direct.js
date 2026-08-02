const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Read environment variables from .env.local
const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim();
  }
});

const routePath = path.join(process.cwd(), 'app/api/seed/route.js');
let content = fs.readFileSync(routePath, 'utf8');

// Convert Next.js Route to standard Node script (as ES Module)
content = content.replace("import { NextResponse } from 'next/server';", "const NextResponse = { json: async (body, status) => ({ json: async () => body, status }) };");
content = content.replace("import db from '@/lib/db';", "import db from './lib/db.js';");

// Append run instruction
content += `
async function run() {
  const mockRequest = {
    headers: {
      get: (name) => {
        if (name.toLowerCase() === 'authorization') return 'Bearer ' + process.env.ADMIN_PASSWORD;
        return null;
      }
    }
  };
  try {
    const res = await POST(mockRequest);
    const data = await res.json();
    console.log("SEEDING_STATUS: SUCCESS");
    console.log(data);
  } catch (err) {
    console.log("SEEDING_STATUS: ERROR");
    console.error(err);
  }
}
run();
`;

const tempPath = path.join(process.cwd(), 'temp-run-seed.js');
fs.writeFileSync(tempPath, content);

// Assign env variables to current process env and inherit standard IO
Object.assign(process.env, env);
try {
  console.log("Running seeding script against Supabase...");
  execSync('node temp-run-seed.js', { stdio: 'inherit' });
} catch (e) {
  console.error("Execution failed:", e);
} finally {
  // Clean up only the temp ESM compiled runner, keep run-seed-direct.js
  if (fs.existsSync(tempPath)) {
    fs.unlinkSync(tempPath);
  }
}
