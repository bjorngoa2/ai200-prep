import type { Lab, LabOutcome } from './types';
import { outcomeMarkup } from './types';
import { mountFormSimulation } from './form';

export function simulateMessaging(broker: string, settlement: string): { deliveries: string[]; outcome: LabOutcome } {
  const deliveries = broker === 'topic'
    ? ['Inventory subscription: received', 'Email subscription: received']
    : ['Inventory consumer: received', 'Email consumer: no message'];
  if (broker !== 'topic') return {
    deliveries,
    outcome: { success: false, message: 'A queue distributes messages among competing consumers.', explanation: 'Use a topic with a subscription for each independent recipient when both need the event.' },
  };
  if (settlement !== 'complete') return {
    deliveries: [...deliveries, 'Uncompleted messages can be redelivered'],
    outcome: { success: false, message: 'Both subscriptions receive a copy, but the messages were not completed.', explanation: 'After successful processing, complete each peek-locked message. Consumers should still be idempotent.' },
  };
  return {
    deliveries: [...deliveries, 'Both messages completed'],
    outcome: { success: true, message: 'Both services receive and complete their own message.', explanation: 'A topic fans out to subscriptions. Each subscription tracks and settles its own delivery.' },
  };
}

function deliveryDiagram(topic: boolean): string {
  return `<figure class="delivery-figure">
    <div data-motion-area>
      <svg class="delivery-map" viewBox="0 0 320 195" aria-hidden="true">
        <path class="delivery-line" d="M160 38 V70 M160 103 L72 145"></path>
        <path class="delivery-line ${topic ? '' : 'inactive'}" d="M160 103 L248 145"></path>
        <rect x="100" y="5" width="120" height="33" rx="9"></rect>
        <text x="160" y="26" text-anchor="middle">Order</text>
        <rect x="100" y="70" width="120" height="33" rx="9"></rect>
        <text x="160" y="91" text-anchor="middle">${topic ? 'Topic' : 'Queue'}</text>
        <rect x="8" y="145" width="128" height="44" rx="9"></rect>
        <text x="72" y="163" text-anchor="middle">Inventory</text>
        <text class="delivery-caption" x="72" y="179" text-anchor="middle">Received</text>
        <rect class="${topic ? '' : 'inactive'}" x="184" y="145" width="128" height="44" rx="9"></rect>
        <text x="248" y="163" text-anchor="middle">Email</text>
        <text class="delivery-caption" x="248" y="179" text-anchor="middle">${topic ? 'Received' : 'No message'}</text>
        <circle class="delivery-token" cx="160" cy="70" r="5" data-motion-token data-from-y="-32"></circle>
        <circle class="delivery-token" cx="72" cy="145" r="5" data-motion-token data-from-x="88" data-from-y="-42" data-delay="0.5"></circle>
        ${topic ? '<circle class="delivery-token" cx="248" cy="145" r="5" data-motion-token data-from-x="-88" data-from-y="-42" data-delay="0.5"></circle>' : ''}
      </svg>
    </div>
    <figcaption class="lab-help">${topic ? 'Each subscription receives a copy.' : 'One competing consumer receives this message.'}</figcaption>
    <button class="lab-replay" type="button" data-replay-motion>↻ Replay message flow</button>
  </figure>`;
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Message flow: publisher, broker, subscribers, settlement">
      <div><span>01</span><strong>Publisher</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Broker</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>Consumers</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>Settle</strong></div>
    </div>
    <section class="lab-card lab-question">
      <p class="lab-step">SCENARIO</p><h2>One order, two services</h2>
      <p class="muted small">Both Inventory and Email must independently receive an order message. They use peek-lock and process successfully.</p>
    </section>
    <form class="lab-card" id="messaging-form">
      <p class="lab-step">CONFIGURE DELIVERY</p><h2>Route the message</h2>
      <label for="message-broker">Service Bus entity</label>
      <select id="message-broker" name="broker">
        <option value="queue">One queue, two competing consumers</option><option value="topic">Topic with two subscriptions</option>
      </select>
      <label for="message-settlement">After successful processing</label>
      <select id="message-settlement" name="settlement">
        <option value="abandon">Abandon / do not complete</option><option value="complete">Complete each message</option>
      </select>
      <button class="primary lab-button" type="submit">Send an order <span aria-hidden="true">→</span></button>
    </form>
    <section class="lab-card">
      <p class="lab-step">DELIVERY TRACE</p><h2>Watch the message move</h2>
      <div id="messaging-output" aria-live="polite"><p class="muted small">Send an order to inspect the simulated deliveries.</p></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  mountFormSimulation(root, complete, {
    form: '#messaging-form', output: '#messaging-output', changed: 'Settings changed. Send another order to see the result.',
    run(data) {
      const result = simulateMessaging(String(data.get('broker')), String(data.get('settlement')));
      return {
        success: result.outcome.success,
        html: `${deliveryDiagram(data.get('broker') === 'topic')}<ol class="lab-trace">${result.deliveries.map((delivery, index) =>
          `<li><span>Step ${index + 1}</span><strong>${delivery}</strong></li>`).join('')}</ol>${outcomeMarkup(result.outcome)}`,
      };
    },
  });
}

export const messagingLab: Lab = {
  id: 'messaging', domain: 'connect', title: 'Route an order',
  description: 'Experiment with queues, topics and message settlement.',
  goal: 'Deliver and complete one message for both services.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-queues-topics-subscriptions',
  hasMotion: true, render, mount,
};
