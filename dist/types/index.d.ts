export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type Fixable = boolean;
export type Language = 'javascript' | 'typescript' | 'python' | 'go' | 'unknown';
export interface Finding {
    id: string;
    ruleId: string;
    severity: Severity;
    title: string;
    description: string;
    file: string;
    line: number;
    column: number;
    code: string;
    language: Language;
    fixable: Fixable;
    fix?: string;
    cwe?: string;
    owasp?: string[];
}
export interface ScanResult {
    filesScanned: number;
    issuesFound: number;
    findings: Finding[];
    scanTime: number;
    timestamp: string;
}
export interface FixResult {
    file: string;
    success: boolean;
    original?: string;
    fixed?: string;
    error?: string;
}
export interface ReporterOptions {
    format: 'json' | 'html' | 'text';
    output?: string;
    verbose?: boolean;
}
export interface ScanOptions {
    path: string;
    fix?: boolean;
    verbose?: boolean;
    include?: string[];
    exclude?: string[];
    severity?: Severity[];
}
export interface WatchOptions {
    path: string;
    debounceMs?: number;
}
export interface Rule {
    id: string;
    severity: Severity;
    title: string;
    description: string;
    pattern: RegExp;
    languages: Language[];
    fixable: boolean;
    fixTemplate?: string;
    cwe?: string;
    owasp?: string[];
}
//# sourceMappingURL=index.d.ts.map