// Nominatim (the free OpenStreetMap search) allows at most one request a second from our server.
// Every Dream Route caller waits its turn here, so many searches at once no longer get the server blocked (HTTP 429/629).
const GAP = 1100;
let next = 0;

// Resolves when it is this caller's turn; turns are handed out in order, GAP ms apart
function turn() {
  const now = Date.now(), at = Math.max(now, next);
  next = at + GAP;
  return new Promise(r => setTimeout(r, at - now));
}

async function nominatim(url, headers, ms = 15000) {
  await turn();
  return fetch(url, { headers, signal: AbortSignal.timeout(ms) });
}

module.exports = { turn, nominatim };
