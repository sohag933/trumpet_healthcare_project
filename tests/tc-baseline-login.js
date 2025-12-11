//Trumpet Cloud_login_baseline testing
import http from "k6/http";
import { check, sleep } from "k6";
import { handleSummary as generateSummary, recordMetrics } from "../utils/reportUtils-tc-base.js";

export let options = {
    vus: 10,
    duration: "30s",
    thresholds: {
        http_req_duration: ["p(95)<3000"],
        http_req_failed: ["rate<0.01"],
    },

};

export default function () {
    const BASE_URL = "https://trumpetqa.technovativesolutions.co.uk:8000";
    const LOGIN = "/api/login";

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
