#!/usr/bin/env node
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
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const fs = __importStar(require("fs-extra"));
const scanner_1 = require("./scanner");
const reporter_1 = require("./reporter");
const watcher_1 = require("./watcher");
const program = new commander_1.Command();
program
    .name('sec-scan')
    .description('AI-powered code security scanner - detect API key leaks, SQL injection, XSS, and more')
    .version('1.0.0');
// Scan command
program
    .command('scan')
    .description('Scan files or directories for security vulnerabilities')
    .argument('<path>', 'Path to file or directory to scan')
    .option('-f, --fix', 'Automatically fix fixable issues', false)
    .option('-v, --verbose', 'Verbose output', false)
    .option('-i, --include <patterns>', 'File patterns to include (comma-separated)')
    .option('-e, --exclude <patterns>', 'Patterns to exclude (comma-separated)')
    .action(async (scanPath, options) => {
    try {
        const include = options.include ? options.include.split(',') : undefined;
        const exclude = options.exclude ? options.exclude.split(',') : undefined;
        const result = await (0, scanner_1.scan)({
            path: scanPath,
            fix: options.fix,
            verbose: options.verbose,
            include,
            exclude
        });
        // Save last scan result for report command
        await fs.writeJson('.sec-scan-result.json', result);
        // Exit with error code if critical issues found
        const hasCritical = result.findings.some((f) => f.severity === 'critical');
        if (hasCritical) {
            process.exit(1);
        }
    }
    catch (error) {
        console.error(chalk_1.default.red(`\nScan failed: ${error}\n`));
        process.exit(1);
    }
});
// Report command
program
    .command('report')
    .description('Generate a report from the last scan')
    .option('-f, --format <format>', 'Output format (json, html, text)', 'html')
    .option('-o, --output <path>', 'Output file path')
    .option('-v, --verbose', 'Verbose output', false)
    .action(async (options) => {
    try {
        const resultPath = '.sec-scan-result.json';
        if (!await fs.pathExists(resultPath)) {
            console.error(chalk_1.default.red('\nNo scan results found. Run "sec-scan scan" first.\n'));
            process.exit(1);
        }
        const result = await fs.readJson(resultPath);
        await (0, reporter_1.generateReport)(result, {
            format: options.format,
            output: options.output,
            verbose: options.verbose
        });
    }
    catch (error) {
        console.error(chalk_1.default.red(`\nReport generation failed: ${error}\n`));
        process.exit(1);
    }
});
// Watch command
program
    .command('watch')
    .description('Watch files for changes and scan in real-time')
    .argument('<path>', 'Path to file or directory to watch')
    .option('-d, --debounce <ms>', 'Debounce delay in milliseconds', '1000')
    .action(async (watchPath, options) => {
    try {
        const debounceMs = parseInt(options.debounce, 10);
        const stats = await fs.stat(watchPath);
        if (stats.isFile()) {
            await (0, watcher_1.watchFile)(watchPath, debounceMs);
        }
        else {
            await (0, watcher_1.watchDirectory)({ path: watchPath, debounceMs });
        }
    }
    catch (error) {
        console.error(chalk_1.default.red(`\nWatch failed: ${error}\n`));
        process.exit(1);
    }
});
// Info command
program
    .command('info')
    .description('Display sec-scan information')
    .action(() => {
    console.log(`
  sec-scan v1.0.0 - AI-powered code security scanner

  Features:
    - API Key / Secret leak detection
    - SQL injection vulnerability detection
    - XSS vulnerability detection
    - Weak cryptography detection
    - Sensitive file exposure detection
    - Insecure dependency detection

  Supported Languages:
    - JavaScript / TypeScript
    - Python
    - Go

  Commands:
    sec-scan scan <path>       Scan for vulnerabilities
    sec-scan scan <path> --fix Auto-fix issues
    sec-scan report --format html Generate HTML report
    sec-scan watch <path>      Watch for changes

  Pricing:
    Free   - Basic scanning
    Pro $19/mo - Real-time monitoring + CI/CD + Reports
    `);
});
// Show banner
console.log(chalk_1.default.bold('\n  sec-scan v1.0.0 - AI-powered code security scanner\n'));
program.parse();
//# sourceMappingURL=index.js.map