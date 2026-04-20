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
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyFix = applyFix;
exports.applyAllFixes = applyAllFixes;
const fs = __importStar(require("fs-extra"));
// Simple fix templates for common issues
const fixTemplates = {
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
async function applyFix(filePath, finding) {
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
    }
    catch (error) {
        return {
            file: filePath,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}
function applyFixToContent(content, finding) {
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
async function applyAllFixes(path, findings) {
    const results = [];
    // Group findings by file
    const findingsByFile = new Map();
    for (const finding of findings) {
        if (!finding.fixable)
            continue;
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
//# sourceMappingURL=index.js.map