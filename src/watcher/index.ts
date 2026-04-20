import * as fs from 'fs-extra';
import * as path from 'path';
import chalk from 'chalk';
import { WatchOptions } from '../types';
import { scan } from '../scanner';

export async function watchDirectory(options: WatchOptions): Promise<void> {
  const watchPath = options.path;
  const debounceMs = options.debounceMs || 1000;
  
  console.log(chalk.blue(`\n👁️  Watching ${watchPath} for changes...\n`));
  console.log(chalk.gray('Press Ctrl+C to stop watching.\n'));
  
  let debounceTimer: NodeJS.Timeout | null = null;
  let isScanning = false;
  
  // Initial scan
  await runScan();
  
  // Watch for file changes
  fs.watch(watchPath, { recursive: true }, async (eventType, filename) => {
    if (!filename) return;
    
    // Skip common non-code files
    const ext = path.extname(filename).toLowerCase();
    const codeExtensions = ['.js', '.jsx', '.ts', '.tsx', '.py', '.go', '.json', '.yaml', '.yml'];
    if (!codeExtensions.includes(ext)) return;
    
    // Skip common directories
    const skipDirs = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '__pycache__'];
    if (skipDirs.some(dir => filename.includes(dir))) return;
    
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
  
  async function runScan(changedFile?: string) {
    isScanning = true;
    
    const timestamp = new Date().toLocaleTimeString();
    if (changedFile) {
      console.log(chalk.gray(`\n[${timestamp}] 📝 Changed: ${changedFile}`));
    }
    
    try {
      const result = await scan({ path: watchPath });
      
      if (result.issuesFound === 0) {
        console.log(chalk.green(`\n✅ No issues found at ${timestamp}\n`));
      } else {
        console.log(chalk.yellow(`\n⚠️  Found ${result.issuesFound} issue(s) at ${timestamp}\n`));
      }
    } catch (error) {
      console.log(chalk.red(`\n❌ Scan error: ${error}\n`));
    }
    
    isScanning = false;
  }
  
  // Keep process alive
  return new Promise(() => {});
}

export async function watchFile(filePath: string, debounceMs: number = 1000): Promise<void> {
  console.log(chalk.blue(`\n👁️  Watching ${filePath} for changes...\n`));
  console.log(chalk.gray('Press Ctrl+C to stop watching.\n'));
  
  let debounceTimer: NodeJS.Timeout | null = null;
  
  fs.watchFile(filePath, { interval: debounceMs }, async () => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    debounceTimer = setTimeout(async () => {
      console.log(chalk.gray(`\n[${new Date().toLocaleTimeString()}] Scanning...`));
      
      try {
        const result = await scan({ path: filePath });
        
        if (result.issuesFound === 0) {
          console.log(chalk.green(`\n✅ No issues found\n`));
        } else {
          console.log(chalk.yellow(`\n⚠️  Found ${result.issuesFound} issue(s)\n`));
        }
      } catch (error) {
        console.log(chalk.red(`\n❌ Scan error: ${error}\n`));
      }
    }, debounceMs);
  });
  
  return new Promise(() => {});
}
