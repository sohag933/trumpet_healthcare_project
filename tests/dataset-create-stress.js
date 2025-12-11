// Dataset creation – Stress Testing
import http from "k6/http";
import { sleep } from "k6";
import { check } from "k6";
import { recordMetrics, handleSummary } from "../utils/reportUtils-dt-stress.js";
import { randomString } from "https://jslib.k6.io/k6-utils/1.4.0/index.js";

const env = JSON.parse(open("../config/env-baseline.json"));
const loginUrl = env.baseUrl + "/login/";
const datasetUrl = env.baseUrl + "/l/datasets/";
const headers = env.defaultHeaders;

const loginPayload = JSON.stringify(JSON.parse(open("../data/payloads.json")));

function generateQuestionnaireURL() {
    const randomId = randomString(8);
    return `http://trumpetplatform.org/Questionnaire/${randomId}`;
}

export const options = {
    scenarios: {
        stress_test: {
            executor: "ramping-vus",
            exec: "loadTest",
            startVUs: 50,
            stages: [
                { target: 50, duration: "2m" },
                { target: 75, duration: "2m" },
                { target: 100, duration: "2m" },
                { target: 0, duration: "2m" },
            ],
        },
    },
    thresholds: {
        http_req_duration: ["avg<2000", "p(90)<3000"],
        http_req_failed: ["rate<0.05"],
    },
};

export function loadTest() {

    const loginRes = http.post(loginUrl, loginPayload, { headers });
    check(loginRes, { "login success": (res) => res.status === 200 });
    recordMetrics(loginRes);

    const token = loginRes.json("access");
    const authHeaders = {
        ...headers,
        Authorization: `Bearer ${token}`,
    };


    const datasetBody = {
        title: "Brain Tumor Dataset",
        questionnaire: generateQuestionnaireURL(),
        use_case: "HNC",
        about: "Medical images and diagnosis data",
        temporal_coverage_start: "2022-01-01",
        temporal_coverage_end: "2023-01-01",
        geospatial_coverage: "PG Hospital, Dhaka",
        doi_citation: "Doe, J. Brain Tumor Dataset. 2023. https://doi.org/10.1234/btd.2023",
        provenance: "Collected from hospital EHRs, anonymized and cleaned.",
        license: {
            title: "MIT",
            details: "This dataset is licensed under CC BY 4.0",
        },
    };

    const datasetRes = http.post(datasetUrl, JSON.stringify(datasetBody), { headers: authHeaders });
    check(datasetRes, { "dataset created": (res) => res.status === 201 });
    recordMetrics(datasetRes);

    sleep(1);
}

export { handleSummary };
