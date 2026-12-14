import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const id = process.argv[2];
assert.match(id ?? '', /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/, 'Supply the public result UUID to remove');
const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
const database = config.d1_databases?.find(binding => binding.binding === 'RESULTS_DB');
assert.match(database?.database_id ?? '', /^[a-f0-9-]{36}$/, 'Configure the real RESULTS_DB database ID first');
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
assert.match(account ?? '', /^[a-f0-9]{32}$/, 'Set the intended Cloudflare account ID');
assert.ok(token, 'Supply a scoped D1 credential through secure environment settings');
const query = { sql: readFileSync('server/moderation.sql', 'utf8'), params: [id, Date.now()] };
const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database.database_id}/query`, {
  method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(query),
});
const data = await response.json();
assert.ok(response.ok && data.success && data.result?.every(result => result.success), 'Removal failed; verify the target, D1 permission and service availability');
console.log(JSON.stringify({ removedResult: id, database: database.database_name, note: 'Board caches expire within30seconds; local player history is unchanged.' }));
