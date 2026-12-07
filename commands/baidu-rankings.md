---
description: Who ranks on Baidu for a query, who advertises on it, and what Baidu answers itself
---

Show me what Baidu returns for a query.

Ask me for the query if I have not given one. If I gave it in English and want Chinese pages, ask whether to search the Chinese term instead, and do not translate it silently.

Then:

1. Call `hasdata_baidu_serp_getBaiduSearchResults` with `q`. Add `site`, `fileType`, `timePeriod` or `dateFrom` and `dateTo` only if I asked for that filter.
2. List the organic results in order as position, title and domain. Report how many came back instead of assuming ten, because Baidu varies the count.
3. Mark the entries that are Baidu's own pages, such as Baike, Tieba, Wenku, images and maps, and give the count of third-party sites separately.
4. If the payload carries `ads`, list them by position with the host of each `link`. Say there were no ads when the key is missing.
5. If it carries `aiOverview`, summarise the answer from `textBlocks` in the order the blocks come. List `references` when the key is present, and say no references came back when it is not.
6. If it carries `answerBox`, report its `type` and the values it holds.
7. Do not present `topSearches` as related topics. It is Baidu's hot-search list and has nothing to do with the query. Use `relatedSearches` when I ask what else people search.
8. Page only if I ask, with `page: 2` and up. Positions restart at 1 on each page and pages can repeat a result, so merge by `link` and number the merged list yourself.

Keep titles and snippets in the original Chinese and add a short English gloss next to each when I am writing in English.
