import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, X } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      className={`relative w-full p-8 transition-all duration-200 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer
        ${dragActive ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'}
        ${isLoading ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={onButtonClick}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".xlsx, .xls, .csv, .tsv, .txt"
        onChange={handleChange}
      />
      
      <div className="w-16 h-16 mb-4 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
        {isLoading ? (
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        ) : (
            <FileSpreadsheet className="w-8 h-8" />
        )}
      </div>

      <h3 className="text-lg font-semibold text-slate-800">
        {isLoading ? 'Processing...' : 'Upload Job File'}
      </h3>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        Drag & drop your Excel or CSV file here, or click to browse.
      </p>
      <p className="mt-1 text-xs text-slate-400">
        Supports .xlsx, .csv, .txt (Tab Separated)
      </p>
    </div>
  );
};

export default FileUpload;
