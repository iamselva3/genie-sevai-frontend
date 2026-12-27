import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Disable right-click "Save image as" and drag-saving on images and brand logos.
document.addEventListener('contextmenu', (e) => {
  if (e.target instanceof Element && e.target.closest('img, svg')) {
    e.preventDefault();
  }
});
document.addEventListener('dragstart', (e) => {
  if (e.target instanceof Element && e.target.closest('img, svg')) {
    e.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
