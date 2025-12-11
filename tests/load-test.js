import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { postRequest, getJsonHeaders } from '../utils/httpHelperLoad.js';
import { responseTime, errorRate, recordMetrics } from '../utils/reportUtils.js';


const config = JSON.parse(open('../config/load-env.json'));
const BASE_URL = config.baseUrl;
const LOGIN_URL = `${BASE_URL}${config.loginEndpoint}`;


const users = new SharedArray('users', function () {
    return JSON.parse(open('../data/payloads.json'));
});


export const options = {
    insecureSkipTLSVerify: true,
    stages: [
        { duration: '2m', target: 5 },
        { duration: '3m', target: 10 },
        { duration: '2m', target: 25 },
        { duration: '3m', target: 25 },
        { duration: '2m', target: 0 },
    ],
    thresholds: {
        http_req_duration: [`p(95)<${config.thresholds.responseTime95}`],
        http_reqs: [`rate>${config.thresholds.rpsMin}`],
        error_rate: [`rate<${config.thresholds.errorRateMax}`],
    },
};


function loginWithRetry(payload, headers, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            const res = postRequest(LOGIN_URL, payload, headers);
            if (res.status === 200) return res;
            sleep(1);
        } catch (err) {

            sleep(1);
        }
    }

    return { status: 0, timings: { duration: 0 } };
}

export default function () {

    const user = users[Math.floor(Math.random() * users.length)];
    const payload = {
        email: user.email,
        password: user.password,
    };

    const headers = getJsonHeaders();


    const res = loginWithRetry(payload, headers, 3);


    const success = check(res, {
        'status is 200': (r) => r.status === 200,
        'response time < 2s': (r) => r.timings && r.timings.duration < 2000,
    });


    recordMetrics(res, success);

    sleep(1);
}
