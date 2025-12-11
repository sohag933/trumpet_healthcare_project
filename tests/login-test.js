import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { getJsonHeaders } from '../utils/httpHelper.js';
import { handleSummary } from '../utils/htmlReport.js';


const environment = JSON.parse(open('../config/environment.json'));


const users = new SharedArray('users', function () {
  return JSON.parse(open('../data/payloads.json'));
});

export let options = {
  vus: environment.vus,
  duration: environment.duration,
};

export default function () {
  if (!users || users.length === 0) {
    throw new Error('No users found in data/payloads.json');
  }

  const user = users[(__VU - 1) % users.length];
  const url = `${environment.baseUrl}/login`;
  const body = JSON.stringify({ email: user.email, password: user.password });

  const res = http.post(url, body, getJsonHeaders());

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response has token or success': (r) => {
      try {
        const parsed = r.json();
        return parsed.token || parsed.success || r.body.includes('token');
      } catch (e) {
        return r.body.includes('token');
      }
    },
  });
}

export { handleSummary } from '../utils/htmlReport.js';
