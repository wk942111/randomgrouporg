'use client';

import { useId } from 'react';

interface NameListInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** 已格式化的计数文本，如 “8 names” */
  countLabel: string;
  minHeightClass?: string;
}

/** 每行一个名字的多行输入框，右下角显示数量 */
export function NameListInput({
  label,
  value,
  onChange,
  placeholder,
  countLabel,
  minHeightClass = 'min-h-[200px]',
}: NameListInputProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-neutral-700">
        {label}
      </label>
      <div className="relative">
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`input-field ${minHeightClass} font-mono text-sm resize-y bg-neutral-50 focus:bg-white transition-colors`}
        />
        <div className="absolute bottom-3 right-3 text-sm text-neutral-500 bg-white/80 px-2 py-1 rounded-md shadow-sm pointer-events-none">
          {countLabel}
        </div>
      </div>
    </div>
  );
}
