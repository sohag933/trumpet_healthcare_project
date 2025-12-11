//baseline testing
import http from "k6/http";
import { sleep } from "k6";
import { recordMetrics, handleSummary as createSummary } from "../utils/reportUtils-base.js";


const env = JSON.parse(open("../config/env-baseline.json"));
const url = env.baseUrl + "/login/";
const headers = env.defaultHeaders;


const payloadData = JSON.parse(open("../data/payloads.json"));
const payload = JSON.stringify(payloadData);


export const options = {
    scenarios: {
        baseline: {
            executor: "constant-vus",
            exec: "baselineTest",
            vus: 10,
            duration: "30s",
        },
    },
    thresholds: {
        http_req_duration: ["avg<2000", "p(90)<3000"],
        http_req_failed: ["rate<0.01"],
    },
};


export function baselineTest() {
    const res = http.post(url, payload, { headers });
    recordMetrics(res); 
    sleep(1);
}


export function handleSummary(data) {
    return createSummary(data);
}