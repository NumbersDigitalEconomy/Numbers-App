
import React from 'react';
import ReactDOM from 'react-dom/client';
// FIX: Changed import statement from default to named import.
// This aligns with the expected named export of the App component, resolving "Module has no default export".
import { App } from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);