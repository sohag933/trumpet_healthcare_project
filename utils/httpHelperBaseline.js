export function getJsonHeadersBaseline(config) {
    return {
        'Content-Type': config.defaultHeaders['Content-Type'],
        'Accept': config.defaultHeaders['Accept']
    };
}
