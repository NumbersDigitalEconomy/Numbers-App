
import React, { useEffect, useRef } from 'react';
import { type Chapter } from '../types';

declare global {
    interface Window {
        marked: any;
    }
}

interface ChapterCardProps {
  chapter: Chapter;
}

const ChapterCard: React.FC<ChapterCardProps> = ({ chapter }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current && window.marked) {
        const rawMarkup = window.marked.parse(chapter.content || '');
        contentRef.current.innerHTML = rawMarkup;
    }
  }, [chapter.content]);

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden animate-fade-in">
      <div className="p-6">
        <div className="mb-4">
          <span className="inline-block bg-sky-100 text-sky-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full">
            Symptom: {chapter.symptom}
          </span>
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-3">{chapter.title}</h3>
        <div 
          ref={contentRef}
          className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-p:text-slate-700 prose-a:text-sky-600 prose-strong:text-slate-800 prose-ul:list-disc prose-ul:pl-5"
        >
          {/* Content is rendered here by useEffect */}
        </div>
      </div>
    </div>
  );
};

// Add a simple fade-in animation using Tailwind config in a style tag, since we can't edit tailwind.config.js
const style = document.createElement('style');
style.innerHTML = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fadeIn 0.5s ease-out forwards;
  }
`;
document.head.appendChild(style);


export default ChapterCard;
