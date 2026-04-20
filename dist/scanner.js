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
exports.scan = scan;
const fs = __importStar(require("fs-extra"));
const glob_1 = require("glob");
const chalk_1 = __importDefault(require("chalk"));
const languageDetector_1 = require("./parsers/languageDetector");
const apiKeys_1 = require("./detectors/apiKeys");
const sqlInjection_1 = require("./detectors/sqlInjection");
const xss_1 = require("./detectors/xss");
const weakCrypto_1 = require("./detectors/weakCrypto");
const sensitiveFiles_1 = require("./detectors/sensitiveFiles");
const insecureDeps_1 = require("./detectors/insecureDeps");
const fixer_1 = require("./fixer");
// All rules combined
const allRules = [
    ...apiKeys_1.apiKeyRules,
    ...sqlInjection_1.sqlInjectionRules,
    ...xss_1.xssRules,
    ...weakCrypto_1.weakCryptoRules,
    ...insecureDeps_1.insecureDependencyRules
];
let findingCounter = 0;
async function scan(options) {
    const startTime = Date.now();
    const findings = [];
    let filesScanned = 0;
    console.log(chalk_1.default.blue(`\n  Scanning: ${options.path}\n`));
    const stats = await fs.stat(options.path);
    if (stats.isFile()) {
        const fileFindings = await scanFile(options.path, options);
        findings.push(...fileFindings);
        filesScanned = 1;
    }
    else if (stats.isDirectory()) {
        const includePatterns = options.include || ['**/*.{js,jsx,ts,tsx,py,go}'];
        const excludePatterns = options.exclude || ['node_modules', '.git', 'dist', 'build'];
        const files = [];
        for (const pattern of includePatterns) {
            const matched = await (0, glob_1.glob)(pattern, {
                cwd: options.path,
                ignore: excludePatterns,
                absolute: true,
                nodir: true
            });
            files.push(...matched);
        }
        const uniqueFiles = [...new Set(files)];
        console.log(chalk_1.default.gray(`Found ${uniqueFiles.length} files to scan\n`));
        for (const file of uniqueFiles) {
            if ((0, languageDetector_1.shouldIgnore)(file, options.exclude || []))
                continue;
            const fileFindings = await scanFile(file, options);
            findings.push(...fileFindings);
            filesScanned++;
        }
        // Check for sensitive files
        for (const pattern of sensitiveFiles_1.sensitiveFilePatterns) {
            const sensitiveFiles = await (0, glob_1.glob)(pattern.pattern, {
                cwd: options.path,
                ignore: excludePatterns,
                absolute: true,
                nodir: true
            });
            for (const sFile of sensitiveFiles) {
                findings.push({
                    id: `sf-${++findingCounter}`,
                    ruleId: pattern.pattern.split('/').pop() || pattern.pattern,
                    severity: pattern.severity,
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
        console.log(chalk_1.default.yellow('\n  Applying fixes...\n'));
        const fixableFindings = findings.filter(f => f.fixable);
        for (const finding of fixableFindings) {
            const result = await (0, fixer_1.applyFix)(finding.file, finding);
            if (result.success) {
                console.log(chalk_1.default.green(`  Fixed: ${finding.file} (${finding.title})`));
            }
            else {
                console.log(chalk_1.default.red(`  Failed to fix: ${finding.file} (${finding.title}) - ${result.error}`));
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
async function scanFile(filePath, options) {
    const findings = [];
    const language = (0, languageDetector_1.detectLanguage)(filePath);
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
            let match;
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
    }
    catch {
        // Skip files that can't be read
    }
    return findings;
}
function printSummary(findings, scanTime, filesScanned) {
    console.log(chalk_1.default.bold('\n  Scan Summary\n'));
    console.log(chalk_1.default.gray(`   Files scanned: ${filesScanned}`));
    console.log(chalk_1.default.gray(`   Time: ${scanTime}ms`));
    console.log(chalk_1.default.gray(`   Issues found: ${findings.length}\n`));
    const bySeverity = {
        critical: findings.filter(f => f.severity === 'critical'),
        high: findings.filter(f => f.severity === 'high'),
        medium: findings.filter(f => f.severity === 'medium'),
        low: findings.filter(f => f.severity === 'low'),
        info: findings.filter(f => f.severity === 'info')
    };
    if (bySeverity.critical.length > 0)
        console.log(chalk_1.default.red(`   Critical: ${bySeverity.critical.length}`));
    if (bySeverity.high.length > 0)
        console.log(chalk_1.default.red(`   High: ${bySeverity.high.length}`));
    if (bySeverity.medium.length > 0)
        console.log(chalk_1.default.yellow(`   Medium: ${bySeverity.medium.length}`));
    if (bySeverity.low.length > 0)
        console.log(chalk_1.default.blue(`   Low: ${bySeverity.low.length}`));
    if (bySeverity.info.length > 0)
        console.log(chalk_1.default.gray(`   Info: ${bySeverity.info.length}`));
    console.log('');
    if (findings.length > 0) {
        console.log(chalk_1.default.bold('  Findings\n'));
        for (const finding of findings.slice(0, 50)) {
            const color = getSeverityColor(finding.severity);
            const icon = getSeverityIcon(finding.severity);
            console.log(color(`${icon} [${finding.severity.toUpperCase()}] ${finding.title}`));
            console.log(chalk_1.default.gray(`   ${finding.file}:${finding.line}`));
            console.log(chalk_1.default.gray(`   ${finding.description}`));
            if (finding.fixable)
                console.log(chalk_1.default.green('   Auto-fixable'));
            console.log('');
        }
        if (findings.length > 50) {
            console.log(chalk_1.default.gray(`   ... and ${findings.length - 50} more findings`));
        }
    }
}
function getSeverityColor(severity) {
    switch (severity) {
        case 'critical': return chalk_1.default.red;
        case 'high': return chalk_1.default.red;
        case 'medium': return chalk_1.default.yellow;
        case 'low': return chalk_1.default.blue;
        default: return chalk_1.default.gray;
    }
}
function getSeverityIcon(severity) {
    switch (severity) {
        case 'critical': return 'CRITICAL';
        case 'high': return 'HIGH';
        case 'medium': return 'MEDIUM';
        case 'low': return 'LOW';
        default: return 'INFO';
    }
}
//# sourceMappingURL=scanner.js.map