"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sensitiveFilePatterns = exports.sensitiveFileRules = void 0;
exports.sensitiveFileRules = [
    {
        id: 'env-file',
        severity: 'critical',
        title: 'Sensitive .env File Exposed',
        description: '.env file containing secrets may be committed to repository.',
        pattern: /.*/,
        languages: ['unknown'],
        fixable: false,
        cwe: 'CWE-552',
        owasp: ['A01:2021 - Broken Access Control']
    },
    {
        id: 'credentials-json',
        severity: 'critical',
        title: 'Credentials File',
        description: 'Credentials JSON file may contain sensitive data.',
        pattern: /.*/,
        languages: ['unknown'],
        fixable: false,
        cwe: 'CWE-552',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'sql-dump',
        severity: 'high',
        title: 'SQL Dump File',
        description: 'SQL dump file may contain sensitive data from database.',
        pattern: /.*/,
        languages: ['unknown'],
        fixable: false,
        cwe: 'CWE-552',
        owasp: ['A01:2021 - Broken Access Control']
    },
    {
        id: 'ssh-key',
        severity: 'critical',
        title: 'SSH Private Key',
        description: 'SSH private key file should not be committed to repository.',
        pattern: /.*/,
        languages: ['unknown'],
        fixable: false,
        cwe: 'CWE-552',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'backup-file',
        severity: 'medium',
        title: 'Backup File Exposed',
        description: 'Backup files (.bak, .backup) may contain sensitive data.',
        pattern: /.*/,
        languages: ['unknown'],
        fixable: false,
        cwe: 'CWE-552',
        owasp: ['A01:2021 - Broken Access Control']
    },
    {
        id: 'log-file',
        severity: 'low',
        title: 'Log File Exposed',
        description: 'Log files may contain sensitive operational data.',
        pattern: /.*/,
        languages: ['unknown'],
        fixable: false,
        cwe: 'CWE-532',
        owasp: ['A09:2021 - Security Logging Failures']
    }
];
// File patterns to detect
exports.sensitiveFilePatterns = [
    { pattern: '**/.env', severity: 'critical', title: 'Environment File', description: '.env file containing secrets may be committed to repository.' },
    { pattern: '**/.env.*', severity: 'critical', title: 'Environment File', description: 'Environment file may contain secrets.' },
    { pattern: '**/*.env', severity: 'critical', title: 'Environment File', description: 'Environment file may contain secrets.' },
    { pattern: '**/credentials.json', severity: 'critical', title: 'Credentials File', description: 'Credentials JSON file may contain sensitive data.' },
    { pattern: '**/credentials.yaml', severity: 'critical', title: 'Credentials File', description: 'Credentials YAML file may contain sensitive data.' },
    { pattern: '**/secrets.json', severity: 'critical', title: 'Secrets File', description: 'Secrets JSON file may contain sensitive data.' },
    { pattern: '**/*.pem', severity: 'critical', title: 'Private Key File', description: 'PEM file may contain private key.' },
    { pattern: '**/*.key', severity: 'critical', title: 'Private Key File', description: 'Key file may contain private key.' },
    { pattern: '**/id_rsa*', severity: 'critical', title: 'SSH Private Key', description: 'SSH private key should not be committed.' },
    { pattern: '**/*.sql', severity: 'high', title: 'SQL File', description: 'SQL file may contain sensitive data.' },
    { pattern: '**/*.dump', severity: 'high', title: 'Database Dump', description: 'Database dump file may contain sensitive data.' },
    { pattern: '**/*.bak', severity: 'medium', title: 'Backup File', description: 'Backup file may contain sensitive data.' },
    { pattern: '**/*.backup', severity: 'medium', title: 'Backup File', description: 'Backup file may contain sensitive data.' },
    { pattern: '**/*.log', severity: 'low', title: 'Log File', description: 'Log file may contain sensitive operational data.' },
    { pattern: '**/config.override.json', severity: 'high', title: 'Override Config', description: 'Override config may contain local secrets.' },
    { pattern: '**/.netrc', severity: 'high', title: 'Netrc File', description: 'Netrc file contains credentials.' },
    { pattern: '**/service-account.json', severity: 'critical', title: 'Service Account Key', description: 'GCP service account key file.' },
    { pattern: '**/.dockercfg', severity: 'high', title: 'Docker Config', description: 'Docker config may contain registry credentials.' },
    { pattern: '**/wp-config.php', severity: 'critical', title: 'WordPress Config', description: 'WordPress config may contain database credentials.' }
];
//# sourceMappingURL=sensitiveFiles.js.map