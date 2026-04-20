"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vulnerablePackages = exports.insecureDependencyRules = void 0;
// Patterns to detect insecure dependency usage in code
exports.insecureDependencyRules = [
    {
        id: 'insecure-protocol-http',
        severity: 'medium',
        title: 'Insecure Protocol - HTTP',
        description: 'Using HTTP instead of HTTPS. Data may be intercepted.',
        pattern: /https?:\/\/(?!localhost|127\.0\.0\.1|0\.0\.0\.0)([a-zA-Z0-9\-\.]+\.[a-zA-Z]{2,})/gi,
        languages: ['javascript', 'typescript', 'python', 'go'],
        fixable: false,
        cwe: 'CWE-295',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'debug-flag-enabled',
        severity: 'low',
        title: 'Debug Flag Enabled',
        description: 'Debug mode is enabled. May expose sensitive information.',
        pattern: /(?:debug\s*[:=]\s*true|DEBUG\s*=\s*True|gin\.SetMode\s*\(\s*gin\.DebugMode\s*\))/gi,
        languages: ['javascript', 'typescript', 'python', 'go'],
        fixable: true,
        cwe: 'CWE-489',
        owasp: ['A05:2021 - Security Misconfiguration']
    },
    {
        id: 'cors-wildcard',
        severity: 'high',
        title: 'CORS Wildcard Origin',
        description: 'CORS allows all origins. Sensitive data may be accessed by malicious sites.',
        pattern: /Access-Control-Allow-Origin\s*:\s*['"]?\*['"]?/gi,
        languages: ['javascript', 'typescript', 'go'],
        fixable: false,
        cwe: 'CWE-942',
        owasp: ['A01:2021 - Broken Access Control']
    },
    {
        id: 'no-https-redirect',
        severity: 'medium',
        title: 'Missing HTTPS Redirect',
        description: 'HTTP requests are not redirected to HTTPS.',
        pattern: /(?:app|server|http)\.listen|createServer(?!\s*\{[^}]*https)/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-295',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'cookie-no-secure',
        severity: 'medium',
        title: 'Cookie Missing Secure Flag',
        description: 'Cookie should have Secure flag set.',
        pattern: /cookie\s*[:=]\s*\{[^}]*(?:secure\s*:\s*false|[^}]*\}\s*;)/gi,
        languages: ['javascript', 'typescript'],
        fixable: true,
        cwe: 'CWE-614',
        owasp: ['A01:2021 - Broken Access Control']
    },
    {
        id: 'cookie-no-httponly',
        severity: 'medium',
        title: 'Cookie Missing HttpOnly Flag',
        description: 'Cookie should have HttpOnly flag to prevent XSS.',
        pattern: /cookie\s*[:=]\s*\{[^}]*(?:httpOnly\s*:\s*false|[^}]*\}\s*;)/gi,
        languages: ['javascript', 'typescript'],
        fixable: true,
        cwe: 'CWE-1004',
        owasp: ['A01:2021 - Broken Access Control']
    },
    {
        id: 'ssl-verify-disabled',
        severity: 'high',
        title: 'SSL Certificate Verification Disabled',
        description: 'SSL verification is disabled. MITM attacks possible.',
        pattern: /(?:rejectUnauthorized\s*:\s*false|ssl_verify\s*=\s*False|verify\s*=\s*false)/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: false,
        cwe: 'CWE-295',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'yaml-unsafe-load',
        severity: 'high',
        title: 'YAML Unsafe Load',
        description: 'yaml.load() without Loader is unsafe. Use yaml.safeLoad().',
        pattern: /yaml\s*\.\s*load\s*\(\s*(?!.*Loader)/gi,
        languages: ['python'],
        fixable: true,
        fixTemplate: 'yaml.safe_load()',
        cwe: 'CWE-502',
        owasp: ['A08:2021 - Software and Data Integrity Failures']
    },
    {
        id: 'subprocess-shell',
        severity: 'high',
        title: 'Shell Command Injection',
        description: 'shell=True in subprocess allows command injection.',
        pattern: /subprocess\s*\.\s*(?:call|run|Popen)\s*\([^)]*shell\s*=\s*True/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-78',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'os-system',
        severity: 'high',
        title: 'os.system with User Input',
        description: 'os.system() with user input can lead to command injection.',
        pattern: /os\.system\s*\(\s*(?:[^)]*(?:request\.|input|user|data|params)[^)]*)/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-78',
        owasp: ['A03:2021 - Injection']
    }
];
// Common vulnerable package patterns for package.json analysis
exports.vulnerablePackages = [
    { name: 'request', severity: 'high', reason: 'Deprecated, known security issues' },
    { name: 'moment', severity: 'medium', reason: 'No longer maintained, consider alternatives' },
    { name: 'lodash', severity: 'medium', reason: 'Update to latest version for security fixes' },
    { name: 'express', severity: 'low', reason: 'Ensure latest version for security patches' },
    { name: 'axios', severity: 'low', reason: 'Ensure latest version for security patches' },
    { name: 'serialize-javascript', severity: 'critical', reason: 'RCE vulnerability, update immediately' },
    { name: 'node-uuid', severity: 'medium', reason: 'Deprecated, use uuid package' },
    { name: 'mkdirp', severity: 'medium', reason: 'Older versions may have path traversal' },
    { name: 'prompt', severity: 'medium', reason: 'No longer maintained' },
    { name: 'sshpk', severity: 'high', reason: 'Known vulnerability in older versions' }
];
//# sourceMappingURL=insecureDeps.js.map