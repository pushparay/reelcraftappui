# Known issues / not done

- **E2E tests need a running stack.** They are not in CI yet (that needs the API, worker and storage as services);
  run them locally against the dev servers or the production compose stack.
- **CSP allows `'unsafe-inline'` scripts** (Next.js pages router bootstrap and the no-flash theme script). A
  nonce-based CSP needs middleware.
- **Format gallery cards are illustrations**, not example outputs. Real sample renders per format would make the
  gallery closer to Template.net's thumbnail grid.
- **Regenerate caption** updates the text only; the hook already rendered into the media stays.
- **Polling** instead of SSE: up to 1.5 s latency per status update.
