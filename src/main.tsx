import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('stage')!).render(<App />);

/* The page's script (src/engine) keeps its own state on the drawn page, so a saved change reloads the whole page
   instead of patching it in place. */
if (import.meta.hot) import.meta.hot.on('vite:beforeUpdate', () => location.reload());
