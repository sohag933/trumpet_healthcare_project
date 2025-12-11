import { Trend, Rate } from 'k6/metrics';

export const responseTime = new Trend('response_time', true);
export const errorRate = new Rate('error_rate');

export function recordMetrics(res, success) {
    if (res && res.timings) {
        responseTime.add(res.timings.duration);
    }
    errorRate.add(!success);
}
