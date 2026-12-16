import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { MobileNotice } from './components/MobileNotice';
import { isMobileDevice } from './presentation/device-support';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isMobileDevice(navigator) ? <MobileNotice /> : <App />}
  </StrictMode>,
);
