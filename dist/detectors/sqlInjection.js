"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sqlInjectionRules = void 0;
exports.sqlInjectionRules = [
    {
        id: 'sql-injection-template',
        severity: 'critical',
        title: 'SQL Injection - String Template',
        description: 'User input directly interpolated into SQL query. Use parameterized queries.',
        pattern: /`\s*SELECT.*\$\{.*\}.*FROM|`\s*INSERT.*\$\{.*\}.*INTO|`\s*UPDATE.*\$\{.*\}.*SET|`\s*DELETE.*\$\{.*\}.*FROM/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'sql-injection-concat',
        severity: 'critical',
        title: 'SQL Injection - String Concatenation',
        description: 'User input concatenated into SQL query. Use parameterized queries.',
        pattern: /(?:query|execute|executeQuery|raw|select|insert|update|delete)\s*\(\s*(?:['"`].*?\+.*?['"`]|['"`].*\$\{.*?\}.*?['"`])/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'sql-injection-fstring',
        severity: 'critical',
        title: 'SQL Injection - f-string in Python',
        description: 'f-string used in SQL query. Use parameterized queries.',
        pattern: /cursor\.(?:execute|executemany)\s*\(\s*f["'](?:SELECT|INSERT|UPDATE|DELETE).*\{/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'sql-injection-percent',
        severity: 'critical',
        title: 'SQL Injection - % formatting in Python',
        description: '% formatting used in SQL query. Use parameterized queries.',
        pattern: /cursor\.(?:execute|executemany)\s*\(\s*["'](?:SELECT|INSERT|UPDATE|DELETE)[^"']*%s/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'sql-injection-format',
        severity: 'critical',
        title: 'SQL Injection - .format() in Python',
        description: '.format() used in SQL query. Use parameterized queries.',
        pattern: /cursor\.(?:execute|executemany)\s*\(\s*["'].*\.format\s*\(/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'sql-injection-go',
        severity: 'critical',
        title: 'SQL Injection - String concatenation in Go',
        description: 'SQL query built with string concatenation in Go.',
        pattern: /db\.(?:Query|QueryRow|Exec)\s*\(\s*"[^"]*\+[^)]+\)/gi,
        languages: ['go'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'sql-injection-go-sprintf',
        severity: 'critical',
        title: 'SQL Injection - fmt.Sprintf in Go',
        description: 'SQL query built with fmt.Sprintf.',
        pattern: /db\.(?:Query|QueryRow|Exec)\s*\(\s*fmt\.Sprintf\s*\(/gi,
        languages: ['go'],
        fixable: false,
        cwe: 'CWE-89',
        owasp: ['A03:2021 - Injection']
    }
];
//# sourceMappingURL=sqlInjection.js.map