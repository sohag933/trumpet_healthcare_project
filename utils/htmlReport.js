import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

export function handleSummary(data) {
  return {
    'stdout': textSummary(data, { indent: '→ ', enableColors: true }),
    'reports/summary.html': `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>k6 Test Summary</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 2rem; }
          h1 { color: #0069c0; }
          pre { background: #f4f4f4; padding: 1rem; border-radius: 8px; }
        </style>
      </head>
      <body>
        <h1>k6 Test Summary</h1>
        <pre>${textSummary(data, { indent: '  ', enableColors: false })}</pre>
      </body>
      </html>
    `,
  };
}
