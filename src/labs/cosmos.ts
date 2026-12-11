import type { Lab, LabOutcome } from './types';
import { outcomeMarkup } from './types';
import { mountFormSimulation } from './form';

export function simulateRead(method: string, partition: boolean): LabOutcome {
  if (method === 'point' && !partition) return {
    success: false, message: 'A point read needs both the item id and its partition key.',
    explanation: 'Supply the partition key value to address the item directly.',
  };
  if (method !== 'point') return {
    success: false, message: partition ? 'The query is scoped to one partition, but it is still a query.' : 'The query can fan out across partitions.',
    explanation: 'When both id and partition key are known, a point read is generally the most efficient way to retrieve a single item.',
  };
  return {
    success: true, message: 'The SDK reads the item directly from its logical partition.',
    explanation: 'A point read uses the item id and partition key; measure RU charges for your actual workload.',
  };
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Read flow: item id, partition key, SDK operation, result">
      <div><span>01</span><strong>Item ID</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Partition</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>SDK</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>Item</strong></div>
    </div>
    <section class="lab-card lab-question"><p class="lab-step">SCENARIO</p><h2>Read one Cosmos DB item</h2>
      <p class="muted small">You know the item id <code>order-42</code> and partition key <code>customer-7</code>. Retrieve this item efficiently.</p>
    </section>
    <form class="lab-card" id="cosmos-form"><p class="lab-step">CHOOSE THE READ</p><h2>Address the item</h2>
      <label for="cosmos-method">SDK operation</label>
      <select id="cosmos-method" name="method"><option value="query">SQL query</option><option value="point">Point read</option></select>
      <label for="cosmos-partition">Partition key</label>
      <select id="cosmos-partition" name="partition"><option value="omitted">Omitted</option><option value="provided">Provide customer-7</option></select>
      <button class="primary lab-button" type="submit">Run read <span aria-hidden="true">→</span></button>
    </form>
    <section class="lab-card"><p class="lab-step">READ TRACE</p><h2>Inspect the operation</h2>
      <div id="cosmos-output" aria-live="polite"><p class="muted small">Run the read to see what happens.</p></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  mountFormSimulation(root, complete, {
    form: '#cosmos-form', output: '#cosmos-output', changed: 'Settings changed. Run the read again.',
    run(data) {
      const outcome = simulateRead(String(data.get('method')), data.get('partition') === 'provided');
      const method = data.get('method') === 'point' ? 'Point read' : 'SQL query';
      const scope = data.get('partition') === 'provided' ? 'customer-7' : 'Not specified';
      return {
        success: outcome.success,
        html: `<ol class="lab-trace"><li><span>Operation</span><strong>${method}</strong></li><li><span>Partition key</span><strong>${scope}</strong></li></ol>${outcomeMarkup(outcome)}`,
      };
    },
  });
}

export const cosmosLab: Lab = {
  id: 'cosmos', domain: 'data', title: 'Read one Cosmos DB item',
  description: 'Compare point reads and queries across partitions.',
  goal: 'Read the known item directly from its logical partition.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/how-to-dotnet-read-item',
  render, mount,
};
