import * as XLSX from 'xlsx';
import { ParseResult, JobRow } from '../types';

const normalizeText = (value: string): string =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const matchesKeyword = (target: string, keyword: string): boolean => {
  const normalizedKeyword = normalizeText(keyword);
  if (!normalizedKeyword) return false;

  // For alphanumeric keywords like "AI", match token-like occurrences only.
  // This matches "AI", "AI 시스템", "AI시스템" but excludes "A.I".
  if (/^[a-z0-9]+$/i.test(normalizedKeyword)) {
    const pattern = new RegExp(
      `(^|[^a-z0-9])${escapeRegExp(normalizedKeyword)}(?=$|[^a-z0-9])`,
      'i'
    );
    return pattern.test(target);
  }

  return target.includes(normalizedKeyword);
};

export const parseFile = async (file: File): Promise<ParseResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("No data read from file"));
          return;
        }

        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json<JobRow>(worksheet, { defval: "" });

        if (jsonData.length === 0) {
          resolve({ data: [], columns: [], fileName: file.name });
          return;
        }

        // Extract columns from the first row keys
        const columns = Object.keys(jsonData[0]);

        resolve({
          data: jsonData,
          columns,
          fileName: file.name,
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

export const filterJobs = (
  jobs: JobRow[],
  includeKeywords: string[],
  excludeKeywords: string[]
): JobRow[] => {
  if (includeKeywords.length === 0 && excludeKeywords.length === 0) {
    return jobs;
  }

  return jobs.filter((job) => {
    // Flatten job values to a single string for searching
    const jobString = normalizeText(Object.values(job).join(' '));

    // 1. Check Exclusion (Must NOT contain any exclude keywords)
    // Logic: If ANY exclude keyword is present, discard.
    const hasExclude = excludeKeywords.some((keyword) =>
      matchesKeyword(jobString, keyword)
    );
    if (hasExclude) return false;

    // 2. Check Inclusion (Must contain AT LEAST ONE include keyword if any exist)
    // Logic: If include keywords exist, at least one must be present.
    if (includeKeywords.length > 0) {
      const hasInclude = includeKeywords.some((keyword) =>
        matchesKeyword(jobString, keyword)
      );
      if (!hasInclude) return false;
    }

    return true;
  });
};
