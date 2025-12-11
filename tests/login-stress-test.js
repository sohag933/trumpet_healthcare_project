//Stress testing
import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { getJsonHeaders } from '../utils/httpHelper-stress.js';
import { recordMetrics } from '../utils/reportUtils-stress.js';
import { logError } from '../utils/logger.js';

const environment = JSON.parse(open('../config/stress-environment.json'));
if (!environment.baseUrl) {
    throw new Error("Missing 'baseUrl' in stress-environment.json");
}


const users = new SharedArray('users', function () {
    try {
        const data = JSON.parse(open('../data/payloads.json'));
        if (!Array.isArray(data)) throw new Error('payloads.json must contain an array');
        return data;
    } catch (err) {
        console.error('Failed to parse payloads.json:', err.message);
        return [];
    }
});

export let options = {
    stages: [
        { duration: '2m', target: 50 },
        { duration: '2m', target: 75 },
        { duration: '2m', target: 100 },
        { duration: '3m', target: 100 },
        { duration: '2m', target: 0 }
    ],
    thresholds: {
        http_req_duration: ['p(95)<1000'],
        http_req_failed: ['rate<0.1'],
    },
};

export default function () {
    if (users.length === 0) {
        console.error('No users loaded from payloads.json');
        sleep(1);
        return;
    }

    const user = users[Math.floor(Math.random() * users.length)];

    const payload = JSON.stringify({
        email: user.email,
        password: user.password,
    });

    let res;

    try {

        res = http.post(`${environment.baseUrl}/login`, payload, {
            headers: getJsonHeaders(),
        });


        if (res.status >= 500) {
            console.warn(`Server error ${res.status} — retrying for ${user.email}`);
            res = http.post(`${environment.baseUrl}/login`, payload, { headers: getJsonHeaders() });
        }


        const passed = check(res, {
            'status is 200': (r) => r.status === 200,
            'response has token': (r) => {
                try {
                    const token = r.json('token');
                    return token !== undefined && token !== null;
                } catch {
                    return false;
                }
            },
        });

        if (passed) {
            console.log(`Login success: ${user.email} (status ${res.status})`);
        } else {
            console.log(`Login failed: ${user.email} (status ${res.status})`);
            logError(res, user);
        }


        if (typeof recordMetrics === 'function') {
            recordMetrics(res);
        }

    } catch (err) {
        console.error(`Exception for user ${user.email}: ${err.message}`);
    }

    sleep(1);
}


export function handleSummary(data) {
    const { textSummary } = require('https://jslib.k6.io/k6-summary/0.0.1/index.js');
    return {
        'reports/login-stress-summary.json': JSON.stringify(data),
        'reports/login-stress-summary.html': textSummary(data, { indent: ' ', enableColors: true }),
    };
}