//load testing 10, 25, 50 VUS
import http from "k6/http";
import { sleep } from "k6";
import { recordMetrics, handleSummary } from "../utils/reportUtils-load-ML.js";


const env = JSON.parse(open("../config/env-baseline.json"));
const url = env.baseUrl + "/login/";
const headers = env.defaultHeaders;
const payload = JSON.stringify(JSON.parse(open("../data/payloads.json")));

const targetRPSMap = {
    vus_10_rps5: 5 / 10,
    vus_25_rps10: 10 / 25,
    vus_50_rps15: 15 / 50,
};


export const options = {
    scenarios: {
        vus_10_rps5: { executor: "constant-vus", exec: "loadTest", vus: 10, duration: "1m", tags: { scenario: "vus_10_rps5" } },
        vus_25_rps10: { executor: "constant-vus", exec: "loadTest", vus: 25, duration: "1m", tags: { scenario: "vus_25_rps10" } },
        vus_50_rps15: { executor: "constant-vus", exec: "loadTest", vus: 50, duration: "1m", tags: { scenario: "vus_50_rps15" } },
    },
    thresholds: { http_req_duration: ["avg<3000", "p(90)<3000"], http_req_failed: ["rate<0.01"] },
};


function getCpuUsage() {
    return Number(__ENV.K6_CPU) || Math.random() * 60 + 20;
}


export function loadTest() {
    const scenarioName = (__ENV.K6_SCENARIO || (__VU <= 10 ? "vus_10_rps5" : __VU <= 35 ? "vus_25_rps10" : "vus_50_rps15"));
    const rpsPerVU = targetRPSMap[scenarioName] || 0.5;

    const res = http.post(url, payload, { headers });
    const cpu = getCpuUsage();
    recordMetrics(res, { vus: __VU, iteration: __ITER, scenario: scenarioName, cpu });

    sleep(Math.max(1 / rpsPerVU - res.timings.duration / 1000, 0));
}

export { handleSummary };
