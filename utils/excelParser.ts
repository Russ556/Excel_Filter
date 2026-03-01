import * as XLSX from 'xlsx';
import { ParseResult, JobRow } from '../types';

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
    const jobString = Object.values(job).join(' ').toLowerCase();

    // 1. Check Exclusion (Must NOT contain any exclude keywords)
    // Logic: If ANY exclude keyword is present, discard.
    const hasExclude = excludeKeywords.some((keyword) => 
      jobString.includes(keyword.toLowerCase())
    );
    if (hasExclude) return false;

    // 2. Check Inclusion (Must contain AT LEAST ONE include keyword if any exist)
    // Logic: If include keywords exist, at least one must be present.
    if (includeKeywords.length > 0) {
      const hasInclude = includeKeywords.some((keyword) => 
        jobString.includes(keyword.toLowerCase())
      );
      if (!hasInclude) return false;
    }

    return true;
  });
};
