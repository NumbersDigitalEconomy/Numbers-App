import React, { useState } from 'react';
import { Theme } from '../types';
import { PaintBrushIcon, CloseIcon } from './icons';

interface ThemeSwitcherProps {
  themes: Theme[];
  currentTheme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ themes, currentTheme, setTheme }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleThemeSelect = (theme: Theme) => {
    setTheme(theme);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[101]">
      {isOpen && (
        <div className="absolute bottom-full right-0 mb-4 bg-brand-surface p-4 rounded-lg shadow-2xl flex flex-col items-start gap-3 animate-fade-in">
            <h4 className="font-bold text-brand-text-primary">Select Theme</h4>
            <div className="grid grid-cols-4 gap-3">
                {themes.map((theme) => (
                    <div key={theme.name} className="flex flex-col items-center gap-1">
                        <button
                            onClick={() => handleThemeSelect(theme)}
                            className={`w-8 h-8 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-surface ${currentTheme.name === theme.name ? 'ring-2 ring-brand-text-primary' : ''}`}
                            style={{ background: `linear-gradient(45deg, ${theme.colors.primary} 50%, ${theme.colors.secondary} 50%)` }}
                            aria-label={`Select ${theme.name} theme`}
                        />
                         <p className="text-xs text-brand-text-secondary">{theme.name}</p>
                    </div>
                ))}
            </div>
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-brand-primary rounded-full shadow-lg flex items-center justify-center text-white hover:bg-indigo-700 transition-all duration-300 transform hover:scale-110"
        aria-label={isOpen ? 'Close theme selector' : 'Open theme selector'}
      >
        {isOpen ? <CloseIcon className="w-8 h-8" /> : <PaintBrushIcon className="w-8 h-8" />}
      </button>
    </div>
  );
};

export default ThemeSwitcher;
