"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.watchDirectory = watchDirectory;
exports.watchFile = watchFile;
const fs = __importStar(require("fs-extra"));
const path = __importStar(require("path"));
const chalk_1 = __importDefault(require("chalk"));
const scanner_1 = require("./scanner");
async function watchDirectory(options) {
    const watchPath = options.path;
    const debounceMs = options.debounceMs || 1000;
    console.log(chalk_1.default.blue(`\n👁️  Watching ${watchPath} for changes...\n`));
    console.log(chalk_1.default.gray('Press Ctrl+C to stop watching.\n'));
    let debounceTimer = null;
    let isScanning = false;
    // Initial scan
    await runScan();
    // Watch for file changes
    fs.watch(watchPath, { recursive: true }, async (eventType, filename) => {
        if (!filename)
            return;
        // Skip common non-code files
        const ext = path.extname(filename).toLowerCase();
        const codeExtensions = ['.js', '.jsx', '.ts', '.tsx', '.py', '.go', '.json', '.yaml', '.yml'];
        if (!codeExtensions.includes(ext))
            return;
        // Skip common directories
        const skipDirs = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '__pycache__'];
        if (skipDirs.some(dir => filename.includes(dir)))
            return;
        // Debounce
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }
        debounceTimer = setTimeout(async () => {
            if (!isScanning) {
                await runScan(filename);
            }
        }, debounceMs);
    });
    async function runScan(changedFile) {
        isScanning = true;
        const timestamp = new Date().toLocaleTimeString();
        if (changedFile) {
            console.log(chalk_1.default.gray(`\n[${timestamp}] 📝 Changed: ${changedFile}`));
        }
        try {
            const result = await (0, scanner_1.scan)({ path: watchPath });
            if (result.issuesFound === 0) {
                console.log(chalk_1.default.green(`\n✅ No issues found at ${timestamp}\n`));
            }
            else {
                console.log(chalk_1.default.yellow(`\n⚠️  Found ${result.issuesFound} issue(s) at ${timestamp}\n`));
            }
        }
        catch (error) {
            console.log(chalk_1.default.red(`\n❌ Scan error: ${error}\n`));
        }
        isScanning = false;
    }
    // Keep process alive
    return new Promise(() => { });
}
async function watchFile(filePath, debounceMs = 1000) {
    console.log(chalk_1.default.blue(`\n👁️  Watching ${filePath} for changes...\n`));
    console.log(chalk_1.default.gray('Press Ctrl+C to stop watching.\n'));
    let debounceTimer = null;
    fs.watchFile(filePath, { interval: debounceMs }, async () => {
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }
        debounceTimer = setTimeout(async () => {
            console.log(chalk_1.default.gray(`\n[${new Date().toLocaleTimeString()}] Scanning...`));
            try {
                const result = await (0, scanner_1.scan)({ path: filePath });
                if (result.issuesFound === 0) {
                    console.log(chalk_1.default.green(`\n✅ No issues found\n`));
                }
                else {
                    console.log(chalk_1.default.yellow(`\n⚠️  Found ${result.issuesFound} issue(s)\n`));
                }
            }
            catch (error) {
                console.log(chalk_1.default.red(`\n❌ Scan error: ${error}\n`));
            }
        }, debounceMs);
    });
    return new Promise(() => { });
}
//# sourceMappingURL=index.js.map