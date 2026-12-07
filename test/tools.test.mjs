// Tool contract test.
//
// The README promises one tool with a specific name and parameter set. The upstream list can
// change without a single commit here, and the README would start lying silently. These checks
// catch that before a user does.
//
// One live call serves two checks. Listing tools accepts any key, so a check that only lists
// tools stays green with a revoked or mistyped key. The same call confirms the response shape
// the README documents. That call costs 10 credits.
//
// Run: HASDATA_API_KEY=YOUR_HASDATA_API_KEY npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const ENDPOINT = 'https://mcp.hasdata.com/mcp?apis=baidu';
const KEY = process.env.HASDATA_API_KEY;
const TIMEOUT_MS = 60_000;

const TOOL = 'hasdata_baidu_serp_getBaiduSearchResults';
const REQUIRED = ['q'];

// Fixed values the README lists by name. The server may add a value without breaking anything
// here, but it may not drop one the README promises.
const ENUMS = {
    language: ['all', 'simplified', 'traditional'],
    timePeriod: ['day', 'week', 'month', 'year'],
    fileType: ['pdf', 'doc', 'xls', 'ppt', 'rtf'],
    searchIn: ['title', 'url'],
};

// Parameters the README documents that take free values.
const PARAMS = ['dateFrom', 'dateTo', 'site', 'page', 'num'];

// A plain Chinese noun. It has ranked pages on every call we made, and Baidu is a Chinese
// search engine, so a canary in Chinese tests the path users take.
const CANARY_QUERY = '咖啡';

// A streamable HTTP body arrives either as plain JSON or as server-sent events. One SSE event
// can span several data: lines, several events can share one response, and a server is free to
// send progress notifications before the answer. So collect every event and pick the message
// carrying our request id instead of trusting the first data: line.
function parseRpc(raw, id) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) return JSON.parse(trimmed);

    const messages = [];
    for (const event of trimmed.split(/\r?\n\r?\n+/)) {
        const data = event
            .split(/\r?\n/)
            .filter((l) => l.startsWith('data:'))
            .map((l) => l.slice(5).replace(/^ /, ''))
            .join('\n');
        if (!data || data === '[DONE]') continue;
        try {
            messages.push(JSON.parse(data));
        } catch {
            // A keep-alive or a partial event is not our response.
        }
    }
    assert.ok(messages.length, `no JSON-RPC message in the response: ${raw.slice(0, 300)}`);
    const match = messages.find((m) => m.id === id);
    assert.ok(match, `no message with id ${id} in the response: ${raw.slice(0, 300)}`);
    return match;
}

let nextId = 1;

async function rpc(method, params = {}) {
    // Every repo's CI shares one key and one plan's concurrency. When several of these repos
    // are pushed at once their contract runs can collide, and the response then carries the
    // code concurrency_limit. The call is retried before the test gives up. A 401 still fails
    // on the first attempt.
    for (let attempt = 1; ; attempt++) {
        const id = nextId++;
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: {
                'x-api-key': KEY,
                'Content-Type': 'application/json',
                // The server answers over streamable HTTP, so accept both a plain body and a stream.
                Accept: 'application/json, text/event-stream',
            },
            body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        assert.equal(res.status, 200, `${method} returned ${res.status}`);
        const raw = await res.text();
        if (raw.includes('concurrency_limit') && attempt < 5) {
            await new Promise((r) => setTimeout(r, attempt * 4000));
            continue;
        }
        return { raw, body: parseRpc(raw, id) };
    }
}

// One network round trip for every test that needs the list.
let toolsPromise;
function listTools() {
    toolsPromise ??= rpc('tools/list').then(({ body }) => {
        assert.ok(body.result?.tools, 'the response carried no result.tools');
        return body.result.tools;
    });
    return toolsPromise;
}

// One paid round trip, shared by the checks that need a real answer.
let searchPromise;
function liveSearch() {
    searchPromise ??= rpc('tools/call', {
        name: TOOL,
        arguments: { q: CANARY_QUERY },
    });
    return searchPromise;
}

const live = { skip: KEY ? false : 'HASDATA_API_KEY is not set, skipping the live checks' };

test('apis=baidu exposes the documented tool and nothing else', live, async () => {
    const tools = await listTools();
    const names = tools.map((t) => t.name).sort().join(', ');
    assert.equal(tools.length, 1, `expected 1 tool, got ${tools.length}: ${names}`);
    assert.equal(tools[0].name, TOOL, `the tool is now called ${tools[0].name}`);
});

test('the tool still requires its search term and carries a description', live, async () => {
    const [tool] = await listTools();
    const required = tool.inputSchema?.required ?? [];
    for (const param of REQUIRED) {
        assert.ok(required.includes(param), `${TOOL} should require ${param}, declares: ${required.join(', ') || 'nothing'}`);
    }
    assert.ok((tool.description || '').trim().length > 20, `${TOOL} has an empty or near-empty description`);
});

test('the parameters the README documents are still in the schema', live, async () => {
    const [tool] = await listTools();
    const props = tool.inputSchema?.properties ?? {};
    for (const param of [...REQUIRED, ...PARAMS, ...Object.keys(ENUMS)]) {
        assert.ok(props[param], `${TOOL} no longer accepts ${param}`);
    }
    for (const [param, values] of Object.entries(ENUMS)) {
        const offered = props[param]?.enum ?? [];
        for (const value of values) {
            assert.ok(offered.includes(value), `${param} no longer accepts ${value}, offers: ${offered.join(', ') || 'no enum'}`);
        }
    }
});

test('the key is accepted by HasData', live, async () => {
    const { raw } = await liveSearch();
    assert.ok(!raw.includes('401 Unauthorized'), 'HasData rejected the key');
    assert.ok(!raw.includes('"isError":true'), `the tool call failed: ${raw.slice(0, 300)}`);
});

// The README says the result count moves with Baidu, so this asserts the shape instead:
// results arrive, and each one carries the fields the README calls guaranteed.
test('a live search in Chinese still returns parsed organic results', live, async () => {
    const { body } = await liveSearch();
    const text = body.result?.content?.[0]?.text ?? '';
    const payload = JSON.parse(text);
    const results = payload.json?.organicResults;

    assert.ok(Array.isArray(results), `no organicResults array in the response: ${text.slice(0, 300)}`);
    assert.ok(results.length, 'organicResults came back empty');

    for (const r of results) {
        assert.equal(typeof r.position, 'number', `a result carried no numeric position: ${JSON.stringify(r).slice(0, 160)}`);
        assert.ok(r.link, `a result carried no link: ${JSON.stringify(r).slice(0, 160)}`);
        assert.ok(r.title, `a result carried no title: ${JSON.stringify(r).slice(0, 160)}`);
    }

    // The README says the query Baidu received is echoed back and that the next page is linked.
    assert.equal(payload.json?.searchInformation?.queryDisplayed, CANARY_QUERY, 'searchInformation.queryDisplayed no longer echoes the query');
    assert.equal(typeof payload.json?.pagination?.currentPage, 'number', 'pagination.currentPage is missing');
});

// The resources section of the README is written from the live server, and the server can
// change it without a commit here. These checks need no API key, because prompts/list
// and resources/list are served without one, so they run on a fork too.
const README_MD = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');

async function anonymousRpc(method, params = {}) {
    const id = nextId++;
    const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    assert.equal(res.status, 200, `${method} returned ${res.status}`);
    return parseRpc(await res.text(), id).result;
}

// The section writes "ships one prompt" for a single entry and "ships 7 prompts" otherwise.
const statedCount = (verb) => {
    const m = README_MD.match(new RegExp(verb + String.raw`\s+(one|\d+)\s`));
    if (!m) return null;
    return m[1] === 'one' ? 1 : Number(m[1]);
};

test('the README states how many prompts the server serves', async () => {
    const { prompts } = await anonymousRpc('prompts/list');
    const stated = statedCount('ships');
    if (!prompts.length) {
        assert.equal(stated, null, 'the README claims prompts the server does not serve');
        return;
    }
    assert.ok(stated !== null, 'the server serves prompts and the README does not say how many');
    assert.equal(stated, prompts.length, `the README says ${stated} prompts, the server serves ${prompts.length}`);
});

test('the README states how many resources the server serves', async () => {
    const { resources } = await anonymousRpc('resources/list');
    const stated = statedCount('exposes');
    if (!resources.length) {
        assert.equal(stated, null, 'the README claims resources the server does not serve');
        return;
    }
    assert.ok(stated !== null, 'the server serves resources and the README does not say how many');
    assert.equal(stated, resources.length, `the README says ${stated} resources, the server serves ${resources.length}`);
});

test('every parameter with a fixed list is named in the README', async () => {
    const { resources } = await anonymousRpc('resources/list');
    const missing = resources
        .map((r) => (r.uri || '').split('/').pop())
        .filter((p) => p && !README_MD.includes(`\`${p}\``));
    assert.deepEqual(missing, [], `parameters the README does not name: ${missing.join(', ')}`);
});

// The resources table prints how many values each list holds. Reading a resource costs nothing
// and needs no key, so the counts are checked against the server.
test('the value counts in the README resources table match the server', async () => {
    const { resources } = await anonymousRpc('resources/list');
    for (const r of resources) {
        const param = (r.uri || '').split('/').pop();
        const row = README_MD.match(new RegExp('^\\| `' + param + '` \\| (\\d+) \\|', 'm'));
        assert.ok(row, `the resources table has no row for ${param}`);
        const { contents } = await anonymousRpc('resources/read', { uri: r.uri });
        const values = JSON.parse(contents?.[0]?.text ?? 'null');
        const list = Array.isArray(values) ? values : values?.values ?? values?.enum;
        assert.ok(Array.isArray(list), `could not read a value list from ${r.uri}`);
        assert.equal(Number(row[1]), list.length, `the README says ${row[1]} values for ${param}, the server serves ${list.length}`);
    }
});
