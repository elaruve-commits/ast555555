import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installGoogleTranslateDomGuard} from './lib/reactGoogleTranslateGuard';

installGoogleTranslateDomGuard();

createRoot(document.getElementById('root')!).render(<App />);
