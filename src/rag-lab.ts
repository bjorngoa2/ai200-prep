import type { Lab } from './labs/types';

type Tenant = 'acme' | 'contoso';
type Filter = Tenant | 'all';
type Model = 'matching' | 'different';

interface Document {
  id: string;
  tenant: Tenant;
  title: string;
  text: string;
  scores: Record<Model, number>;
}

interface Result {
  document: Document;
  score: number;
}

const DOCUMENTS: readonly Document[] = [
  {
    id: 'contoso-refunds', tenant: 'contoso', title: 'Contoso · Refund policy',
    text: 'Contoso accepts returns within 90 days of purchase.',
    scores: { matching: 0.98, different: 0.43 },
  },
  {
    id: 'acme-refunds', tenant: 'acme', title: 'Acme · Refund policy',
    text: 'Acme accepts returns within 30 days of purchase.',
    scores: { matching: 0.93, different: 0.23 },
  },
  {
    id: 'acme-shipping', tenant: 'acme', title: 'Acme · Shipping',
    text: 'Acme standard shipping takes 3 business days.',
    scores: { matching: 0.55, different: 0.92 },
  },
];

export function searchLabDocuments(model: Model, filter: Filter, count: number): Result[] {
  return DOCUMENTS.filter((document) => filter === 'all' || document.tenant === filter)
    .map((document) => ({ document, score: document.scores[model] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}

export function labAnswer(results: readonly Result[]): { text: string; grounded: boolean; warning?: string } {
  if (results.some(({ document }) => document.tenant !== 'acme')) {
    return {
      text: 'No answer generated: the context contains another tenant’s information.',
      grounded: false,
      warning: 'Remove the unrelated tenant’s chunk and filter the search. In a real app, enforce authorization separately too.',
    };
  }
  if (!results.some(({ document }) => document.id === 'acme-refunds')) {
    return { text: 'Not enough relevant context to answer. Try a different search or select the refund policy.', grounded: false };
  }
  return { text: 'Acme accepts returns within 30 days of purchase. [Acme · Refund policy]', grounded: true };
}

function renderRagLab(): string {
  return `
      <p class="lab-note">A simplified offline simulation: no Azure services or AI model are called, and scores are illustrative.</p>

      <div class="lab-flow" aria-label="Pipeline: question, vector search, selected context, answer">
        <div><span>01</span><strong>Question</strong></div><b aria-hidden="true">→</b>
        <div><span>02</span><strong>Search</strong></div><b aria-hidden="true">→</b>
        <div><span>03</span><strong>Context</strong></div><b aria-hidden="true">→</b>
        <div><span>04</span><strong>Answer</strong></div>
      </div>

      <section class="lab-card lab-question">
        <p class="lab-step">01 · THE QUESTION</p>
        <h2>What is Acme’s refund window?</h2>
        <p class="muted small">The user is authorized to see Acme documents only.</p>
      </section>

      <form class="lab-card" id="lab-form">
        <p class="lab-step">02 · CONFIGURE VECTOR SEARCH</p>
        <h2>Find useful chunks</h2>
        <p class="muted small">The documents are already embedded and stored in a vector index. Choose how to search them.</p>
        <label for="lab-model">Query embedding model</label>
        <select id="lab-model" name="model">
          <option value="matching">Same model as the index</option>
          <option value="different">Different model from the index</option>
        </select>
        <p class="lab-help">The question and documents need compatible embeddings for similarity to be meaningful.</p>
        <div class="lab-fields">
          <div>
            <label for="lab-tenant">Tenant filter</label>
            <select id="lab-tenant" name="tenant">
              <option value="all">All tenants</option>
              <option value="acme">Acme only</option>
              <option value="contoso">Contoso only</option>
            </select>
          </div>
          <div>
            <label for="lab-count">Top matches</label>
            <select id="lab-count" name="count">
              <option value="1">1 chunk</option>
              <option value="2">2 chunks</option>
              <option value="3">3 chunks</option>
            </select>
          </div>
        </div>
        <button class="primary lab-button" type="submit">Run vector search <span aria-hidden="true">→</span></button>
      </form>

      <section class="lab-card" aria-labelledby="lab-results-title">
        <p class="lab-step">03 · SELECT CONTEXT</p>
        <h2 id="lab-results-title">Search results</h2>
        <div id="lab-results" aria-live="polite">
          <p class="muted small">Run a search to see and select retrieved chunks.</p>
        </div>
      </section>

      <section class="lab-card" aria-labelledby="lab-answer-title">
        <p class="lab-step">04 · GROUNDED ANSWER</p>
        <h2 id="lab-answer-title">Send context to the assistant</h2>
        <p class="muted small">Select the chunks to include, then see a simulated answer based on that context.</p>
        <button class="secondary lab-button" id="lab-generate" type="button" disabled>Generate answer <span aria-hidden="true">→</span></button>
        <div id="lab-answer" aria-live="polite"></div>
      </section>
      <p class="lab-footnote">In production, a metadata filter is not a substitute for authorization.</p>`;
}

function setupRagLab(root: HTMLElement, complete: () => void): void {
  const form = root.querySelector<HTMLFormElement>('#lab-form')!;
  const resultsElement = root.querySelector<HTMLElement>('#lab-results')!;
  const answerElement = root.querySelector<HTMLElement>('#lab-answer')!;
  const generate = root.querySelector<HTMLButtonElement>('#lab-generate')!;
  let results: Result[] = [];
  let safeSearch = false;

  form.addEventListener('change', () => {
    results = [];
    safeSearch = false;
    resultsElement.innerHTML = '<p class="muted small">Settings changed. Run the search again.</p>';
    answerElement.innerHTML = '';
    generate.disabled = true;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const model = data.get('model') === 'different' ? 'different' : 'matching';
    const filter = data.get('tenant') === 'acme' ? 'acme' : data.get('tenant') === 'contoso' ? 'contoso' : 'all';
    const count = Math.max(1, Math.min(3, Number(data.get('count')) || 1));
    results = searchLabDocuments(model, filter, count);
    safeSearch = model === 'matching' && filter === 'acme';
    const crossTenant = results.some(({ document }) => document.tenant !== 'acme');
    resultsElement.innerHTML = `
      ${model === 'different' ? '<p class="lab-alert">Different models can produce incompatible vectors. These rankings are unreliable.</p>' : ''}
      ${crossTenant ? '<p class="lab-alert">Another tenant’s data was retrieved. Filter for Acme before building the context.</p>' : ''}
      <p class="lab-help">Select the chunks to send. Bars show illustrative similarity, not confidence.</p>
      <div class="lab-results-list">${results.map(({ document, score }, index) => `
        <label class="lab-result">
          <input type="checkbox" value="${document.id}" checked>
          <span class="lab-result-body">
            <span class="lab-result-title"><strong>${document.title}</strong><span>#${index + 1}</span></span>
            <span>${document.text}</span>
            <span class="lab-score"><span>Similarity</span><strong>${Math.round(score * 100)}%</strong></span>
            <span class="lab-meter"><span style="width:${Math.round(score * 100)}%"></span></span>
          </span>
        </label>`).join('')}</div>`;
    answerElement.innerHTML = '';
    generate.disabled = false;
  });

  resultsElement.addEventListener('change', () => {
    answerElement.innerHTML = '';
  });

  generate.addEventListener('click', () => {
    const selected = new Set([...resultsElement.querySelectorAll<HTMLInputElement>('input:checked')].map((input) => input.value));
    const answer = labAnswer(results.filter(({ document }) => selected.has(document.id)));
    answerElement.innerHTML = `<div class="lab-answer-box ${answer.grounded ? 'grounded' : 'caution'}"><strong>Simulated response</strong><p>${answer.text}</p>
      ${answer.warning ? `<p class="lab-answer-warning">${answer.warning}</p>` : ''}
      ${answer.grounded && !safeSearch ? '<p class="lab-answer-warning">To complete the challenge, use the matching embedding model and filter for Acme before retrieval.</p>' : ''}
    </div>`;
    if (answer.grounded && safeSearch) complete();
  });
}

export const ragLab: Lab = {
  id: 'rag', domain: 'data', title: 'Build a RAG pipeline',
  description: 'Tune vector retrieval and choose the context for an answer.',
  goal: 'Find Acme’s refund policy with a matching model and tenant filter, then generate a grounded answer.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval',
  render: renderRagLab, mount: setupRagLab,
};

