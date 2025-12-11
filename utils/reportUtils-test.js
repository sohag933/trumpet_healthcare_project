import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";
import { Trend, Counter } from "k6/metrics";

export let ResponseTime = new Trend("response_time");
export let SuccessCount = new Counter("success_count");
export let FailCount = new Counter("fail_count");

export function recordMetrics(response) {
    ResponseTime.add(response.timings.duration);

    if (response.status === 200) {
        SuccessCount.add(1);
    } else {
        FailCount.add(1);
    }
}

export function handleSummary(data) {
    const csvLines = [
        "metric_name,avg,min,max,p(90),p(95),count",
        `http_req_duration,${data.metrics.http_req_duration.values.avg.toFixed(2)},${data.metrics.http_req_duration.values.min.toFixed(2)},${data.metrics.http_req_duration.values.max.toFixed(2)},${data.metrics.http_req_duration.values["p(90)"].toFixed(2)},${data.metrics.http_req_duration.values["p(95)"].toFixed(2)},${data.metrics.http_req_duration.values.count}`,
        `iteration_duration,${data.metrics.iteration_duration.values.avg.toFixed(2)},${data.metrics.iteration_duration.values.min.toFixed(2)},${data.metrics.iteration_duration.values.max.toFixed(2)},${data.metrics.iteration_duration.values["p(90)"].toFixed(2)},${data.metrics.iteration_duration.values["p(95)"].toFixed(2)},${data.metrics.iteration_duration.values.count}`,
        `response_time,${data.metrics.response_time ? data.metrics.response_time.values.avg.toFixed(2) : 0},0,0,0,0,${data.metrics.response_time ? data.metrics.response_time.values.count : 0}`,
    ];

    return {
        "reports/summary.json": JSON.stringify(data, null, 2),
        "reports/summary.csv": csvLines.join("\n"),
        stdout: textSummary(data, { indent: " ", enableColors: true }),
    };
}
