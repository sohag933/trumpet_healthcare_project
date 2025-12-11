import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';
import { SharedArray } from 'k6/data';
import { getJsonHeadersBaseline } from '../utils/httpHelperBaseline.js';
import { generateReport } from '../utils/reportHelper.js';


const config = JSON.parse(open('E:/Trumpet_k6_up/config/baseline-env.json'));
const payloads = new SharedArray('payloads', function () {
    return JSON.parse(open('E:/Trumpet_k6_up/data/payloads.json'));
});


const ResponseTime = new Trend('Response_Time');
const ErrorRate = new Rate('Error_Rate');

export const options = {
    vus: config.vus || 10,
    duration: config.duration || '5m',
    thresholds: {
        http_req_duration: ['avg<2000', 'p(90)<3000'],
        http_req_failed: ['rate<0.01'],
    },
};


export default function () {
    const cred = payloads[Math.floor(Math.random() * payloads.length)];

    const url = `${config.baseUrl}/api/v1/users/login`;
    const headers = getJsonHeadersBaseline(config);
    const body = JSON.stringify(cred);

    const res = http.post(url, body, { headers });

    ResponseTime.add(res.timings.duration);

    const success = check(res, {
        'status is 200': (r) => r.status === 200,
        'response < 3s': (r) => r.timings.duration < 3000,
    });

    ErrorRate.add(success ? 0 : 1);
    sleep(1);
}


export function handleSummary(data) {
    return generateReport(data, 'baseline-test-result.json');
}
