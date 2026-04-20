import { Finding, FixResult } from '../types';
export declare function applyFix(filePath: string, finding: Finding): Promise<FixResult>;
export declare function applyAllFixes(path: string, findings: Finding[]): Promise<FixResult[]>;
//# sourceMappingURL=index.d.ts.map