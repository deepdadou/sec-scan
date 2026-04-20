"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectLanguage = detectLanguage;
exports.isCodeFile = isCodeFile;
exports.shouldIgnore = shouldIgnore;
function detectLanguage(filePath) {
    const ext = filePath.toLowerCase().split('.').pop();
    switch (ext) {
        case 'js':
        case 'jsx':
        case 'mjs':
        case 'cjs':
            return 'javascript';
        case 'ts':
        case 'tsx':
        case 'mts':
        case 'cts':
            return 'typescript';
        case 'py':
        case 'pyw':
            return 'python';
        case 'go':
            return 'go';
        default:
            return 'unknown';
    }
}
function isCodeFile(filePath) {
    const codeExtensions = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'mts', 'cts', 'py', 'pyw', 'go'];
    const ext = filePath.toLowerCase().split('.').pop();
    return codeExtensions.includes(ext || '');
}
function shouldIgnore(filePath, ignorePatterns) {
    const fileName = filePath.split('/').pop() || '';
    const defaultIgnore = [
        'node_modules',
        '.git',
        'dist',
        'build',
        'coverage',
        '__pycache__',
        '.venv',
        'venv',
        '.next',
        '.nuxt'
    ];
    const patterns = [...defaultIgnore, ...ignorePatterns];
    return patterns.some(pattern => {
        if (pattern.startsWith('*')) {
            return fileName.endsWith(pattern.slice(1));
        }
        return filePath.includes(pattern);
    });
}
//# sourceMappingURL=languageDetector.js.map