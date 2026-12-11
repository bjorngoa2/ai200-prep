import type { Lab, LabOutcome } from './types';
import { outcomeMarkup } from './types';
import { mountFormSimulation } from './form';

interface Request {
  role: string;
  status: number;
}

const REQUESTS: readonly Request[] = [
  { role: 'api', status: 500 },
  { role: 'api', status: 503 },
  { role: 'api', status: 200 },
  { role: 'checkout', status: 500 },
  { role: 'checkout', status: 200 },
  { role: 'checkout', status: 200 },
];

export function simulateQuery(errorsOnly: boolean, byService: boolean): {
  query: string; rows: { label: string; count: number }[]; outcome: LabOutcome;
} {
  const requests = REQUESTS.filter((request) => !errorsOnly || request.status >= 500);
  const rows = byService
    ? [...new Set(requests.map((request) => request.role))].map((role) => ({
      label: role, count: requests.filter((request) => request.role === role).length,
    }))
    : [{ label: 'All services', count: requests.length }];
  const query = `AppRequests\n${errorsOnly ? '| where toint(ResultCode) >= 500\n' : ''}| summarize requests = count()${byService ? ' by AppRoleName' : ''}`;
  const success = errorsOnly && byService;
  return {
    query, rows,
    outcome: success
      ? { success, message: 'The API has 2 server errors and Checkout has 1.', explanation: 'Filter server errors before counting, then group by role to compare services.' }
      : { success, message: 'This result does not yet isolate server errors per service.', explanation: 'Try a 500+ filter and group the counts by application role.' },
  };
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Query flow: requests, filter, summarize, results">
      <div><span>01</span><strong>Requests</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Filter</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>Group</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>Count</strong></div>
    </div>
    <section class="lab-card lab-question">
      <p class="lab-step">SCENARIO</p><h2>Which service has more server errors?</h2>
      <p class="muted small">Build a KQL query against six sample requests. Count responses with status 500 or higher for each service.</p>
      <details class="lab-data"><summary>Inspect sample requests</summary>
        <div class="lab-data-grid">${REQUESTS.map((request) => `<span>${request.role} · ${request.status}</span>`).join('')}</div>
      </details>
    </section>
    <form class="lab-card" id="monitoring-form">
      <p class="lab-step">BUILD THE QUERY</p><h2>Filter and summarize</h2>
      <label for="status-filter">Filter requests</label>
      <select id="status-filter" name="filter"><option value="all">All status codes</option><option value="errors">Status 500 and above</option></select>
      <label for="group-by">Group counts</label>
      <select id="group-by" name="group"><option value="all">All services together</option><option value="service">By application role</option></select>
      <button class="primary lab-button" type="submit">Run query <span aria-hidden="true">→</span></button>
    </form>
    <section class="lab-card">
      <p class="lab-step">KQL AND RESULTS</p><h2>Inspect the output</h2>
      <div id="monitoring-output" aria-live="polite"><p class="muted small">Run the query to see the KQL and results.</p></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  mountFormSimulation(root, complete, {
    form: '#monitoring-form', output: '#monitoring-output', changed: 'Query changed. Run it again to refresh the output.',
    run(data) {
      const result = simulateQuery(data.get('filter') === 'errors', data.get('group') === 'service');
      const max = Math.max(1, ...result.rows.map((row) => row.count));
      return {
        success: result.outcome.success,
        html: `<pre class="code-block"><code>${result.query}</code></pre>
          <div class="lab-chart" aria-label="Query result counts">${result.rows.map((row) => `
            <div><div class="lab-score"><strong>${row.label}</strong><strong>${row.count}</strong></div>
            <div class="lab-meter"><span style="width:${row.count / max * 100}%"></span></div></div>`).join('')}</div>
          ${outcomeMarkup(result.outcome)}`,
      };
    },
  });
}

export const monitoringLab: Lab = {
  id: 'monitoring', domain: 'secure', title: 'Find the failing service',
  description: 'Build KQL and visualize counts from sample request logs.',
  goal: 'Count server errors separately for each service.',
  learnUrl: 'https://learn.microsoft.com/en-us/kusto/query/summarize-operator',
  render, mount,
};
