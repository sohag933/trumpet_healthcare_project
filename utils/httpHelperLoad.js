import http from 'k6/http';

export function getJsonHeaders(token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return { headers };
}

export function postRequest(url, payload, headers = {}) {
  return http.post(url, JSON.stringify(payload), { headers });
}


export function getRequest(url, params = {}, headers = {}) {
  return http.get(url, { headers, params });
}
