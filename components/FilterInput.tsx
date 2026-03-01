import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';

interface FilterInputProps {
  label: string;
  type: 'include' | 'exclude';
  keywords: string[];
  onChange: (keywords: string[]) => void;
  placeholder?: string;
}

const FilterInput: React.FC<FilterInputProps> = ({
  label,
  type,
  keywords,
  onChange,
  placeholder
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      addKeyword(inputValue.trim());
    }
  };

  const addKeyword = (word: string) => {
    if (!keywords.includes(word)) {
      onChange([...keywords, word]);
    }
    setInputValue('');
  };

  const removeKeyword = (wordToRemove: string) => {
    onChange(keywords.filter(w => w !== wordToRemove));
  };

  const isExclude = type === 'exclude';
  const chipColor = isExclude 
    ? 'bg-red-100 text-red-700 border-red-200' 
    : 'bg-green-100 text-green-700 border-green-200';
  const focusRing = isExclude
    ? 'focus:ring-red-500/30 focus:border-red-500'
    : 'focus:ring-green-500/30 focus:border-green-500';

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-700 flex justify-between">
        <span>{label}</span>
        <span className="text-xs font-normal text-slate-400">Press Enter to add</span>
      </label>
      
      <div className={`
        min-h-[46px] p-2 bg-white border border-slate-200 rounded-lg flex flex-wrap gap-2 focus-within:ring-4 focus-within:ring-opacity-20 transition-all
        ${keywords.length > 0 ? '' : ''}
        ${focusRing}
      `}>
        {keywords.map(word => (
          <span 
            key={word} 
            className={`
              inline-flex items-center px-2 py-1 rounded-md text-sm font-medium border animate-in fade-in zoom-in duration-200
              ${chipColor}
            `}
          >
            {word}
            <button
              onClick={() => removeKeyword(word)}
              className="ml-1.5 hover:text-slate-900 focus:outline-none"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={keywords.length === 0 ? placeholder : ''}
          className="flex-1 bg-transparent border-none outline-none text-sm min-w-[120px] h-7 text-slate-700 placeholder:text-slate-400"
        />
      </div>
    </div>
  );
};

export default FilterInput;
