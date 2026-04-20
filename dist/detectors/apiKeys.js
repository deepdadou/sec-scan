"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiKeyRules = void 0;
exports.generateApiKeyFix = generateApiKeyFix;
exports.apiKeyRules = [
    {
        id: 'secret-api-key',
        severity: 'critical',
        title: 'Hardcoded API Key',
        description: 'Hardcoded API key detected. Use environment variables instead.',
        pattern: /(?:api[_-]?key|apikey|api_secret|apiKey)\s*[:=]\s*['"]([a-zA-Z0-9_\-]{20,})['"]/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'aws-access-key',
        severity: 'critical',
        title: 'AWS Access Key',
        description: 'AWS access key ID detected in code.',
        pattern: /(?:AWS_ACCESS_KEY|AWS_ACCESS_KEY_ID)\s*[:=]\s*['"](AKIA[0-9A-Z]{16})['"]/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'aws-secret-key',
        severity: 'critical',
        title: 'AWS Secret Key',
        description: 'AWS secret access key detected in code.',
        pattern: /(?:AWS_SECRET_ACCESS_KEY|AWS_SECRET_KEY)\s*[:=]\s*['"]([a-zA-Z0-9/+=]{40})['"]/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'github-token',
        severity: 'high',
        title: 'GitHub Token',
        description: 'GitHub personal access token detected in code.',
        pattern: /gh[pousr]_[A-Za-z0-9_]{36,}/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'private-key',
        severity: 'critical',
        title: 'Private Key',
        description: 'Private key (RSA, SSH, etc.) detected in code.',
        pattern: /-----BEGIN (?:RSA |DSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: false,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'generic-secret',
        severity: 'high',
        title: 'Generic Secret',
        description: 'Potential hardcoded secret or password detected.',
        pattern: /(?:password|passwd|pwd|secret|token|auth)\s*[:=]\s*['"]((?!process\.env|undefined|null)[^'"]{8,})['"]/gi,
        languages: ['javascript', 'typescript', 'python', 'go'],
        fixable: true,
        cwe: 'CWE-259',
        owasp: ['A07:2021 - Identification and Authentication Failures']
    },
    {
        id: 'jwt-secret',
        severity: 'high',
        title: 'JWT Secret',
        description: 'JWT secret key hardcoded. Use secure secret management.',
        pattern: /(?:jwt|JWT)[_-]?(?:secret|key)\s*[:=]\s*['"]([a-zA-Z0-9_\-.]{16,})['"]/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'slack-token',
        severity: 'high',
        title: 'Slack Token',
        description: 'Slack API token detected in code.',
        pattern: /xox[baprs]-[0-9]{10,13}-[0-9]{10,13}-[a-zA-Z0-9]{24,}/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'openai-key',
        severity: 'critical',
        title: 'OpenAI API Key',
        description: 'OpenAI API key detected. Use environment variables.',
        pattern: /sk-[A-Za-z0-9]{48}/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: true,
        cwe: 'CWE-798',
        owasp: ['A02:2021 - Cryptographic Failures']
    }
];
function generateApiKeyFix(code, match) {
    const keyName = match[1] || 'SECRET';
    return `process.env.${keyName.toUpperCase().replace(/[^A-Z0-9_]/g, '_')}`;
}
//# sourceMappingURL=apiKeys.js.map