import * as fs from 'fs-extra';
import { Finding, FixResult } from '../types';

// Simple fix templates for common issues
const fixTemplates: Record<string, (code: string, match: RegExpMatchArray) => string> = {
  'secret-api-key': (code, match) => {
    return code.replace(/=['"][^'"]+['"]/, `= process.env.${match[1]?.toUpperCase().replace(/[^A-Z0-9_]/g, '_') || 'SECRET'}`);
  },
  'aws-access-key': (code) => {
    return code.replace(/=['"][^'"]+['"]/, `= process.env.AWS_ACCESS_KEY_ID`);
  },
  'aws-secret-key': (code) => {
    return code.replace(/=['"][^'"]+['"]/, `= process.env.AWS_SECRET_ACCESS_KEY`);
  },
  'generic-secret': (code, match) => {
    const secretName = match[1]?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'secret';
    return code.replace(/=['"][^'"]+['"]/, `= process.env.${secretName.toUpperCase()}`);
  },
  'jwt-secret': (code) => {
    return code.replace(/=['"][^'"]+['"]/, `= process.env.JWT_SECRET`);
  },
  'github-token': (code) => {
    return code.replace(/['"][^'"]+['"]/, `process.env.GITHUB_TOKEN`);
  },
  'slack-token': (code) => {
    return code.replace(/['"][^'"]+['"]/, `process.env.SLACK_TOKEN`);
  },
  'openai-key': (code) => {
    return code.replace(/['"][^'"]+['"]/, `process.env.OPENAI_API_KEY`);
  },
  'weak-hash-bcrypt': (code) => {
    return code.replace(/\d+\)/, '12)');
  },
  'debug-flag-enabled': (code) => {
    return code.replace(/true|True/, 'false');
  },
  'cookie-no-secure': (code) => {
    return code.replace(/secure\s*:\s*false/, 'secure: true');
  },
  'cookie-no-httponly': (code) => {
    return code.replace(/httpOnly\s*:\s*false/, 'httpOnly: true');
  },
  'yaml-unsafe-load': (code) => {
    return code.replace('yaml.load', 'yaml.safe_load');
  }
};

export async function applyFix(filePath: string, finding: Finding): Promise<FixResult> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const fixedContent = applyFixToContent(content, finding);

    if (fixedContent === content) {
      return {
        file: filePath,
        success: false,
        error: 'Could not apply fix - pattern not found or already fixed'
      };
    }

    await fs.writeFile(filePath, fixedContent, 'utf-8');

    return {
      file: filePath,
      success: true,
      original: content,
      fixed: fixedContent
    };
  } catch (error) {
    return {
      file: filePath,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

function applyFixToContent(content: string, finding: Finding): string {
  const fixer = fixTemplates[finding.ruleId];

  if (!fixer) {
    // No fix template available for this rule
    return content;
  }

  // Apply fix to the specific line
  const lines = content.split('\n');
  const lineIndex = finding.line - 1;

  if (lineIndex >= 0 && lineIndex < lines.length) {
    const line = lines[lineIndex];
    // Escape special regex characters in the code snippet
    const escapedCode = finding.code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = line.match(new RegExp(escapedCode));

    if (match) {
      const fixedLine = fixer(line, match);
      lines[lineIndex] = fixedLine;
      return lines.join('\n');
    }
  }

  return content;
}

export async function applyAllFixes(path: string, findings: Finding[]): Promise<FixResult[]> {
  const results: FixResult[] = [];

  // Group findings by file
  const findingsByFile = new Map<string, Finding[]>();
  for (const finding of findings) {
    if (!finding.fixable) continue;

    const existing = findingsByFile.get(finding.file) || [];
    existing.push(finding);
    findingsByFile.set(finding.file, existing);
  }

  // Apply fixes file by file
  for (const [filePath, fileFindings] of findingsByFile) {
    for (const finding of fileFindings) {
      const result = await applyFix(filePath, finding);
      results.push(result);
    }
  }

  return results;
}
