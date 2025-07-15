import React from 'react';
import ReactDOM from 'react-dom/client';
import './tailwind-output.css'; // Import the *generated* CSS, NOT the CSS with directives
import App from './App';
import reportWebVitals from './reportWebVitals';
import './index.css';
import "./App.css";

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();

