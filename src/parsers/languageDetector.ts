import { Language } from '../types';

export function detectLanguage(filePath: string): Language {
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

export function isCodeFile(filePath: string): boolean {
  const codeExtensions = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'mts', 'cts', 'py', 'pyw', 'go'];
  const ext = filePath.toLowerCase().split('.').pop();
  return codeExtensions.includes(ext || '');
}

export function shouldIgnore(filePath: string, ignorePatterns: string[]): boolean {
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
