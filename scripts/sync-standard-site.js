const fs = require("node:fs");
const path = require("node:path");
const dns = require("node:dns/promises");
const { deterministicTid, TID_REGEX } = require("./tid.js");

const MANIFEST_PATH = path.resolve(__dirname, "..", ".cache", "standard-site-manifest.json");
const PUB_COLLECTION = "site.standard.publication";
const DOC_COLLECTION = "site.standard.document";

async function resolveDid(handle) {
  try {
    const records = await dns.resolveTxt(`_atproto.${handle}`);
    const match = records.flat().find((r) => r.startsWith("did="));
    if (match) return match.slice(4).trim();
  } catch {
    // Fall through to HTTPS well-known lookup
  }

  const res = await fetch(`https://${handle}/.well-known/atproto-did`);
  if (!res.ok) {
    throw new Error(`Failed to resolve handle "${handle}" (HTTP ${res.status})`);
  }
  return (await res.text()).trim();
}

async function resolvePds(didOrHandle) {
  const did = didOrHandle.startsWith("did:")
    ? didOrHandle
    : await resolveDid(didOrHandle);

  let docUrl;
  if (did.startsWith("did:plc:")) {
    docUrl = `https://plc.directory/${encodeURIComponent(did)}`;
  } else if (did.startsWith("did:web:")) {
    const host = decodeURIComponent(did.slice("did:web:".length));
    docUrl = `https://${host}/.well-known/did.json`;
  } else {
    throw new Error(`Unsupported DID method: ${did}`);
  }

  const res = await fetch(docUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch DID document from ${docUrl} (HTTP ${res.status})`);
  }
  const doc = await res.json();

  const pds = doc.service?.find(
    (s) => s.id === "#atproto_pds" || s.type === "AtprotoPersonalDataServer"
  );
  if (!pds?.serviceEndpoint) {
    throw new Error(`No AtprotoPersonalDataServer service found in DID document for ${did}`);
  }

  return { did, pdsUrl: pds.serviceEndpoint.replace(/\/+$/, "") };
}

async function createSession(pdsUrl, identifier, password) {
  const res = await fetch(`${pdsUrl}/xrpc/com.atproto.server.createSession`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`createSession failed (HTTP ${res.status}): ${errText}`);
  }
  return res.json();
}

async function listAllRecords(pdsUrl, repo, collection) {
  const records = new Map();
  let cursor;

  do {
    const params = new URLSearchParams({ repo, collection, limit: "100" });
    if (cursor) params.set("cursor", cursor);

    const res = await fetch(`${pdsUrl}/xrpc/com.atproto.repo.listRecords?${params}`);
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`listRecords(${collection}) failed (HTTP ${res.status}): ${errText}`);
    }
    const data = await res.json();
    for (const item of data.records || []) {
      const rkey = item.uri.split("/").pop();
      records.set(rkey, item.value);
    }
    cursor = data.cursor;
  } while (cursor);

  return records;
}

async function putRecord(pdsUrl, accessJwt, repo, collection, rkey, record) {
  const res = await fetch(`${pdsUrl}/xrpc/com.atproto.repo.putRecord`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessJwt}`
    },
    body: JSON.stringify({ repo, collection, rkey, record })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`putRecord(${collection}/${rkey}) failed (HTTP ${res.status}): ${errText}`);
  }
  return res.json();
}

function stableStringify(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return `[${obj.map(stableStringify).join(",")}]`;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(",")}}`;
}

function buildPublicationRecord(site) {
  const baseUrl = String(site.url || "").replace(/\/+$/, "");
  const description = [site.tagline, site.subtitle].filter(Boolean).join(" — ");

  const record = {
    $type: PUB_COLLECTION,
    url: baseUrl,
    name: site.title,
    preferences: {
      showInDiscover: true
    }
  };
  if (description) record.description = description;
  return record;
}

function buildDocumentRecord(post, publicationUri) {
  const record = {
    $type: DOC_COLLECTION,
    site: publicationUri,
    path: post.path,
    title: post.title,
    publishedAt: post.publishedAt
  };
  if (post.description) record.description = post.description;
  if (post.tags && post.tags.length > 0) record.tags = post.tags;
  if (post.textContent) record.textContent = post.textContent;
  return record;
}

/**
 * Sync publication and document records to the user's ATProto PDS.
 *
 * @param {object} options
 * @param {object} options.site - Site metadata from src/_data/site.json
 * @param {Array<object>} options.posts - Built post entries
 * @param {boolean} [options.dryRun=false] - Preview records without writing to PDS
 * @param {boolean} [options.force=false] - Upsert even if unchanged
 */
async function syncStandardSite({ site, posts, dryRun = false, force = false }) {
  const pubRkey = site?.publicationRkey;
  if (!pubRkey || !TID_REGEX.test(pubRkey)) {
    throw new Error(`Invalid or missing site.publicationRkey in site.json: "${pubRkey}"`);
  }

  const identity =
    process.env.ATPROTO_HANDLE ||
    process.env.ATPROTO_DID ||
    site?.author?.did ||
    site?.author?.handle;

  if (!identity) {
    throw new Error("No ATProto DID or handle configured (set site.author.did or ATPROTO_HANDLE)");
  }

  const did = site?.author?.did || (identity.startsWith("did:") ? identity : null);
  let resolvedDid = did;
  let pdsUrl = null;

  if (!dryRun) {
    const resolved = await resolvePds(identity);
    resolvedDid = resolved.did;
    pdsUrl = resolved.pdsUrl;
    console.log(`[standard.site] Resolved ${identity} -> ${resolvedDid} (PDS: ${pdsUrl})`);
  } else {
    try {
      const resolved = await resolvePds(identity);
      resolvedDid = resolved.did;
      pdsUrl = resolved.pdsUrl;
      console.log(`[standard.site] [dry-run] Resolved ${identity} -> ${resolvedDid} (PDS: ${pdsUrl})`);
    } catch (err) {
      console.log(`[standard.site] [dry-run] Skipping live PDS lookup (${err.message})`);
    }
  }

  const pubUri = `at://${resolvedDid}/${PUB_COLLECTION}/${pubRkey}`;
  const pubRecord = buildPublicationRecord(site);

  const desiredDocs = [];
  let skipped = 0;
  const nowMs = Date.now();

  for (const post of posts || []) {
    if (post.draft) {
      console.log(`[standard.site] Skipping ${post.path} (draft)`);
      skipped++;
      continue;
    }
    if (!post.title || !String(post.title).trim()) {
      console.log(`[standard.site] Skipping ${post.path} (missing title)`);
      skipped++;
      continue;
    }
    const publishedMs = new Date(post.publishedAt).getTime();
    if (!Number.isFinite(publishedMs) || publishedMs > nowMs) {
      console.log(`[standard.site] Skipping ${post.path} (future date: ${post.publishedAt})`);
      skipped++;
      continue;
    }
    const rkey = post.rkey || deterministicTid(post.publishedAt, post.path);
    desiredDocs.push({
      rkey,
      record: buildDocumentRecord(post, pubUri)
    });
  }

  if (dryRun) {
    console.log(`[standard.site] [dry-run] Publication: ${pubUri}`);
    console.log(JSON.stringify(pubRecord, null, 2));
    console.log(`[standard.site] [dry-run] Documents (${desiredDocs.length} ready, ${skipped} skipped):`);
    for (const { rkey, record } of desiredDocs) {
      const textLen = record.textContent ? record.textContent.length : 0;
      console.log(`  - ${rkey} | ${record.publishedAt.slice(0, 10)} | ${record.path} | "${record.title}" (${textLen} chars)`);
    }
    return { dryRun: true, publication: pubUri, documents: desiredDocs.length, skipped };
  }

  const password = process.env.ATPROTO_APP_PASSWORD;
  if (!password) {
    throw new Error("Missing ATPROTO_APP_PASSWORD environment variable.");
  }

  const identifier = process.env.ATPROTO_IDENTIFIER || resolvedDid;
  const session = await createSession(pdsUrl, identifier, password);
  const repo = session.did || resolvedDid;
  const accessJwt = session.accessJwt;

  const existingPubs = await listAllRecords(pdsUrl, repo, PUB_COLLECTION);
  const existingDocs = await listAllRecords(pdsUrl, repo, DOC_COLLECTION);

  let upserted = 0;
  let unchanged = 0;

  const currentPub = existingPubs.get(pubRkey);
  if (force || !currentPub || stableStringify(currentPub) !== stableStringify(pubRecord)) {
    await putRecord(pdsUrl, accessJwt, repo, PUB_COLLECTION, pubRkey, pubRecord);
    console.log(`[standard.site] Upserted publication ${pubUri}`);
    upserted++;
  } else {
    console.log(`[standard.site] Publication unchanged (${pubUri})`);
    unchanged++;
  }

  for (const { rkey, record } of desiredDocs) {
    const existing = existingDocs.get(rkey);
    if (!force && existing && stableStringify(existing) === stableStringify(record)) {
      unchanged++;
      continue;
    }
    await putRecord(pdsUrl, accessJwt, repo, DOC_COLLECTION, rkey, record);
    console.log(`[standard.site] Upserted document ${rkey} (${record.path})`);
    upserted++;
  }

  console.log(`[standard.site] Done! upserted=${upserted}, unchanged=${unchanged}, skipped=${skipped}`);
  return { dryRun: false, upserted, unchanged, skipped };
}

function loadManifest(manifestPath = MANIFEST_PATH) {
  if (!fs.existsSync(manifestPath)) {
    throw new Error(
      `Manifest not found at ${manifestPath}. Run "npm run build" first to generate it.`
    );
  }
  return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
}

if (require.main === module) {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const force = args.has("--force");

  (async () => {
    const manifest = loadManifest();
    await syncStandardSite({
      site: manifest.site,
      posts: manifest.posts,
      dryRun,
      force
    });
  })().catch((err) => {
    console.error(`[standard.site] Error: ${err.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  MANIFEST_PATH,
  resolveDid,
  resolvePds,
  syncStandardSite,
  loadManifest
};
