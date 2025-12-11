//Trumpet Cloud_login – stress testing
import http from "k6/http";
import { check, sleep } from "k6";
import { Counter } from "k6/metrics";
import { handleSummary as generateSummary, recordMetrics } from "../utils/reportUtils-tc-stress.js";

// Custom counter for 5xx errors
export let http_req_failed_5xx = new Counter("http_req_failed_5xx");

export let options = {
    scenarios: {
        stress_test: {
            executor: "ramping-vus",
            startVUs: 50,
            stages: [
                { duration: "1m", target: 50 },   // stable baseline
                { duration: "1m", target: 75 },   // moderate increase
                { duration: "1m", target: 100 },  // peak load
                { duration: "2m", target: 0 },    // ramp down
            ],
            gracefulRampDown: "30s",
            exec: "stressTest",
        },
    },
    thresholds: {
        http_req_duration: ["p(95)<3000"],
        http_req_failed: ["rate<0.01"],
        http_req_failed_5xx: ["rate<0.01"], // now valid because it's a custom metric
    },
};

const BASE_URL = "https://trumpetqa.technovativesolutions.co.uk:8000";
const LOGIN = "/api/login";

export function stressTest() {
    const password = __ENV.PASSWORD;
    if (!password) throw new Error("PASSWORD env variable missing");

    const payload = JSON.stringify({
        email: "admin@trumpetproject.eu",
        password: password,
    });

    const params = {
        headers: { "Content-Type": "application/json" },
    };

    const res = http.post(`${BASE_URL}${LOGIN}`, payload, params);

    check(res, {
        "status is 200": (r) => r.status === 200,
        "status not 5xx": (r) => r.status < 500,
    });

    // Increment custom 5xx counter if response is 5xx
    if (res.status >= 500 && res.status < 600) {
        http_req_failed_5xx.add(1);
    }

    recordMetrics(res);
    sleep(1);
}

export function handleSummary(data) {
    return generateSummary(data);
}
