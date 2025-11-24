import React from 'react';

interface TerminalInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  label?: string;
}

const TerminalInput: React.FC<TerminalInputProps> = ({ value, onChange, placeholder, className = '', label }) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label className="text-xs font-mono text-text-secondary mb-1 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative flex items-center group">
        <span className="text-cyan-data mr-2 font-mono text-lg">➜</span>
        <input
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full bg-transparent border-b border-silver-structure/20 py-2 font-mono text-text-primary focus:outline-none focus:border-cyan-data transition-colors duration-300 placeholder-text-secondary/30"
        />
        {/* Blinking Cursor Effect (Optional, if we want a custom cursor we'd need to hide the real one) */}
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-cyan-data scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 origin-left" />
      </div>
    </div>
  );
};

export default TerminalInput;
