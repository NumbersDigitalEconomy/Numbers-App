
import React from 'react';
import { type Chapter } from '../types';
import ChapterCard from './ChapterCard';
import { BookOpenIcon } from './icons/BookOpenIcon';

interface BookDisplayProps {
  chapters: Chapter[];
}

const BookDisplay: React.FC<BookDisplayProps> = ({ chapters }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-4 border-b pb-2">Your Book Contents</h2>
      {chapters.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-2xl shadow-lg">
          <BookOpenIcon className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-semibold text-slate-800">Your book is empty</h3>
          <p className="mt-1 text-slate-500">
            Use the form to generate your first chapter.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {chapters.map((chapter) => (
            <ChapterCard key={chapter.id} chapter={chapter} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BookDisplay;
