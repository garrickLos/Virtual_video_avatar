#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const args = process.argv.slice(2);
const frontendPath = path.resolve(__dirname, '..', 'nexus-avatar');
const nodeModulesPath = path.join(frontendPath, 'node_modules');

function runNpm(npmArgs) {
    return new Promise((resolve, reject) => {
        const child = spawn('npm', npmArgs, {
            cwd: frontendPath,
            stdio: 'inherit',
            shell: process.platform === 'win32'
        });

        child.once('error', reject);
        child.once('close', (code, signal) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(signal
                    ? `npm ${npmArgs.join(' ')} stopped by signal ${signal}`
                    : `npm ${npmArgs.join(' ')} exited with code ${code}`));
            }
        });
    });
}

async function main() {
    if (args[0] !== 'f' || args[1] !== 'start') {
        console.error('Gebruik: vra f start');
        process.exitCode = 2;
        return;
    }

    if (!fs.existsSync(frontendPath)) {
        throw new Error(`Frontendmap niet gevonden: ${frontendPath}`);
    }

    if (!fs.existsSync(path.join(frontendPath, 'package-lock.json'))) {
        throw new Error(`package-lock.json niet gevonden in: ${frontendPath}`);
    }

    if (!fs.existsSync(nodeModulesPath)) {
        console.log('Eerste keer opstarten: dependencies installeren met npm ci...');
        await runNpm(['ci']);
    }

    console.log('Frontend starten:', frontendPath);
    await runNpm(['run', 'tauri', 'dev']);
}

main().catch((error) => {
    console.error('Fout bij het starten van de frontend:', error.message);
    process.exitCode = 1;
});
