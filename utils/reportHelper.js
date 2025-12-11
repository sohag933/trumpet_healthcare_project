
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

/**
 * Generate structured test summary reports for k6
 * @param {object} data - Test summary data from k6
 * @param {string} reportName - File name to save JSON result (e.g., 'baseline-test-result.json')
 * @returns {object} Summary outputs
 */
export function generateReport(data, reportName = 'test-result.json') {
    const reportPath = `E:/Trumpet_k6_up/report/${reportName}`;

    return {
        'stdout': textSummary(data, { indent: '→ ', enableColors: true }),
        [reportPath]: JSON.stringify(data, null, 2),
    };
}
