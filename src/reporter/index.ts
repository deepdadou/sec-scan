import * as fs from 'fs-extra';
import * as path from 'path';
import { ScanResult, ReporterOptions, Finding } from '../types';
import chalk from 'chalk';

export async function generateReport(result: ScanResult, options: ReporterOptions): Promise<void> {
  const outputPath = options.output || getDefaultOutputPath(options.format);
  
  switch (options.format) {
    case 'json':
      await generateJsonReport(result, outputPath);
      break;
    case 'html':
      await generateHtmlReport(result, outputPath);
      break;
    case 'text':
      await generateTextReport(result, outputPath);
      break;
    default:
      console.log(chalk.red('Unknown format. Use json, html, or text.'));
      return;
  }
  
  console.log(chalk.green(`\n📄 Report saved to: ${outputPath}\n`));
}

function getDefaultOutputPath(format: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return path.join(process.cwd(), `sec-scan-report-${timestamp}.${format}`);
}

async function generateJsonReport(result: ScanResult, outputPath: string): Promise<void> {
  const json = JSON.stringify(result, null, 2);
  await fs.writeFile(outputPath, json, 'utf-8');
}

async function generateTextReport(result: ScanResult, outputPath: string): Promise<void> {
  const lines: string[] = [
    '=' .repeat(60),
    '  SEC-SCAN SECURITY REPORT',
    '='.repeat(60),
    '',
    `Scan Time: ${result.timestamp}`,
    `Files Scanned: ${result.filesScanned}`,
    `Total Issues: ${result.issuesFound}`,
    `Scan Duration: ${result.scanTime}ms`,
    '',
    'ISSUES BY SEVERITY',
    '-'.repeat(40),
    `Critical: ${result.findings.filter(f => f.severity === 'critical').length}`,
    `High:     ${result.findings.filter(f => f.severity === 'high').length}`,
    `Medium:   ${result.findings.filter(f => f.severity === 'medium').length}`,
    `Low:      ${result.findings.filter(f => f.severity === 'low').length}`,
    `Info:     ${result.findings.filter(f => f.severity === 'info').length}`,
    '',
    'FINDINGS',
    '-'.repeat(40),
    ''
  ];
  
  for (const finding of result.findings) {
    lines.push(`[${finding.severity.toUpperCase()}] ${finding.title}`);
    lines.push(`  File: ${finding.file}:${finding.line}`);
    lines.push(`  ${finding.description}`);
    if (finding.cwe) lines.push(`  CWE: ${finding.cwe}`);
    if (finding.owasp) lines.push(`  OWASP: ${finding.owasp.join(', ')}`);
    lines.push('');
  }
  
  await fs.writeFile(outputPath, lines.join('\n'), 'utf-8');
}

async function generateHtmlReport(result: ScanResult, outputPath: string): Promise<void> {
  const severityCounts = {
    critical: result.findings.filter(f => f.severity === 'critical').length,
    high: result.findings.filter(f => f.severity === 'high').length,
    medium: result.findings.filter(f => f.severity === 'medium').length,
    low: result.findings.filter(f => f.severity === 'low').length
  };
  
  const findingsHtml = result.findings.map(f => `
    <div class="finding ${f.severity}">
      <div class="finding-header">
        <span class="severity-badge ${f.severity}">${f.severity.toUpperCase()}</span>
        <span class="finding-title">${escapeHtml(f.title)}</span>
      </div>
      <div class="finding-details">
        <p><strong>File:</strong> <code>${escapeHtml(f.file)}:${f.line}</code></p>
        <p><strong>Description:</strong> ${escapeHtml(f.description)}</p>
        ${f.cwe ? `<p><strong>CWE:</strong> ${escapeHtml(f.cwe)}</p>` : ''}
        ${f.owasp ? `<p><strong>OWASP:</strong> ${escapeHtml(f.owasp.join(', '))}</p>` : ''}
        ${f.fixable ? '<p class="fixable">✅ Auto-fixable</p>' : ''}
      </div>
      <div class="code-snippet">${escapeHtml(f.code)}</div>
    </div>
  `).join('\n');
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>sec-scan Security Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; background: #f5f5f5; color: #333; }
    .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
    header { background: linear-gradient(135deg, #1a1a2e, #16213e); color: white; padding: 40px 20px; border-radius: 10px; margin-bottom: 30px; }
    h1 { font-size: 2.5em; margin-bottom: 10px; }
    .subtitle { opacity: 0.8; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .stat-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; }
    .stat-card.critical { border-left: 5px solid #dc3545; }
    .stat-card.high { border-left: 5px solid #fd7e14; }
    .stat-card.medium { border-left: 5px solid #ffc107; }
    .stat-card.low { border-left: 5px solid #0dcaf0; }
    .stat-number { font-size: 3em; font-weight: bold; }
    .stat-label { color: #666; text-transform: uppercase; font-size: 0.8em; letter-spacing: 1px; }
    .findings { display: flex; flex-direction: column; gap: 15px; }
    .finding { background: white; border-radius: 10px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .finding.critical { border-left: 5px solid #dc3545; }
    .finding.high { border-left: 5px solid #fd7e14; }
    .finding.medium { border-left: 5px solid #ffc107; }
    .finding.low { border-left: 5px solid #0dcaf0; }
    .finding-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .severity-badge { padding: 4px 12px; border-radius: 20px; color: white; font-size: 0.75em; font-weight: bold; }
    .severity-badge.critical { background: #dc3545; }
    .severity-badge.high { background: #fd7e14; }
    .severity-badge.medium { background: #ffc107; color: #333; }
    .severity-badge.low { background: #0dcaf0; }
    .finding-title { font-weight: bold; font-size: 1.1em; }
    .finding-details { color: #666; font-size: 0.95em; }
    .finding-details p { margin: 5px 0; }
    .code-snippet { background: #f8f9fa; padding: 15px; border-radius: 5px; font-family: 'Monaco', 'Menlo', monospace; font-size: 0.85em; overflow-x: auto; margin-top: 10px; border: 1px solid #e9ecef; }
    .fixable { color: #198754; font-weight: bold; }
    .meta { opacity: 0.7; font-size: 0.85em; margin-top: 20px; text-align: center; }
    .footer { text-align: center; margin-top: 40px; padding: 20px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🔒 sec-scan Security Report</h1>
      <p class="subtitle">Generated on ${new Date(result.timestamp).toLocaleString()}</p>
    </header>
    
    <div class="stats">
      <div class="stat-card critical">
        <div class="stat-number">${severityCounts.critical}</div>
        <div class="stat-label">Critical</div>
      </div>
      <div class="stat-card high">
        <div class="stat-number">${severityCounts.high}</div>
        <div class="stat-label">High</div>
      </div>
      <div class="stat-card medium">
        <div class="stat-number">${severityCounts.medium}</div>
        <div class="stat-label">Medium</div>
      </div>
      <div class="stat-card low">
        <div class="stat-number">${severityCounts.low}</div>
        <div class="stat-label">Low</div>
      </div>
    </div>
    
    <div class="findings">
      ${findingsHtml || '<p>No security issues found! 🎉</p>'}
    </div>
    
    <div class="meta">
      <p>Scanned ${result.filesScanned} files in ${result.scanTime}ms</p>
      <p>Total issues: ${result.issuesFound}</p>
    </div>
    
    <div class="footer">
      <p>Generated by <strong>@mazhu/sec-scan</strong> - AI-powered code security scanner</p>
    </div>
  </div>
</body>
</html>`;
  
  await fs.writeFile(outputPath, html, 'utf-8');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
