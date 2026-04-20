"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.weakCryptoRules = void 0;
exports.weakCryptoRules = [
    {
        id: 'weak-crypto-md5',
        severity: 'high',
        title: 'Weak Cryptography - MD5',
        description: 'MD5 is cryptographically broken. Use SHA-256 or stronger.',
        pattern: /(?:crypto\.createHash\(['"]md5['"]\)|hashlib\.md5|MessageDigest\.getInstance\(['"]MD5['"]\))/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: false,
        cwe: 'CWE-327',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'weak-crypto-sha1',
        severity: 'high',
        title: 'Weak Cryptography - SHA-1',
        description: 'SHA-1 is deprecated. Use SHA-256 or stronger.',
        pattern: /(?:crypto\.createHash\(['"]sha1['"]\)|hashlib\.sha1|MessageDigest\.getInstance\(['"]SHA-1['"]\))/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: false,
        cwe: 'CWE-327',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'weak-hash-bcrypt',
        severity: 'medium',
        title: 'Weak Hash Rounds - bcrypt',
        description: 'bcrypt with low rounds (< 10). Use 12+ rounds.',
        pattern: /bcrypt\.hashSync\s*\([^,]+,\s*[0-9]\s*\)/gi,
        languages: ['javascript', 'typescript'],
        fixable: true,
        fixTemplate: 'bcrypt.hashSync(password, 12)',
        cwe: 'CWE-327',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'weak-random',
        severity: 'medium',
        title: 'Weak Random Number Generator',
        description: 'Math.random() is not cryptographically secure. Use crypto.randomBytes().',
        pattern: /Math\.random\s*\(\s*\)/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-338',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'weak-password-compare',
        severity: 'medium',
        title: 'Weak Password Comparison',
        description: 'Use timingSafeEqual for password comparison to prevent timing attacks.',
        pattern: /(?:password\s*===|=== password|===\s*password|\.compare\(?[^,)]*\)?(?!,\s*false))/gi,
        languages: ['javascript', 'typescript'],
        fixable: false,
        cwe: 'CWE-208',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'hardcoded-iv',
        severity: 'medium',
        title: 'Hardcoded IV/Cryptographic Salt',
        description: 'Hardcoded initialization vector or salt. Use crypto.randomBytes().',
        pattern: /(?:iv\s*[:=]\s*['"][a-fA-F0-9]{32}['"]|IV\s*[:=]\s*['"][a-fA-F0-9]{32}['"]|salt\s*[:=]\s*['"][a-zA-Z0-9+/]{8,}['"])/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: false,
        cwe: 'CWE-329',
        owasp: ['A02:2021 - Cryptographic Failures']
    },
    {
        id: 'insecure-deserialization',
        severity: 'critical',
        title: 'Insecure Deserialization',
        description: 'Potentially insecure deserialization. Can lead to RCE.',
        pattern: /(?:pickle\.loads?|yaml\.load\s*\(|jsonpickle\.decode|Unpickler|pickle\.load)/gi,
        languages: ['python'],
        fixable: false,
        cwe: 'CWE-502',
        owasp: ['A08:2021 - Software and Data Integrity Failures']
    },
    {
        id: 'eval-used',
        severity: 'high',
        title: 'Dangerous eval() Usage',
        description: 'eval() can execute arbitrary code. Avoid if possible.',
        pattern: /[^a-zA-Z]eval\s*\(/gi,
        languages: ['javascript', 'typescript', 'python'],
        fixable: false,
        cwe: 'CWE-95',
        owasp: ['A03:2021 - Injection']
    }
];
//# sourceMappingURL=weakCrypto.js.map