//load testing 50 VUS
import http from "k6/http";
import { sleep } from "k6";
import { recordMetrics, handleSummary } from "../utils/reportUtils-load-50.js";


const env = JSON.parse(open("../config/env-baseline.json"));
const url = env.baseUrl + "/login/";
const headers = env.defaultHeaders;
const payload = JSON.stringify(JSON.parse(open("../data/payloads.json")));


export const options = {
    scenarios: {
        load_test: {
            executor: "constant-vus",
            exec: "loadTest",
            vus: 50,
            duration: "1m",
        },
    },
    thresholds: {
        http_req_duration: ["avg<3000", "p(90)<3000"],
        http_req_failed: ["rate<0.01"],
        http_reqs: ["count>600"], 
    },
};

export function loadTest() {
    const res = http.post(url, payload, { headers });
    recordMetrics(res);
    sleep(1); 
}

export { handleSummary };
