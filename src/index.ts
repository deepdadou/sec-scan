#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import * as path from 'path';
import * as fs from 'fs-extra';
import { scan } from './scanner';
import { generateReport } from './reporter';
import { watchDirectory, watchFile } from './watcher';
import { Finding } from './types';

const program = new Command();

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
  .action(async (scanPath: string, options) => {
    try {
      const include = options.include ? options.include.split(',') : undefined;
      const exclude = options.exclude ? options.exclude.split(',') : undefined;

      const result = await scan({
        path: scanPath,
        fix: options.fix,
        verbose: options.verbose,
        include,
        exclude
      });

      // Save last scan result for report command
      await fs.writeJson('.sec-scan-result.json', result);

      // Exit with error code if critical issues found
      const hasCritical = result.findings.some((f: Finding) => f.severity === 'critical');
      if (hasCritical) {
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red(`\nScan failed: ${error}\n`));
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
        console.error(chalk.red('\nNo scan results found. Run "sec-scan scan" first.\n'));
        process.exit(1);
      }

      const result = await fs.readJson(resultPath);

      await generateReport(result, {
        format: options.format,
        output: options.output,
        verbose: options.verbose
      });
    } catch (error) {
      console.error(chalk.red(`\nReport generation failed: ${error}\n`));
      process.exit(1);
    }
  });

// Watch command
program
  .command('watch')
  .description('Watch files for changes and scan in real-time')
  .argument('<path>', 'Path to file or directory to watch')
  .option('-d, --debounce <ms>', 'Debounce delay in milliseconds', '1000')
  .action(async (watchPath: string, options) => {
    try {
      const debounceMs = parseInt(options.debounce, 10);

      const stats = await fs.stat(watchPath);

      if (stats.isFile()) {
        await watchFile(watchPath, debounceMs);
      } else {
        await watchDirectory({ path: watchPath, debounceMs });
      }
    } catch (error) {
      console.error(chalk.red(`\nWatch failed: ${error}\n`));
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
console.log(chalk.bold('\n  sec-scan v1.0.0 - AI-powered code security scanner\n'));

program.parse();
