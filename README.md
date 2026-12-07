# Baidu MCP Server

<!-- mcp-name: com.hasdata/baidu -->

A hosted [Baidu MCP server](https://docs.hasdata.com/apis/baidu/serp?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp&utm_content=readme-intro) that gives Claude, Cursor, Windsurf and any other MCP client one read-only Baidu tool. Search Baidu in Chinese or English, narrow the page by site, file type, date and Chinese script, and get the organic results, the ads, Baidu's AI answer and its answer boxes as structured JSON, with no Baidu account and nothing to host.

It reads the Baidu desktop results page a signed-out visitor sees.

**1,000 free credits every month, no card required**, which is 100 Baidu calls at the 10-credit rate.

```
https://mcp.hasdata.com/mcp?apis=baidu
```

[![Glama score](https://glama.ai/mcp/servers/HasData/baidu-mcp/badges/score.svg)](https://glama.ai/mcp/servers/HasData/baidu-mcp)
[![tool contract](https://github.com/HasData/baidu-mcp/actions/workflows/contract.yml/badge.svg)](https://github.com/HasData/baidu-mcp/actions/workflows/contract.yml)
[![MCP](https://img.shields.io/badge/MCP-remote%20%7C%20streamable%20HTTP-6366f1?style=flat-square)](https://modelcontextprotocol.io)
[![Tools](https://img.shields.io/badge/tools-1-10b981?style=flat-square)](#tools)
[![npm](https://img.shields.io/npm/v/@hasdata/baidu-mcp?style=flat-square&logo=npm&label=npm&color=cb3837)](https://www.npmjs.com/package/@hasdata/baidu-mcp)
[![PyPI](https://img.shields.io/pypi/v/hasdata-baidu-mcp?style=flat-square&logo=pypi&logoColor=white&label=PyPI&color=3775a9)](https://pypi.org/project/hasdata-baidu-mcp/)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

## Contents

- [What you need](#what-you-need)
- [Quick start](#quick-start)
- [Example prompts](#example-prompts)
- [Tools](#tools)
- [Resources](#resources)
- [Errors and failure paths](#errors-and-failure-paths)
- [Pricing, free tier and limits](#pricing-free-tier-and-limits)
- [Tool selection](#tool-selection)
- [How it compares](#how-it-compares)
- [FAQ](#faq)
- [HasData links](#hasdata-links)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

## What you need

An MCP client and a HasData API key from the [dashboard](https://app.hasdata.com/sign-up?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp), free to create with no card. This is a remote server, so you connect with a URL and an `x-api-key` header, with no container to run and no Baidu account anywhere in the flow. A client that only speaks stdio reaches it through a thin launcher, published as `@hasdata/baidu-mcp` on npm and `hasdata-baidu-mcp` on PyPI, shown below.

## Quick start

The server URL is the same for every client. Each block follows that client's documented format for a remote server.

| Field | Value |
| :--- | :--- |
| URL | `https://mcp.hasdata.com/mcp?apis=baidu` |
| Transport | HTTP, streamable |
| Auth header | `x-api-key: YOUR_HASDATA_API_KEY` |

Clients with OAuth support can add the same URL as a connector and sign in without putting a key in a config file.

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add --transport http baidu "https://mcp.hasdata.com/mcp?apis=baidu" \
  --header "x-api-key: YOUR_HASDATA_API_KEY"
```

</details>

<details>
<summary><b>Claude Desktop</b></summary>

Customize, then Connectors, then Add, then Add custom connector. Paste `https://mcp.hasdata.com/mcp?apis=baidu`, continue and sign in.

For the config-file route, Claude Desktop loads only local (stdio) servers, so it reaches a remote server through a stdio launcher. The `@hasdata/baidu-mcp` package is that launcher, and it reads the key from the environment. Add this to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "baidu": {
      "command": "npx",
      "args": ["-y", "@hasdata/baidu-mcp"],
      "env": { "HASDATA_API_KEY": "YOUR_HASDATA_API_KEY" }
    }
  }
}
```

For Python instead of Node, swap the launcher for the PyPI package, which `uvx` runs without a manual install:

```json
{
  "mcpServers": {
    "baidu": {
      "command": "uvx",
      "args": ["hasdata-baidu-mcp"],
      "env": { "HASDATA_API_KEY": "YOUR_HASDATA_API_KEY" }
    }
  }
}
```

</details>

<details>
<summary><b>Cursor</b></summary>

`~/.cursor/mcp.json` for every project, or `.cursor/mcp.json` for one:

```json
{
  "mcpServers": {
    "baidu": {
      "url": "https://mcp.hasdata.com/mcp?apis=baidu",
      "headers": { "x-api-key": "YOUR_HASDATA_API_KEY" }
    }
  }
}
```

</details>

<details>
<summary><b>Windsurf</b></summary>

`~/.config/devin/mcp_config.json` for every project, or `.devin/mcp_config.json` in one project. The remote server goes under `serverUrl`:

```json
{
  "mcpServers": {
    "baidu": {
      "serverUrl": "https://mcp.hasdata.com/mcp?apis=baidu",
      "headers": { "x-api-key": "YOUR_HASDATA_API_KEY" }
    }
  }
}
```

</details>

<details>
<summary><b>Cline</b></summary>

```json
{
  "mcpServers": {
    "baidu": {
      "url": "https://mcp.hasdata.com/mcp?apis=baidu",
      "type": "streamableHttp",
      "headers": { "x-api-key": "YOUR_HASDATA_API_KEY" },
      "disabled": false
    }
  }
}
```

</details>

<details>
<summary><b>VS Code</b></summary>

`.mcp.json` at the workspace root, or `~/.copilot/mcp-config.json` for every workspace:

```json
{
  "mcpServers": {
    "baidu": {
      "type": "http",
      "url": "https://mcp.hasdata.com/mcp?apis=baidu",
      "headers": { "x-api-key": "YOUR_HASDATA_API_KEY" }
    }
  }
}
```

</details>

<details>
<summary><b>Codex CLI</b></summary>

`~/.codex/config.toml`. Codex reads the key from the `HASDATA_API_KEY` environment variable:

```toml
[mcp_servers.baidu]
url = "https://mcp.hasdata.com/mcp?apis=baidu"
env_http_headers = { "x-api-key" = "HASDATA_API_KEY" }
```

</details>

<details>
<summary><b>Gemini CLI</b></summary>

`~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "baidu": {
      "httpUrl": "https://mcp.hasdata.com/mcp?apis=baidu",
      "headers": { "x-api-key": "YOUR_HASDATA_API_KEY" }
    }
  }
}
```

</details>

## Example prompts

Paste one in and the agent picks the arguments itself. Each is annotated with the calls it takes, because in MCP the model decides how many calls to make and every successful call costs 10 credits.

> Search Baidu for 咖啡 and list who ranks, in order, with the site name of each. Mark the results that are Baidu's own pages.

*One call, 10 credits. Baidu's own cards, such as Baike, Tieba and Wenku, sit in the same `organicResults` list as third-party sites.*

> Who is advertising on Baidu for 咖啡 right now?

*One call, 10 credits. The `ads` block came back with one to four entries when Baidu showed ads and was missing when it did not.*

> Read me Baidu's AI answer for 咖啡 and the headings it is organised under.

*One call, 10 credits. The answer arrives as typed blocks in `aiOverview`, and the key is missing when Baidu writes no answer.*

> Find PDF documents about 咖啡 on Baidu.

*One call, 10 credits. `fileType` takes `pdf`, `doc`, `xls`, `ppt` or `rtf`.*

> What has zhihu.com published about 咖啡, according to Baidu?

*One call, 10 credits. `site` keeps the third-party results to one domain.*

> Show me Baidu results for 咖啡 published in January 2026 only.

*One call, 10 credits. `dateFrom` and `dateTo` take `yyyy-MM-dd` and are read in Beijing time.*

> Ask Baidu 100美元等于多少人民币 and give me the rate it shows.

*One call, 10 credits. Baidu answers with a currency converter, returned as `answerBox`.*

> Collect the first three pages of Baidu results for 咖啡 into one deduplicated list.

*Three calls, 30 credits. Each page is one call, and neighbouring pages can repeat a result.*

Paging costs a call each time, so the free tier goes further on narrow questions than on deep crawls.

## Tools

| Tool | What it returns |
| --- | --- |
| `hasdata_baidu_serp_getBaiduSearchResults` | One Baidu results page with organic results, ads, Baidu's AI answer, an answer box, related searches and pagination. 10 credits a call |

### Get Baidu search results

[`hasdata_baidu_serp_getBaiduSearchResults`](https://docs.hasdata.com/apis/baidu/serp?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp)

One Baidu results page.

| Parameter | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `q` | string | yes | The search term, which may include Baidu search operators |
| `language` | string | | `all`, `simplified` or `traditional`. Limits results to pages in simplified or traditional Chinese |
| `timePeriod` | string | | `day`, `week`, `month` or `year`. Limits results to pages published within that window |
| `dateFrom` | string | | The earliest publication date of the results, as `yyyy-MM-dd` |
| `dateTo` | string | | The latest publication date of the results, as `yyyy-MM-dd` |
| `site` | string | | Limits results to a single website, such as `zhihu.com` |
| `fileType` | string | | `pdf`, `doc`, `xls`, `ppt` or `rtf`. Limits results to documents of that file type |
| `searchIn` | string | | `title` or `url`. Matches the query only in page titles or only in URLs |
| `page` | number | | The page number of the results, from `1` to `76` |
| `num` | number | | The number of results per page, from `1` to `20` |

The samples are the payload only. A `tools/call` result carries it twice, as one text block and as `structuredContent`. Both hold `url`, `status`, `text` and `json`, with the scraped data under `json`. From a raw JSON-RPC response read `result.structuredContent.json`, or parse `result.content[0].text` and take `.json`. A chat client unwraps that for you.

The observations below come from 24 calls made on 7 December 2026. `organicResults`, `pagination`, `searchInformation` and `requestMetadata` came back on every call we made, and the wrapper's `text` was `null` on each. `ads`, `aiOverview`, `answerBox`, `relatedSearches`, `peopleAlsoSearchFor` and `topSearches` appear when the page carries them.

An organic result always has `position`, `title` and `link`. `source`, `snippet`, `snippetHighlightedWords` and `date` are there when Baidu prints them. This one came from `{ "q": "咖啡", "site": "zhihu.com" }`:

```json
{
  "position": 3,
  "title": "咖啡是如何分类的? - 知乎",
  "link": "https://www.zhihu.com/question/22311781",
  "source": "知乎",
  "snippet": "埃塞俄比亚咖啡、越南咖啡等等。市面上最优质的咖啡生豆通常会来自巴拿马、埃塞俄比亚等非洲、中南美洲国...",
  "snippetHighlightedWords": ["咖啡"],
  "date": "2013年12月18日"
}
```

A Baidu card in the same list can be this bare. This one came from `{ "q": "咖啡" }`:

```json
{
  "position": 5,
  "title": "咖啡(英语名词，指咖啡类物品或饮品) - 百度百科",
  "link": "https://baike.baidu.com/item/%E5%92%96%E5%95%A1/16003673"
}
```

`ads` entries carry `position`, `title` and `link`. Three ads came back for `咖啡` and none for `python web scraping tutorial`.

```json
{
  "position": 1,
  "title": "咖啡品牌大全-点击查看",
  "link": "https://redirect.simba.taobao.com/rd?c=un&w=unionsem&…"
}
```

`aiOverview` appears when Baidu puts its AI answer on the page. It holds `textBlocks`, a sequence of typed blocks. A `paragraph` and a `heading` carry a `snippet`, a `list` carries an array of items with a `snippet` and usually a `title`, and a `table` carries `rows`. Some answers also come with `references`, each with an `index`, a `title` and usually a `link` and a `source`, and paragraphs and list items point at them through `referenceIndexes`. The sample is trimmed to three of the seven blocks and one of the three list items.

```json
{
  "textBlocks": [
    {
      "type": "paragraph",
      "snippet": "咖啡是以咖啡属植物成熟种子（咖啡豆）为原料，经烘焙、研磨、萃取等工艺制成的饮品，为全球三大饮品之一。原产非洲埃塞俄比亚一带，巴西、越南、哥伦比亚等为主要生产国。",
      "snippetHighlightedWords": ["以咖啡属植物成熟种子（咖啡豆）为原料"]
    },
    { "type": "heading", "snippet": "☕ 常见品种与饮品" },
    {
      "type": "list",
      "list": [
        { "title": "常见饮品", "snippet": "分为黑咖啡（如美式、浓缩）和加奶咖啡（如拿铁、卡布奇诺、摩卡），风味差异大。" }
      ]
    }
  ]
}
```

`answerBox` is Baidu's direct answer, and its `type` tells you which fields follow. We saw four types. `weather` came back for `北京天气`, `calculator` for `123*456`, `currencyConverter` for `100美元等于多少人民币` and `dictionary` for `serendipity 是什么意思`. The converter looks like this:

```json
{
  "type": "currencyConverter",
  "from": { "currency": "USD", "name": "美元", "amount": 100 },
  "to": { "currency": "CNY", "name": "人民币", "amount": 666.51 },
  "rate": 6.6651,
  "inverseRate": 0.150036,
  "updated": "2026-12-07 20:29"
}
```

`relatedSearches` and `peopleAlsoSearchFor` are lists of `query` and `link`. `topSearches` is Baidu's hot-search list, about 30 entries with `position`, `query` and `link`. `pagination` carries `currentPage`, `nextPage` and `hasdataLink`, the REST URL of the next page.

### Operators and filters

`site`, `fileType` and `searchIn` become operators Baidu already understands, written into the query for you. `language`, `timePeriod` and the dates travel as Baidu URL parameters and leave the query as you typed it. `searchInformation.queryDisplayed` shows the query as Baidu received it, and `requestMetadata.url` shows the full Baidu address.

| You send | Baidu receives |
| :--- | :--- |
| `q: "咖啡"`, `site: "zhihu.com"` | `咖啡 site:zhihu.com` |
| `q: "咖啡"`, `fileType: "pdf"` | `咖啡 filetype:pdf` |
| `q: "咖啡豆"`, `searchIn: "title"` | `intitle:咖啡豆` |
| `q: "coffee"`, `searchIn: "url"` | `inurl:coffee` |

The same four operators work typed into `q`. Two habits from other engines do not carry over. Baidu ignores word exclusion with `-`, and `咖啡 -星巴克` came back with 星巴克 in every title on the page. A quoted phrase is matched loosely. A quoted twelve-character phrase came back with nine near matches and no third-party title or snippet that contained it, so treat quotes as a hint.

`dateFrom` and `dateTo` are whole days in Beijing time. `2026-01-01` to `2026-01-31` ran from 00:00:00 on the first to 23:59:59 on the last at UTC+8, and every dated result on the page fell inside January 2026. When both a date range and `timePeriod` are sent, the range wins.

## Resources

The server exposes 4 resources, one per parameter whose accepted values are a fixed list. Reading one is cheaper than learning the vocabulary from a rejected call, and it costs no credits. Each URI is `hasdata://baidu/<parameter>`.

| Parameter | Values | What it selects |
| --- | ---: | --- |
| `language` | 3 | Limits results to pages in simplified or traditional Chinese. |
| `timePeriod` | 4 | Limits results to pages published within the last day, week, month or year. |
| `fileType` | 5 | Limits results to documents of the given file type. |
| `searchIn` | 2 | Matches the query only in page titles or only in URLs. |

The list is served without an API key, so a client can read it before a user has signed up. This server has no prompts.

## Errors and failure paths

A tool call that fails on a wrong key, a bad argument or an out-of-range value answers HTTP 200. The MCP layer puts the failure inside the result, with `isError` set to `true` and the reason as text. The agent reads a message where you might expect a status line. A call with no credential is the one case below that answers with an HTTP error.

**A wrong key surfaces in the first tool result.** `tools/list` answers whatever key you send, so the client completes its handshake and shows green. The first tool call then comes back with `isError: true` and the text `HasData API error: 401 Unauthorized`. Watch for that string, because nothing earlier in the flow reports the problem.

**A missing key fails at the first tool call on the URL route and at startup on the launcher route.** `initialize` and the three listings answer without credentials. A tool call with no key and no OAuth session gets HTTP 401 and a `WWW-Authenticate` header that tells the client to connect with OAuth or send `x-api-key`. CORS headers are present, so a browser client can read the 401. The npm and PyPI launchers check `HASDATA_API_KEY` before they connect. Without it they print `HASDATA_API_KEY is not set` to stderr and exit with code 1, so the client reports a server that did not start.

**An argument that breaks the schema is rejected by name.** A value outside an enum such as `language: "english"`, a parameter the tool does not have, or a missing `q` comes back with `isError: true` and the text `MCP error -32602: Input validation error`, naming the offending field.

**`page`, `num` and the dates have limits the schema does not show.** `page` runs from 1 to 76 and `num` from 1 to 20, and the dates must be `yyyy-MM-dd`. Anything else comes back with `isError: true` and the text `HasData API error: 422 Unprocessable Entity`, and the body names the field and the rule it broke. A `page` of 77 came back with `{"errors":[{"rule":"range","field":"page","message":"range validation failed","args":{"start":1,"stop":76}}]}`.

**The result count is not ten.** Default pages came back with 8, 9 or 10 organic results depending on the query, and `num: 20` came back with 18. Read the array length and do not compute a rank by multiplying the page number by ten.

**`position` restarts at 1 on every page, and pages can overlap.** Page 2 of `咖啡` repeated one result from page 1 in one run and none in a repeat run a day later. Deduplicate by `link` when you merge pages and keep your own running count for an absolute rank.

**Baidu's own cards are organic results.** Baike, Tieba, Wenku, the image and map cards and a notes card sit in `organicResults` next to third-party sites. Filter by domain when the question is which sites rank.

**Not every `link` is the destination URL.** Ordinary results carry the real page address. Some Baidu cards, the notes card and the translation card among them, carry a `baidu.com/link?url=` redirect. A few Baidu links are percent-encoded in GBK. `decodeURIComponent` expects UTF-8 and throws on those, so wrap the decode.

**An ad `link` is the advertiser's click URL.** It was a marketplace tracking redirect on 28 of the 32 ads we collected and a landing page with campaign parameters on the other 4. There is no display-domain field, so the host of the link is the only handle on who is advertising.

**`date` is the text Baidu shows.** It reads `2024年1月29日` on older pages and `3小时前` or `5天前` on fresh ones, and many results have none. Parse both shapes before you sort by it.

**Optional blocks are left out when Baidu shows none.** Test for `ads`, `aiOverview` and `answerBox` before you read them. A date-filtered page came back without `relatedSearches`, `peopleAlsoSearchFor` and `topSearches` as well.

**`topSearches` has nothing to do with your query.** It is Baidu's hot-search list, and it was the same list across unrelated queries run minutes apart. Do not read it as related topics.

**`language` and `searchIn: "url"` narrow less than their names suggest.** `language: "traditional"` changed the page for `咖啡` and brought in one site written in traditional characters, with the rest still simplified. `searchIn: "url"` for `coffee` returned pages whose address does not contain the word.

**A query with no real match still fills a page.** A string of random letters came back with ten loosely related results. Baidu does not return an empty page for a miss, so check the titles against the query when relevance matters.

`requestMetadata` carries the request `id` to quote in support, the Baidu `url` that was fetched, and `html` and `json` links to stored copies of the page that open with your `x-api-key` header.

## Pricing, free tier and limits

The Baidu tool costs **10 credits per call**, and credits are deducted only for successful requests.

The free tier is **1,000 credits every month with no card**, which is 100 Baidu calls. It renews every month, so a low-volume agent runs on the free tier indefinitely.

Paid plans start at **$49 a month billed annually** for 200,000 credits, which is 20,000 calls. Billed annually, the unit price falls from **$2.46 per 1,000 calls** on Startup to **$0.99** on Basic and **$0.69** on every Growth tier. Monthly billing costs more. Current figures live on the [pricing page](https://hasdata.com/prices?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp).

Your plan also sets how many requests run at once, 5 on Free and Startup, 15 on Basic and 50 to 500 on Growth. A call over the limit is refused with `429 Too Many Requests`, so cap parallel calls at your plan's limit in anything unattended.

When the month's credits run out, calls stop until the cycle renews. There is no overage charge.

A page of loose matches is still a successful call and costs the same.

## Tool selection

The `apis` query parameter decides which tools your agent sees. Fewer tools means less context spent on tool definitions, and fewer chances for the model to reach for the wrong one.

```
?apis=baidu                      the one tool in this repo
?apis=baidu,google_serp          add the Google search tools
?apis=baidu,bing,duckduckgo      three search engines, one tool each
```

The parameter takes provider names like `baidu` and individual API names like `baidu_serp`. Misspelled names are ignored. If every name is wrong the request fails with 400, and the body lists the names it did not recognise and the valid provider names. Drop the parameter and the same endpoint exposes every HasData tool.

## How it compares

Baidu has its own search API for developers. [Baidu Search](https://cloud.baidu.com/doc/qianfan-api/s/Wmbq4z7e5) on the Qianfan platform of Baidu AI Cloud takes a query and returns a list of web references with summaries and URLs, and its reference lists MCP among the ways to call it. Baidu also publishes an [AI Search MCP server](https://github.com/baidubce/app-builder/tree/master/python/mcp_server/ai_search) that answers with model-written text and the references behind it. The table reads Baidu's side from those two pages as they stood on 8 December 2026.

| | Baidu Search on Qianfan | This server |
| :--- | :--- | :--- |
| What comes back | A `references` list with title, URL, snippet, date and relevance and authority scores | The results page as Baidu renders it, parsed |
| Ads | Not in the documented response | Returned when the page carries them |
| Answer cards | Aladdin cards as an opt-in resource type, marked beta | `answerBox` with a `type` field |
| Order | A reference `id` | `position` in page order |
| Filters | Up to 100 sites, blocked sites, a publication date range | One site, file type, title or URL match, date range, Chinese script |
| Credential | An API key from Baidu AI Cloud | A HasData API key |
| Billing | 1,500 free calls a month, then pay as you go through Baidu AI Cloud | Credits, with 1,000 free every month, which is 100 calls |

The row that decides it is what you are asking for. Baidu's API returns a scored list of sources. Rank tracking, ad monitoring and checking what a Baidu user sees for a query need the page itself, with its positions, its ads and its answer blocks, and that is what this server returns.

This server does not sign in or act as a Baidu account.

## FAQ

### Is there an official Baidu MCP server?

Baidu publishes two, and neither returns the results page. [Baidu Search](https://cloud.baidu.com/doc/qianfan-api/s/Wmbq4z7e5) on Qianfan lists MCP among the ways to call it, takes a Baidu AI Cloud API key and returns a scored list of references. Its [AI Search MCP server](https://github.com/baidubce/app-builder/tree/master/python/mcp_server/ai_search) returns a model-written answer with references and takes an AppBuilder API key. This server is maintained by HasData and returns the parsed results page, with positions, ads, the AI answer and answer boxes.

### What is a Baidu MCP server?

An MCP server gives an AI client tools it can call. This one turns a Baidu results page into JSON an agent can reason over, without a browser or a scraping library in your stack.

### Do I need a Baidu account or a Baidu API key?

No. The only credential is your HasData key.

### Do I need to host or run anything?

No. This is a remote MCP server on streamable HTTP. The launcher packages exist only for clients that speak stdio, and they proxy to the same URL.

### Do queries have to be in Chinese?

No. `python web scraping tutorial` came back with eight results, seven of them English-language pages, and an AI answer written in Chinese. The tool's own description says Chinese-language queries return the fullest results and answer boxes.

### Why do I get fewer than ten results?

Because the count is whatever Baidu rendered. Default pages came back with 8 to 10 organic results across our calls, and `num` is a ceiling.

### Does it return Baidu's AI answer?

When Baidu shows one, yes, as `aiOverview` with its typed text blocks. It was on the page in 12 of the 24 calls we made on 7 December 2026.

### Which search operators work?

`site:`, `filetype:`, `intitle:` and `inurl:` work inside `q`, and each has a parameter that adds it for you. Baidu ignores `-` exclusion and treats quoted phrases loosely.

### Which time zone do the date filters use?

Beijing time, UTC+8. `dateFrom` starts at 00:00:00 of that day and `dateTo` ends at 23:59:59.

### Can I use this together with other HasData APIs?

Yes. One key covers everything, and one endpoint serves them all through the `apis` parameter. Point a client at `?apis=baidu,google_serp` to get both tool sets in one connection, or [drop the parameter](#tool-selection) for the full catalogue.

### Is HasData affiliated with Baidu?

No. HasData is an independent service and is not affiliated with, endorsed by, or sponsored by Baidu. Baidu is a trademark of its respective owner. The tool works with publicly available data only, and you are responsible for using the results in line with Baidu's terms and the law that applies to you.

### Compliance and personal data

A results page returns titles, links and snippets from third-party sites, so what comes back depends on what you searched for. A query naming a person returns pages about that person, which makes the response personal data even though the tool has no concept of one. Keep that in mind before you store result sets from name queries, and check your own obligations.

## HasData links

| | |
| :--- | :--- |
| API reference | [Baidu SERP API](https://docs.hasdata.com/apis/baidu/serp?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp) |
| Server documentation | [MCP server docs](https://docs.hasdata.com/mcp-server?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp) |
| Every HasData tool in one server | [HasData/hasdata-mcp](https://github.com/HasData/hasdata-mcp) |
| Other search engines | [Google Search](https://github.com/HasData/google-search-mcp), [Bing](https://github.com/HasData/bing-mcp), [DuckDuckGo](https://github.com/HasData/duckduckgo-mcp) |
| Client walkthroughs | [MCP clients and integrations](https://hasdata.com/integrations/mcp?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp) |
| Everything else we scrape | [All HasData scraping APIs](https://hasdata.com/apis/?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp) |
| Plans and credit costs | [Plans and credit costs](https://hasdata.com/prices?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp) |
| Keys and usage | [HasData dashboard](https://app.hasdata.com?utm_source=github&utm_medium=syndication&utm_campaign=baidu-mcp) |
| Node launcher on npm | [@hasdata/baidu-mcp](https://www.npmjs.com/package/@hasdata/baidu-mcp) |
| Python launcher on PyPI | [hasdata-baidu-mcp](https://pypi.org/project/hasdata-baidu-mcp/) |

## Development

The launcher is a thin stdio bridge to the remote server, so there is nothing to build.

The tests in `test/` assert the tool contract, the part defined on the server that can change without a commit here. They check that `?apis=baidu` returns the one expected tool, that its name has not changed, that it still requires `q` and carries a description, that the parameters and fixed values this README lists are still offered, and that the key in use is accepted. That last check calls the tool for real and costs 10 credits.

```bash
# macOS and Linux
HASDATA_API_KEY=YOUR_HASDATA_API_KEY npm test

# Windows PowerShell
$env:HASDATA_API_KEY="YOUR_HASDATA_API_KEY"; npm test
```

One test asserts that a live search for `咖啡` still returns organic results carrying `position`, `title` and `link`. This README documents the result count as variable, so the test pins the shape of a result and leaves the count alone.

The same suite runs in CI on every push to `main`, on every pull request and once a week on a schedule, because the upstream tool list can change without anyone touching this repository. A failure means the tool list moved or the key stopped working, and the assertion message says which.

## Contributing

A parameter table, a response sample or a documented behaviour that does not match reality is worth an issue. There is an issue template for it. Include the call you made and the response you got. Pull requests from forks run the suite without a key, and the live checks skip instead of going red.

## License

MIT, see [LICENSE](LICENSE).
