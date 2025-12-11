//load testing 25 VUS
import http from "k6/http";
import { sleep } from "k6";
import { recordMetrics, handleSummary } from "../utils/reportUtils-load25.js";


const env = JSON.parse(open("../config/env-baseline.json"));
const url = env.baseUrl + "/login/";
const headers = env.defaultHeaders;


const payloadData = JSON.parse(open("../data/payloads.json"));
const payload = JSON.stringify(payloadData);


export const options = {
    scenarios: {
        load_test: {
            executor: "constant-vus",
            exec: "loadTest",
            vus: 25,
            duration: "1m",
        },
    },
    thresholds: {
        http_req_duration: ["avg<2000", "p(90)<3000"],
        http_req_failed: ["rate<0.01"],
    },
};


export function loadTest() {
    const res = http.post(url, payload, { headers });
    recordMetrics(res);
    sleep(1);
}


export { handleSummary };
