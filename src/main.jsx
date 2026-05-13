import React from 'react';
import { createRoot } from 'react-dom/client';
import { ServicePortal } from './ServicePortal';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><ServicePortal /></React.StrictMode>
);
