import * as fs from 'fs-extra';
import { glob } from 'glob';
import chalk from 'chalk';
import { Finding, ScanResult, ScanOptions, Rule } from './types';
import { detectLanguage, shouldIgnore } from './parsers/languageDetector';
import { apiKeyRules } from './detectors/apiKeys';
import { sqlInjectionRules } from './detectors/sqlInjection';
import { xssRules } from './detectors/xss';
import { weakCryptoRules } from './detectors/weakCrypto';
import { sensitiveFilePatterns } from './detectors/sensitiveFiles';
import { insecureDependencyRules } from './detectors/insecureDeps';
import { applyFix } from './fixer';

// All rules combined
const allRules: Rule[] = [
  ...apiKeyRules,
  ...sqlInjectionRules,
  ...xssRules,
  ...weakCryptoRules,
  ...insecureDependencyRules
];

let findingCounter = 0;

export async function scan(options: ScanOptions): Promise<ScanResult> {
  const startTime = Date.now();
  const findings: Finding[] = [];
  let filesScanned = 0;

  console.log(chalk.blue(`\n  Scanning: ${options.path}\n`));

  const stats = await fs.stat(options.path);

  if (stats.isFile()) {
    const fileFindings = await scanFile(options.path, options);
    findings.push(...fileFindings);
    filesScanned = 1;
  } else if (stats.isDirectory()) {
    const includePatterns = options.include || ['**/*.{js,jsx,ts,tsx,py,go}'];
    const excludePatterns = options.exclude || ['node_modules', '.git', 'dist', 'build'];

    const files: string[] = [];
    for (const pattern of includePatterns) {
      const matched = await glob(pattern, {
        cwd: options.path,
        ignore: excludePatterns,
        absolute: true,
        nodir: true
      });
      files.push(...matched);
    }

    const uniqueFiles = [...new Set(files)];

    console.log(chalk.gray(`Found ${uniqueFiles.length} files to scan\n`));

    for (const file of uniqueFiles) {
      if (shouldIgnore(file, options.exclude || [])) continue;

      const fileFindings = await scanFile(file, options);
      findings.push(...fileFindings);
      filesScanned++;
    }

    // Check for sensitive files
    for (const pattern of sensitiveFilePatterns) {
      const sensitiveFiles = await glob(pattern.pattern, {
        cwd: options.path,
        ignore: excludePatterns,
        absolute: true,
        nodir: true
      });

      for (const sFile of sensitiveFiles) {
        findings.push({
          id: `sf-${++findingCounter}`,
          ruleId: pattern.pattern.split('/').pop() || pattern.pattern,
          severity: pattern.severity as Finding['severity'],
          title: pattern.title,
          description: pattern.description,
          file: sFile,
          line: 1,
          column: 1,
          code: '[Sensitive file detected]',
          language: 'unknown',
          fixable: false,
          cwe: 'CWE-552',
          owasp: ['A01:2021 - Broken Access Control']
        });
      }
    }
  }

  const scanTime = Date.now() - startTime;

  // Apply fixes if requested
  if (options.fix && findings.some(f => f.fixable)) {
    console.log(chalk.yellow('\n  Applying fixes...\n'));
    const fixableFindings = findings.filter(f => f.fixable);

    for (const finding of fixableFindings) {
      const result = await applyFix(finding.file, finding);
      if (result.success) {
        console.log(chalk.green(`  Fixed: ${finding.file} (${finding.title})`));
      } else {
        console.log(chalk.red(`  Failed to fix: ${finding.file} (${finding.title}) - ${result.error}`));
      }
    }
  }

  // Print summary
  printSummary(findings, scanTime, filesScanned);

  return {
    filesScanned,
    issuesFound: findings.length,
    findings,
    scanTime,
    timestamp: new Date().toISOString()
  };
}

async function scanFile(filePath: string, options: ScanOptions): Promise<Finding[]> {
  const findings: Finding[] = [];
  const language = detectLanguage(filePath);

  if (language === 'unknown' && !filePath.match(/\.(json|yaml|yml|env)$/i)) {
    return findings;
  }

  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const lines = content.split('\n');

    for (const rule of allRules) {
      if (rule.languages !== ['unknown'] && !rule.languages.includes(language)) {
        continue;
      }

      // Create a fresh RegExp instance to avoid lastIndex pollution
      const regex = new RegExp(rule.pattern.source, rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g');

      let match: RegExpExecArray | null;
      while ((match = regex.exec(content)) !== null) {
        const beforeMatch = content.substring(0, match.index);
        const lineNumber = beforeMatch.split('\n').length;
        const lineStart = beforeMatch.lastIndexOf('\n') + 1;
        const column = match.index - lineStart + 1;

        const lineIndex = Math.min(lineNumber - 1, lines.length - 1);
        const code = lines[lineIndex]?.trim() || match[0];

        findings.push({
          id: `${rule.id}-${++findingCounter}`,
          ruleId: rule.id,
          severity: rule.severity,
          title: rule.title,
          description: rule.description,
          file: filePath,
          line: lineNumber,
          column,
          code,
          language,
          fixable: rule.fixable,
          cwe: rule.cwe,
          owasp: rule.owasp
        });
      }
    }
  } catch {
    // Skip files that can't be read
  }

  return findings;
}

function printSummary(findings: Finding[], scanTime: number, filesScanned: number): void {
  console.log(chalk.bold('\n  Scan Summary\n'));
  console.log(chalk.gray(`   Files scanned: ${filesScanned}`));
  console.log(chalk.gray(`   Time: ${scanTime}ms`));
  console.log(chalk.gray(`   Issues found: ${findings.length}\n`));

  const bySeverity = {
    critical: findings.filter(f => f.severity === 'critical'),
    high: findings.filter(f => f.severity === 'high'),
    medium: findings.filter(f => f.severity === 'medium'),
    low: findings.filter(f => f.severity === 'low'),
    info: findings.filter(f => f.severity === 'info')
  };

  if (bySeverity.critical.length > 0) console.log(chalk.red(`   Critical: ${bySeverity.critical.length}`));
  if (bySeverity.high.length > 0) console.log(chalk.red(`   High: ${bySeverity.high.length}`));
  if (bySeverity.medium.length > 0) console.log(chalk.yellow(`   Medium: ${bySeverity.medium.length}`));
  if (bySeverity.low.length > 0) console.log(chalk.blue(`   Low: ${bySeverity.low.length}`));
  if (bySeverity.info.length > 0) console.log(chalk.gray(`   Info: ${bySeverity.info.length}`));

  console.log('');

  if (findings.length > 0) {
    console.log(chalk.bold('  Findings\n'));

    for (const finding of findings.slice(0, 50)) {
      const color = getSeverityColor(finding.severity);
      const icon = getSeverityIcon(finding.severity);

      console.log(color(`${icon} [${finding.severity.toUpperCase()}] ${finding.title}`));
      console.log(chalk.gray(`   ${finding.file}:${finding.line}`));
      console.log(chalk.gray(`   ${finding.description}`));
      if (finding.fixable) console.log(chalk.green('   Auto-fixable'));
      console.log('');
    }

    if (findings.length > 50) {
      console.log(chalk.gray(`   ... and ${findings.length - 50} more findings`));
    }
  }
}

function getSeverityColor(severity: string): (text: string) => string {
  switch (severity) {
    case 'critical': return chalk.red;
    case 'high': return chalk.red;
    case 'medium': return chalk.yellow;
    case 'low': return chalk.blue;
    default: return chalk.gray;
  }
}

function getSeverityIcon(severity: string): string {
  switch (severity) {
    case 'critical': return 'CRITICAL';
    case 'high': return 'HIGH';
    case 'medium': return 'MEDIUM';
    case 'low': return 'LOW';
    default: return 'INFO';
  }
}
