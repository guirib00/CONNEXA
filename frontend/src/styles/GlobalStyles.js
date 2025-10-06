import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html {
    font-size: 16px;
    scroll-behavior: smooth;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background: var(--gradient-background);
    color: var(--text-primary);
    line-height: 1.6;
  }

  code {
    font-family: 'JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', 'Ubuntu Mono', monospace;
  }

  :root {
    /* Primary Colors - Gradiente Roxo/Violeta Moderno */
    --primary-50: #faf5ff;
    --primary-100: #f3e8ff;
    --primary-200: #e9d5ff;
    --primary-300: #d8b4fe;
    --primary-400: #c084fc;
    --primary-500: #a855f7;
    --primary-600: #9333ea;
    --primary-700: #7c3aed;
    --primary-800: #6b21d9;
    --primary-900: #581c87;

    /* Secondary Colors - Cinzas com melhor contraste */
    --secondary-50: #f9fafb;
    --secondary-100: #f3f4f6;
    --secondary-200: #e5e7eb;
    --secondary-300: #d1d5db;
    --secondary-400: #9ca3af;
    --secondary-500: #6b7280;
    --secondary-600: #4b5563;
    --secondary-700: #374151;
    --secondary-800: #1f2937;
    --secondary-900: #111827;

    /* Success Colors - Verde Esmeralda Moderno */
    --success-50: #ecfdf5;
    --success-100: #d1fae5;
    --success-200: #a7f3d0;
    --success-300: #6ee7b7;
    --success-400: #34d399;
    --success-500: #10b981;
    --success-600: #059669;
    --success-700: #047857;
    --success-800: #065f46;
    --success-900: #064e3b;

    /* Warning Colors - Âmbar/Dourado Moderno */
    --warning-50: #fffbeb;
    --warning-100: #fef3c7;
    --warning-200: #fde68a;
    --warning-300: #fcd34d;
    --warning-400: #fbbf24;
    --warning-500: #f59e0b;
    --warning-600: #d97706;
    --warning-700: #b45309;
    --warning-800: #92400e;
    --warning-900: #78350f;

    /* Error Colors - Rosa/Vermelho Moderno */
    --error-50: #fdf2f8;
    --error-100: #fce7f3;
    --error-200: #fbcfe8;
    --error-300: #f9a8d4;
    --error-400: #f472b6;
    --error-500: #ec4899;
    --error-600: #db2777;
    --error-700: #be185d;
    --error-800: #9d174d;
    --error-900: #831843;

    /* Accent Colors - Paleta Complementar Moderna */
    --accent-blue-500: #3b82f6;
    --accent-blue-600: #2563eb;
    --accent-blue-700: #1d4ed8;
    --accent-cyan-500: #06b6d4;
    --accent-cyan-600: #0891b2;
    --accent-cyan-700: #0e7490;
    --accent-emerald-500: #10b981;
    --accent-emerald-600: #059669;
    --accent-emerald-700: #047857;
    --accent-orange-500: #f97316;
    --accent-orange-600: #ea580c;
    --accent-orange-700: #c2410c;

    /* Background Colors */
    --background-white: #ffffff;
    --bg-white: #ffffff;
    --bg-gray-50: #f8fafc;
    --bg-gray-100: #f1f5f9;
    --bg-gray-900: #0f172a;
    --bg-primary: var(--primary-500);
    --bg-primary-light: var(--primary-50);
    --bg-success: var(--success-500);
    --bg-success-light: var(--success-50);
    --bg-warning: var(--warning-500);
    --bg-warning-light: var(--warning-50);
    --bg-error: var(--error-500);
    --bg-error-light: var(--error-50);
    
    /* Gradientes Modernos */
    --gradient-primary: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
    --gradient-primary-light: linear-gradient(135deg, var(--primary-100) 0%, var(--primary-200) 100%);
    --gradient-success: linear-gradient(135deg, var(--success-500) 0%, var(--accent-emerald-600) 100%);
    --gradient-warning: linear-gradient(135deg, var(--warning-500) 0%, var(--accent-orange-600) 100%);
    --gradient-error: linear-gradient(135deg, var(--error-500) 0%, var(--error-600) 100%);
    --gradient-background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    --gradient-card: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
    --gradient-hero: linear-gradient(135deg, var(--primary-600) 0%, var(--accent-blue-600) 50%, var(--accent-cyan-600) 100%);

    /* Text Colors */
    --text-primary: #0f172a;
    --text-secondary: #475569;
    --text-tertiary: #64748b;
    --text-muted: #94a3b8;
    --text-white: #ffffff;
    --text-primary-contrast: #ffffff;
    --text-success: var(--success-700);
    --text-warning: var(--warning-700);
    --text-error: var(--error-700);
    --text-primary-brand: var(--primary-600);
    --text-accent: var(--accent-blue-600);

    /* Border Colors */
    --border-light: #e5e7eb;
    --border-medium: #d1d5db;
    --border-dark: #9ca3af;
    --border-primary: var(--primary-500);
    --border-secondary: var(--secondary-300);
    --border-success: var(--success-500);
    --border-warning: var(--warning-500);
    --border-error: var(--error-500);

    /* Additional colors for compatibility */
    --gray-50: #f9fafb;
    --gray-100: #f3f4f6;
    --gray-200: #e5e7eb;
    --gray-300: #d1d5db;
    --gray-400: #9ca3af;
    --gray-500: #6b7280;
    --gray-600: #4b5563;
    --gray-700: #374151;
    --gray-800: #1f2937;
    --gray-900: #111827;

    /* Spacing */
    --spacing-1: 0.25rem;
    --spacing-2: 0.5rem;
    --spacing-3: 0.75rem;
    --spacing-4: 1rem;
    --spacing-5: 1.25rem;
    --spacing-6: 1.5rem;
    --spacing-8: 2rem;
    --spacing-10: 2.5rem;
    --spacing-12: 3rem;
    --spacing-16: 4rem;
    --spacing-20: 5rem;

    /* Border Radius */
    --radius-sm: 0.25rem;
    --radius-md: 0.375rem;
    --radius-lg: 0.5rem;
    --radius-xl: 0.75rem;
    --radius-2xl: 1rem;
    --radius-3xl: 1.5rem;
    --radius-full: 9999px;

    /* Shadows Modernos */
    --shadow-sm: 0 1px 2px 0 rgb(15 23 42 / 0.05);
    --shadow-md: 0 4px 6px -1px rgb(15 23 42 / 0.1), 0 2px 4px -2px rgb(15 23 42 / 0.1);
    --shadow-lg: 0 10px 15px -3px rgb(15 23 42 / 0.1), 0 4px 6px -4px rgb(15 23 42 / 0.1);
    --shadow-xl: 0 20px 25px -5px rgb(15 23 42 / 0.1), 0 8px 10px -6px rgb(15 23 42 / 0.1);
    --shadow-2xl: 0 25px 50px -12px rgb(15 23 42 / 0.25);
    --shadow-card: 0 4px 16px rgb(168 85 247 / 0.08);
    --shadow-primary: 0 4px 16px rgb(168 85 247 / 0.2);
    --shadow-success: 0 4px 16px rgb(16 185 129 / 0.2);
    --shadow-warning: 0 4px 16px rgb(245 158 11 / 0.2);
    --shadow-error: 0 4px 16px rgb(236 72 153 / 0.2);

    /* Typography */
    --font-size-xs: 0.75rem;
    --font-size-sm: 0.875rem;
    --font-size-base: 1rem;
    --font-size-lg: 1.125rem;
    --font-size-xl: 1.25rem;
    --font-size-2xl: 1.5rem;
    --font-size-3xl: 1.875rem;
    --font-size-4xl: 2.25rem;
    --font-size-5xl: 3rem;
    
    --font-weight-normal: 400;
    --font-weight-medium: 500;
    --font-weight-semibold: 600;
    --font-weight-bold: 700;

    /* Z-Index */
    --z-dropdown: 1000;
    --z-modal: 1050;
    --z-tooltip: 1100;
    --z-notification: 1200;

    /* Breakpoints */
    --breakpoint-sm: 640px;
    --breakpoint-md: 768px;
    --breakpoint-lg: 1024px;
    --breakpoint-xl: 1280px;
    --breakpoint-2xl: 1536px;
  }

  /* Utility Classes */
  .container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 var(--spacing-4);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .text-center {
    text-align: center;
  }

  .text-left {
    text-align: left;
  }

  .text-right {
    text-align: right;
  }

  .font-bold {
    font-weight: var(--font-weight-bold);
  }

  .font-semibold {
    font-weight: var(--font-weight-semibold);
  }

  .font-medium {
    font-weight: var(--font-weight-medium);
  }

  /* Color Utility Classes */
  .text-primary {
    color: var(--text-primary);
  }

  .text-secondary {
    color: var(--text-secondary);
  }

  .text-tertiary {
    color: var(--text-tertiary);
  }

  .text-white {
    color: var(--text-white);
  }

  .text-success {
    color: var(--text-success);
  }

  .text-warning {
    color: var(--text-warning);
  }

  .text-error {
    color: var(--text-error);
  }

  .bg-primary {
    background-color: var(--bg-primary);
  }

  .bg-primary-light {
    background-color: var(--bg-primary-light);
  }

  .bg-white {
    background-color: var(--bg-white);
  }

  .bg-gray-50 {
    background-color: var(--bg-gray-50);
  }

  .bg-gray-100 {
    background-color: var(--bg-gray-100);
  }

  .bg-success {
    background-color: var(--bg-success);
  }

  .bg-success-light {
    background-color: var(--bg-success-light);
  }

  .bg-warning {
    background-color: var(--bg-warning);
  }

  .bg-warning-light {
    background-color: var(--bg-warning-light);
  }

  .bg-error {
    background-color: var(--bg-error);
  }

  .bg-error-light {
    background-color: var(--bg-error-light);
  }

  .border-primary {
    border-color: var(--border-primary);
  }

  .border-light {
    border-color: var(--border-light);
  }

  .border-medium {
    border-color: var(--border-medium);
  }

  .border-dark {
    border-color: var(--border-dark);
  }

  /* Custom Scrollbar - Melhor visibilidade */
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  ::-webkit-scrollbar-track {
    background: var(--bg-gray-100);
    border-radius: var(--radius-full);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--primary-400);
    border-radius: var(--radius-full);
    border: 2px solid var(--bg-gray-100);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--primary-500);
  }

  ::-webkit-scrollbar-thumb:active {
    background: var(--primary-600);
  }

  /* Focus Styles - Melhor visibilidade */
  button:focus,
  input:focus,
  textarea:focus,
  select:focus,
  a:focus {
    outline: 3px solid var(--primary-500);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  button:focus-visible,
  input:focus-visible,
  textarea:focus-visible,
  select:focus-visible,
  a:focus-visible {
    outline: 3px solid var(--primary-600);
    outline-offset: 2px;
    box-shadow: 0 0 0 5px rgba(37, 99, 235, 0.15);
  }

  /* Loading Animation */
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }

  /* Fade Animation */
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fade-in {
    animation: fadeIn 0.3s ease-out;
  }

  /* Responsive Design */
  @media (max-width: 640px) {
    html {
      font-size: 14px;
    }
    
    .container {
      padding: 0 var(--spacing-3);
    }
  }

  @media (max-width: 480px) {
    .container {
      padding: 0 var(--spacing-2);
    }
  }

  /* Print Styles */
  @media print {
    * {
      background: transparent !important;
      color: black !important;
      box-shadow: none !important;
      text-shadow: none !important;
    }
    
    body {
      font-size: 12pt;
      line-height: 1.4;
    }
    
    h1, h2, h3, h4, h5, h6 {
      page-break-after: avoid;
    }
    
    p, blockquote {
      orphans: 3;
      widows: 3;
    }
    
    blockquote, pre {
      page-break-inside: avoid;
    }
  }
`;

export default GlobalStyles;