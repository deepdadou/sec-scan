"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.xssRules = void 0;
exports.xssRules = [
    {
        id: 'xss-innerHTML',
        severity: 'high',
        title: 'XSS - innerHTML Injection',
        description: 'Dangerous use of innerHTML with user input. Use textContent or sanitize.',
        pattern: /\.innerHTML\s*=\s*(?:[^=]*(?:req\.|body\.|params\.|query\.|input|user|data|params)[^=]*)/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-document-write',
        severity: 'high',
        title: 'XSS - document.write',
        description: 'document.write can lead to XSS vulnerabilities.',
        pattern: /document\.(?:write|writeln)\s*\(/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-eval',
        severity: 'high',
        title: 'XSS - eval with user input',
        description: 'eval() with user input can lead to code injection.',
        pattern: /eval\s*\(\s*(?:[^)]*(?:req\.|body\.|params\.|query\.|input|user|data)[^)]*)/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-95',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-dangerouslySetInnerHTML',
        severity: 'high',
        title: 'XSS - React dangerouslySetInnerHTML',
        description: 'React dangerouslySetInnerHTML without sanitization. Use DOMPurify.',
        pattern: /dangerouslySetInnerHTML\s*=\s*\{\s*(?:[^}]*\{[^}]*\}[^}]*)*[^}]*\}/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-v-html',
        severity: 'high',
        title: 'XSS - Vue v-html directive',
        description: 'Vue v-html directive without sanitization. Use DOMPurify.',
        pattern: /v-html\s*=\s*["'][^"']*["']/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-template-literals',
        severity: 'medium',
        title: 'XSS - Template literals with user input',
        description: 'Template literals with user input may be unsafe.',
        pattern: /\$\{[^}]*(?:req\.|body\.|params\.|query\.|input|user|data|params)\}/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-flask-render-template-string',
        severity: 'high',
        title: 'XSS - Flask render_template_string',
        description: 'Flask render_template_string with user input can cause XSS.',
        pattern: /render_template_string\s*\(\s*(?:request\.|user|data|body|input)/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    },
    {
        id: 'xss-mark-safe',
        severity: 'high',
        title: 'XSS - mark_safe in Django',
        description: 'Django mark_safe used without proper sanitization.',
        pattern: /mark_safe\s*\(\s*(?:request\.|user|data|body|input)/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-79',
        owasp: ['A03:2021 - Injection']
    }
];
//# sourceMappingURL=xss.js.map