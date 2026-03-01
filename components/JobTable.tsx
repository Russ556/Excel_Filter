import React, { useState } from 'react';
import { JobRow } from '../types';
import { ExternalLink } from 'lucide-react';

interface JobTableProps {
  jobs: JobRow[];
  columns: string[];
}

const LINK_COLUMN_KEYWORDS = ['link', 'url', '링크', '주소', 'site', '사이트'];

const normalizeUrl = (value: string): string | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^www\./i.test(trimmed)) return `https://${trimmed}`;

  // Fallback: domain-like text without protocol (e.g., example.com/jobs/123)
  if (/^([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return null;
};

const JobTable: React.FC<JobTableProps> = ({ jobs, columns }) => {
  const [rowHeight, setRowHeight] = useState(56);

  if (jobs.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
        <p className="text-slate-500">No jobs match your current filters.</p>
      </div>
    );
  }

  // Heuristic to find a likely URL column and prioritize hyperlink rendering there.
  const linkColumn = columns.find((c) => {
    const lower = c.toLowerCase();
    return LINK_COLUMN_KEYWORDS.some((keyword) => lower.includes(keyword.toLowerCase()));
  });

  return (
    <div className="w-full overflow-hidden bg-white border border-slate-200 rounded-xl shadow-sm">
      <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-end gap-3">
        <label htmlFor="row-height" className="text-xs font-medium text-slate-600">
          Row Height
        </label>
        <input
          id="row-height"
          type="range"
          min={40}
          max={140}
          step={4}
          value={rowHeight}
          onChange={(e) => setRowHeight(Number(e.target.value))}
          className="w-32"
        />
        <span className="text-xs text-slate-500 w-10 text-right">{rowHeight}px</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th scope="col" className="px-6 py-4 w-12 font-medium text-slate-400">#</th>
              {columns.map((col) => (
                <th key={col} scope="col" className="px-6 py-4 font-semibold whitespace-normal min-w-[120px]">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {jobs.map((job, index) => (
              <tr
                key={index}
                className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors"
              >
                <td className="px-6 py-4 font-mono text-slate-400 text-xs text-center">
                  {index + 1}
                </td>
                {columns.map((col) => {
                  const val = job[col];
                  const rawValue = typeof val === 'string' ? val : '';
                  const normalizedUrl = normalizeUrl(rawValue);
                  const isLink = Boolean(normalizedUrl) && (col === linkColumn || !linkColumn);

                  return (
                    <td key={`${index}-${col}`} className="px-6 py-4">
                      {isLink ? (
                        <a
                          href={normalizedUrl as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start text-primary-600 hover:text-primary-700 font-medium whitespace-pre-wrap break-all"
                          title={rawValue}
                          style={{ minHeight: `${rowHeight}px` }}
                        >
                          {rawValue} <ExternalLink size={14} className="ml-1 shrink-0" />
                        </a>
                      ) : (
                        <div
                          className="whitespace-pre-wrap break-words leading-relaxed"
                          title={String(val)}
                          style={{ minHeight: `${rowHeight}px` }}
                        >
                          {String(val || '-')}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
        <span>Showing {jobs.length} results</span>
      </div>
    </div>
  );
};

export default JobTable;
