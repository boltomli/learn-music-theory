import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n';
import './index.css';
import App from './App';
import { BackendProvider } from './context/BackendContext';
import { AudioProvider } from './context/AudioContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BackendProvider>
      <AudioProvider>
        <App />
      </AudioProvider>
    </BackendProvider>
  </StrictMode>,
);
