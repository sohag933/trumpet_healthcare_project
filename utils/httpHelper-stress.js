
const environment = JSON.parse(open('../config/stress-environment.json'));

export function getJsonHeaders() {
    return environment.defaultHeaders || { "Content-Type": "application/json" };
}
