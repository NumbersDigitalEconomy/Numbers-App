
import React, { useState } from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import Loader from './Loader';

interface SymptomInputFormProps {
  onSubmit: (symptom: string) => void;
  isLoading: boolean;
}

const SymptomInputForm: React.FC<SymptomInputFormProps> = ({ onSubmit, isLoading }) => {
  const [symptom, setSymptom] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (symptom.trim() && !isLoading) {
      onSubmit(symptom.trim());
      setSymptom('');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="symptom" className="block text-sm font-medium text-slate-700 mb-2">
        Enter a Symptom
      </label>
      <textarea
        id="symptom"
        value={symptom}
        onChange={(e) => setSymptom(e.target.value)}
        placeholder="e.g., Persistent Headache, Sore Throat, etc."
        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150 ease-in-out"
        rows={3}
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading || !symptom.trim()}
        className="mt-4 w-full flex justify-center items-center gap-2 px-4 py-3 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-200"
      >
        {isLoading ? (
          <>
            <Loader />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <SparklesIcon className="h-5 w-5" />
            <span>Generate Chapter</span>
          </>
        )}
      </button>
    </form>
  );
};

export default SymptomInputForm;
