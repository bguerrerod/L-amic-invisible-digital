import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import {LandingPage} from './components/LandingPage.tsx';
import './landing.css';

registerSW({
  immediate: true,
});

createRoot(document.getElementById('root')!).render(<LandingPage />);
