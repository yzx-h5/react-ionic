import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';

import './theme/index.scss';
import 'highlight.js/styles/monokai.css';
import 'highlight.js/styles/github.css'; 
import 'quill/dist/quill.snow.css';

import App from './App';
const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <Router>
    <App />
</Router>
);