import { Trend, Counter } from "k6/metrics";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

// Metrics
export let ResponseTime = new Trend("response_time");
export let CPUUsage = new Trend("cpu_usage");
export let RequestCount = new Counter("request_count");
export let SuccessCount = new Counter("success_count");
export let FailCount = new Counter("fail_count");
export let Failed5xx = new Counter("http_req_failed_5xx"); // NEW: Track 5xx errors

export function recordMetrics(response) {
    ResponseTime.add(response.timings.duration);
    RequestCount.add(1);

    if (response.status === 200) {
        SuccessCount.add(1);
    } else {
        FailCount.add(1);
    }

    // Increment 5xx counter if applicable
    if (response.status >= 500 && response.status < 600) {
        Failed5xx.add(1);
    }

    const cpu = __ENV.CPU_PERCENT ? parseFloat(__ENV.CPU_PERCENT) : 0;
    CPUUsage.add(cpu);
}

// Format each metric row for CSV
function metricRow(name, metric) {
    const v = metric.values || {};
    return [
        name,
        v.avg ?? "",
        v.min ?? "",
        v.max ?? "",
        v.med ?? "",          // median
        v["p(90)"] ?? "",
        v["p(95)"] ?? "",
        v.count ?? "",
        v.rate ?? ""
    ].join(",");
}

export function handleSummary(data) {
    const totalRequests = data.metrics.request_count?.values?.count || 0;
    const passed = data.metrics.success_count?.values?.count || 0;
    const failed = data.metrics.fail_count?.values?.count || 0;
    const failed5xx = data.metrics.http_req_failed_5xx?.values?.count || 0;

    const passRate = totalRequests > 0 ? ((passed / totalRequests) * 100).toFixed(2) : 0;
    const failRate = totalRequests > 0 ? ((failed / totalRequests) * 100).toFixed(2) : 0;
    const fail5xxRate = totalRequests > 0 ? ((failed5xx / totalRequests) * 100).toFixed(2) : 0;

    // CSV Header
    let csv = ["metric,avg,min,max,median,p90,p95,count,rate"];

    // Add each metric row
    for (const metricName in data.metrics) {
        const metric = data.metrics[metricName];
        csv.push(metricRow(metricName, metric));
    }

    // Add summary section
    csv.push("");
    csv.push("===== TEST RESULT SUMMARY =====");
    csv.push(`Total Requests,${totalRequests}`);
    csv.push(`Passed Requests,${passed}`);
    csv.push(`Failed Requests,${failed}`);
    csv.push(`Failed 5xx Requests,${failed5xx}`);
    csv.push(`Pass Rate (%),${passRate}`);
    csv.push(`Fail Rate (%),${failRate}`);
    csv.push(`Fail 5xx Rate (%),${fail5xxRate}`);

    return {
        "reports/tc-login-stress.csv": csv.join("\n"),
        "reports/tc-login-stres.json": JSON.stringify(
            {
                ...data,
                summary: {
                    totalRequests,
                    passed,
                    failed,
                    failed5xx,
                    passRate,
                    failRate,
                    fail5xxRate,
                },
            },
            null,
            2
        ),
        stdout: textSummary(data, { indent: " ", enableColors: true }),
    };
}
