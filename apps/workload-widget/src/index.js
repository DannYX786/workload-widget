import React from 'react';
import ReactDOM from 'react-dom/client';
import 'monday-ui-style/dist/index.min.css';
import '@vibe/core/tokens';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
