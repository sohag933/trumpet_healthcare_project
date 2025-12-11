//Trumpet Cloud_login – Throughput validation
import http from "k6/http";
import { check, sleep } from "k6";
import { handleSummary as generateSummary, recordMetrics } from "../utils/reportUtils-tc-load-ml.js";

export let options = {
    scenarios: {
        load_10vus: {
            executor: "constant-vus",
            vus: 10,
            duration: "1m",
            exec: "loadTest",
        },
        load_25vus: {
            executor: "constant-vus",
            vus: 25,
            duration: "1m",
            exec: "loadTest",
        },
        load_50vus: {
            executor: "constant-vus",
            vus: 50,
            duration: "1m",
            exec: "loadTest",
        },
    },
    thresholds: {
        http_req_duration: ["p(95)<3000"], 
        http_req_failed: ["rate<0.01"],    
        http_reqs: [
            "rate>5",  
            "rate>10", 
            "rate>15", 
        ],
    },
};


const BASE_URL = "https://trumpetqa.technovativesolutions.co.uk:8000";
const LOGIN = "/api/login";


export function loadTest() {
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
    });

    
    recordMetrics(res);

    sleep(1);
}

export function handleSummary(data) {
    return generateSummary(data);
}
