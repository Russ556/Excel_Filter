export interface JobRow {
  [key: string]: string | number | boolean | null | undefined;
}

export interface ParseResult {
  data: JobRow[];
  columns: string[];
  fileName: string;
}

export type FilterType = 'include' | 'exclude';

export interface FilterState {
  include: string[];
  exclude: string[];
}
