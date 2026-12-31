const crypto = require("node:crypto");

const BASE32_SORTABLE = "234567abcdefghijklmnopqrstuvwxyz";
const TID_REGEX = /^[234567abcdefghij][234567abcdefghijklmnopqrstuvwxyz]{12}$/;

/**
 * Generate a deterministic 13-character ATProto TID from a date and seed string.
 * Layout (64-bit unsigned):
 *   bit 63:     0
 *   bits 62-10: 53-bit Unix timestamp in microseconds
 *   bits 9-0:   10-bit clock ID derived from SHA-256(seed)
 *
 * @param {Date|string|number} date
 * @param {string} seed
 * @returns {string}
 */
function deterministicTid(date, seed) {
  const ms = new Date(date).getTime();
  if (!Number.isFinite(ms) || ms < 0) {
    throw new Error(`Invalid date for deterministicTid: ${date}`);
  }

  const micros = BigInt(ms) * 1000n;
  const hash = crypto.createHash("sha256").update(String(seed || "")).digest();
  const clockId = BigInt(((hash[0] << 8) | hash[1]) & 0x3ff);

  let value = (micros << 10n) | clockId;
  let tid = "";
  for (let i = 0; i < 13; i++) {
    tid = BASE32_SORTABLE[Number(value & 31n)] + tid;
    value >>= 5n;
  }

  if (!TID_REGEX.test(tid)) {
    throw new Error(`Generated invalid TID "${tid}" for date=${date}, seed=${seed}`);
  }

  return tid;
}

module.exports = { deterministicTid, TID_REGEX };
