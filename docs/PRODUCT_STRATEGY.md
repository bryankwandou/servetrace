# ServeTrace product strategy

## Fixed wedge

ServeTrace is not another restaurant dashboard. It is a compliance-control and evidence layer for independent restaurants and small groups that cannot afford enterprise food-safety tooling but still carry the same inspection, labor, and operational risk.

The core loop is: capture a critical fact, enforce the required operational decision, record the correction, and preserve evidence that the control happened in sequence.

## Brutal idea audit

The original RestaurantOS direction was too broad, too easy to copy, and too close to an undifferentiated collection of temperature logs, scheduling, and inventory. “AI scheduling” is not a moat. “Web3 integration” is not a customer benefit by itself. A polished dashboard without hard enforcement would create false confidence and increase liability.

ServeTrace fixes that by making enforcement and proof the product:

1. Unsafe readings remove dependent items from service instead of producing passive alerts.
2. No manager role receives a manual unblock path.
3. AI can propose schedules but cannot overrule deterministic labor constraints.
4. Inventory movements become operational evidence rather than an isolated count.
5. Public-chain anchoring stores only evidence digests, never private operating data.
6. Operator wallet verification creates portable proof of who approved or witnessed a compliance event without making wallet ownership a permission bypass.

## Governed agent position

ServeTrace does not sell an autonomous chatbot. The agent is an operational router: Groq interprets the manager's request and selects one bounded tool, while the server computes facts and executes actions under existing hard rules. This prevents a persuasive model response from clearing a food-safety block or publishing an illegal schedule.

Every agent run returns the selected tool, model, provider request receipt, deterministic observations, next actions, and a linked evidence hash. That makes the AI feature demonstrable and auditable rather than decorative.

## Buyer and business model

- Initial buyer: owner-operator or general manager of a 1–10 location restaurant group.
- Daily user: shift manager, line cook, prep cook, and kitchen display.
- Pricing thesis: per-location subscription with a base compliance tier and a multi-location evidence/reporting tier.
- Expansion: insurance readiness, franchise oversight, maintenance prediction from temperature drift, supplier traceability, and inspector-ready exports.

## Defensibility

The moat is the longitudinal control graph: equipment, readings, affected menu items, corrective actions, labor decisions, inventory movements, and linked evidence. The product becomes more valuable as it learns normal operating ranges and response times for each location.

## Product score after iteration

| Dimension | Score | Reason |
|---|---:|---|
| Value proposition | 9.3/10 | Clear risk reduction tied to real restaurant operations. |
| Target user clarity | 9.0/10 | Independent operators and small groups are explicit. |
| Core loop | 9.5/10 | Fact → enforcement → correction → evidence is coherent. |
| Technical necessity | 9.1/10 | Server-side hard controls are integral, not decorative. |
| Web3 necessity | 7.8/10 | Useful only for optional third-party-verifiable digests. |
| Competitive moat | 8.6/10 | Control graph and evidence history compound over time. |
| Monetization | 8.7/10 | Per-location SaaS maps to buyer economics. |
| Naming and messaging | 9.2/10 | ServeTrace communicates service operations and traceability. |

No honest pre-market product deserves 99.5/100. The next proof is pilot retention, inspection outcomes, and measured reduction in unsafe-service response time.
