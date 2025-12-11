export function logError(response, user) {
    console.error(`Login failed for ${user.email} - Status: ${response.status}`);
}
