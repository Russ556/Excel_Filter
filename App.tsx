import React, { useState, useMemo, useEffect } from 'react';
import { JobRow } from './types';
import * as XLSX from 'xlsx';
import { parseFile, filterJobs } from './utils/excelParser';
import FileUpload from './components/FileUpload';
import FilterInput from './components/FilterInput';
import JobTable from './components/JobTable';
import StatsCard from './components/StatsCard';
import { Filter, Trash2, RefreshCw, AlertCircle, Download } from 'lucide-react';

const App: React.FC = () => {
  const [allJobs, setAllJobs] = useState<JobRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [includeKeywords, setIncludeKeywords] = useState<string[]>([]);
  const [excludeKeywords, setExcludeKeywords] = useState<string[]>([]);

  // Memoize filtered results to avoid re-calculation on every render unless deps change
  const filteredJobs = useMemo(() => {
    return filterJobs(allJobs, includeKeywords, excludeKeywords);
  }, [allJobs, includeKeywords, excludeKeywords]);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await parseFile(file);
      setAllJobs(result.data);
      setColumns(result.columns);
      setFileName(result.fileName);
    } catch (err) {
      console.error(err);
      setError("Failed to parse file. Please ensure it is a valid Excel or CSV file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (filteredJobs.length === 0) return;

    const ws = XLSX.utils.json_to_sheet(filteredJobs);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Filtered Jobs");
    const downloadName = fileName ? `filtered_${fileName}` : 'filtered_jobs.xlsx';

    const nameParts = downloadName.split('.');
    const finalName = nameParts.length > 1 ? nameParts.slice(0, -1).join('.') + '.xlsx' : downloadName + '.xlsx';

    XLSX.writeFile(wb, finalName);
  };

  const handleReset = () => {
    setAllJobs([]);
    setColumns([]);
    setFileName(null);
    setIncludeKeywords([]);
    setExcludeKeywords([]);
    setError(null);
  };

  const clearFilters = () => {
    setIncludeKeywords([]);
    setExcludeKeywords([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[98%] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
              <Filter size={18} strokeWidth={3} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">JobFilter <span className="text-primary-600">Pro</span></h1>
          </div>

          {fileName && (
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline-block px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600 border border-slate-200">
                {fileName}
              </span>
              <button
                onClick={handleDownload}
                className="text-sm font-semibold text-primary-700 bg-primary-50 border border-primary-200 hover:bg-primary-100 hover:border-primary-300 hover:text-primary-800 active:scale-95 active:bg-primary-200 transition-all duration-150 cursor-pointer rounded-md px-3 py-1.5 flex items-center gap-1 shadow-sm hover:shadow"
                title="Download filtered results as Excel"
              >
                <Download size={16} />
                <span className="hidden sm:inline">Download</span>
              </button>
              <button
                onClick={handleReset}
                className="text-sm font-medium text-slate-500 hover:text-red-600 transition-colors flex items-center gap-1"
              >
                <Trash2 size={16} />
                <span className="hidden sm:inline">Reset All</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-[98%] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Error Message */}
        {error && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {/* Upload Section (Only show if no file loaded) */}
        {!fileName && (
          <div className="max-w-2xl mx-auto mt-12">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Smart Filtering for Your Job Search</h2>
              <p className="text-lg text-slate-600">
                Upload your job list (Excel, CSV) and instantly filter out irrelevant positions with powerful keyword tools.
              </p>
            </div>
            <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />

            {/* Demo Data Tip */}
            <div className="mt-8 text-center">
              <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-4">Supported Formats</p>
              <div className="flex justify-center gap-3">
                <span className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-slate-500">.XLSX</span>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-slate-500">.CSV</span>
                <span className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-slate-500">.TXT (TSV)</span>
              </div>
            </div>
          </div>
        )}

        {/* Main Dashboard (Show if file loaded) */}
        {fileName && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">

            {/* Stats */}
            <StatsCard
              total={allJobs.length}
              shown={filteredJobs.length}
              hidden={allJobs.length - filteredJobs.length}
            />

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Sidebar Filters */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm sticky top-24">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800">Filters</h3>
                    {(includeKeywords.length > 0 || excludeKeywords.length > 0) && (
                      <button
                        onClick={clearFilters}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                      >
                        <RefreshCw size={12} /> Clear
                      </button>
                    )}
                  </div>

                  <div className="space-y-6">
                    <FilterInput
                      label="Must Contain"
                      type="include"
                      keywords={includeKeywords}
                      onChange={setIncludeKeywords}
                      placeholder="e.g. Python, Remote"
                    />

                    <div className="h-px bg-slate-100"></div>

                    <FilterInput
                      label="Exclude"
                      type="exclude"
                      keywords={excludeKeywords}
                      onChange={setExcludeKeywords}
                      placeholder="e.g. Internship, Unpaid"
                    />
                  </div>

                  <div className="mt-6 p-3 bg-slate-50 rounded-lg text-xs text-slate-500 leading-relaxed">
                    <p><strong>Tip:</strong> "Exclude" hides any job containing the keyword. "Must Contain" shows only jobs containing at least one of the keywords.</p>
                  </div>
                </div>
              </div>

              {/* Main Content Table - Expanded to lg:col-span-4 */}
              <div className="lg:col-span-4">
                <JobTable jobs={filteredJobs} columns={columns} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
