# RecallGate

A server-side check a marketplace calls before a listing goes live. It matches listing photos against official recall photos and returns **allow**, **hold** or **block**, with the official notice attached. Built solo for Blind Spot 2026.

- Live demo: <https://recallgate.pages.dev> (runs on-device in the browser; nothing is uploaded to external servers)
- Demo video: <YOUR YOUTUBE LINK>

## Problem and point of view

### After the headlines, the product is still there.

Product recalls make the news, but the products do not necessarily disappear. They remain in people's homes, get passed between owners, and can reappear on second-hand marketplaces long after public attention has moved on. A recall announcement may reach consumers, but it does not guarantee that every affected product is identified or removed from circulation.

This is not just a hypothetical problem. In a September 2026 evaluation, Consumer Reports found banned or recalled children's products listed on all four second-hand marketplaces it examined: eBay, Facebook Marketplace, Mercari and Craigslist. The investigation highlighted weaknesses in how marketplaces identify prohibited products, screen listings and respond to reports. It demonstrates that even when safety restrictions and recall information exist, unsafe products can continue circulating through resale platforms.

**The problem is not simply getting recall information published. It is making that information useful long after the announcement, when the affected product appears somewhere else.**

### Why India?

Our research points to a similar infrastructure gap in India. We did not identify a single national, cross-sector recall database for general consumer goods that provides a common, readily integrable source for marketplaces. Existing recall and product-safety information is distributed across different authorities and sector-specific systems.

- **Bureau of Indian Standards (BIS):** BIS publishes public product-recall alerts containing information such as manufacturer, product, certification licence, Indian Standard, brand, batch or lot number, and manufacturing date. However, its public-alert index is primarily a text/table-based notice system, rather than an image-based product identification interface that marketplaces can directly use to compare listing photographs.

- **Food Safety and Standards Authority of India (FSSAI):** Food recalls have a dedicated regulatory framework. In March 2026, FSSAI implemented Food Recall functionality within FoSCoS, making recall information accessible to stakeholders and consumers. This is an example of sector-specific recall infrastructure, rather than a unified system for general consumer goods.

- **Central Drugs Standard Control Organisation (CDSCO):** CDSCO publishes dedicated recall and rapid-alert guidelines for drugs, including biologicals and vaccines. These establish another sector-specific recall process.

- **Central Consumer Protection Authority (CCPA):** India has also seen direct enforcement involving products sold through e-commerce. In one case, the CCPA directed Cloudtail India to recall 1,033 domestic pressure cookers that violated mandatory BIS standards and reimburse affected consumers. The NCDRC dismissed Cloudtail's appeal in August 2023.

These systems demonstrate that India has existing product-safety and recall mechanisms. The gap we identify is the absence, in our research, of a common, marketplace-ready layer connecting recall information across these different sources to actual product listings.

Our findings and competitor research are documented in `docs/competitors.md`. This is a result of our desk research, not proof that no other relevant databases, initiatives or integrations exist.

### Why is this neglected?

Most recall infrastructure is concerned with issuing notices, communicating risks and coordinating the recall of affected products. But a different challenge emerges after those notices are published: products can remain outside the original distribution process and enter second-hand circulation.

This creates several problems:

1. **Recall information is fragmented.** Marketplaces may need to consult different authorities, formats and product identifiers to establish whether a listing corresponds to a recalled product.

2. **Notices are not listing-ready.** An official notice might identify a manufacturer, model, brand, batch or manufacturing date, while a second-hand listing may contain only a few photographs and a short description. Connecting the two requires additional identification work.

3. **Products can outlive public awareness.** A seller may acquire an affected product without knowing its history. A future buyer may have even less information. The original recall announcement may no longer be visible when the product is listed again.

4. **Smaller marketplaces face an integration barrier.** Large platforms can invest in dedicated trust-and-safety teams and internal screening systems. Smaller marketplaces may not have the resources to independently collect official notices, maintain product-reference databases and develop recall-matching infrastructure.

The neglected part is therefore not recall announcements themselves. It is the last-mile connection between those announcements and products appearing in new listings, particularly when the original recall is no longer receiving public attention.

### Why is this important?

A recall is intended to reduce exposure to products identified as unsafe or non-compliant. That objective can be undermined when affected products continue circulating without buyers or sellers recognising them.

Second-hand commerce makes this particularly difficult because product ownership and information become separated. A product can change hands several times, lose its original documentation and be listed by someone who has no knowledge of its recall history.

A marketplace screening mechanism cannot guarantee that every affected product will be found, but it can create another opportunity to identify potentially recalled items before they reach another buyer.

The importance is not limited to large marketplaces. Smaller resale platforms, community marketplaces and other services that accept user-uploaded product listings could benefit from shared recall-screening infrastructure rather than having to build their own systems independently.

### Our point of view: RecallGate

We believe recall information should not stop at publication. It should also be usable by the systems through which products are bought and sold.

RecallGate is our approach to this gap: a free, open-source recall-screening layer designed to be integrated into marketplace listing workflows with minimal code.

It has two central components:

**1. An Indian notices layer**

We reuse publicly available information from official authorities, starting with relevant BIS product-recall notices and expanding to other suitable official sources.

We structure these notices into consistent product records, preserving the original source, issuing authority, manufacturer, brand, product identifiers, affected batches or manufacturing dates where available, and recall details.

The goal is to make existing official information easier for software to consume, rather than creating another unofficial recall authority.

**2. Visual product matching**

Marketplace listings frequently contain photographs without complete product identifiers. RecallGate uses image embeddings and reference-image matching to identify potentially relevant recalled products from uploaded photographs.

Visual similarity can help connect an ordinary listing photograph to a structured recall record, while available product metadata provides additional context.

A potential match is a screening result, not proof that an individual item is recalled. Uncertain matches should be sent for human verification, with the relevant official notice available as supporting evidence.

**3. A lightweight screening gate**

Marketplaces should not need to build an entire recall database or computer-vision system independently.

RecallGate is designed to provide a reusable integration that can check products when they are listed or relisted, return potentially relevant recall matches and provide evidence for marketplace review. The same approach could support periodic checks of existing listings, including products uploaded before a recall was announced.

### What we are and are not claiming

We are not claiming that India has no recall systems, that every recalled product is being resold, or that our current matching model can identify every affected item.

We are not replacing BIS, FSSAI, CDSCO, the CCPA or marketplace moderation teams. We are also not claiming to have developed a better image-recognition model.

Our contribution is connecting existing official recall information to a practical, reusable marketplace screening workflow, with an initial focus on Indian product-safety notices.

The scale of recalled-product relisting in Indian marketplaces still requires dedicated local evidence and independent evaluation.

**The headlines move on. The products do not necessarily disappear. RecallGate focuses on the neglected stage that comes afterward: identifying potentially recalled products when they enter circulation again.**

## How it works
```
seller uploads photos -> marketplace backend -> RecallGate API (embed + search) -> allow / hold / block
                                                       ^
              official recall photos (US CPSC) + Indian BIS/CCPA notices (text)
```
- Model: Xenova/clip-vit-base-patch32 via Transformers.js 2.17.2 (quantized), pretrained, no training. Same model on the server and in the browser.
- Search: brute-force dot product over L2-normalised vectors. Index: 1,036 US CPSC recalls, 1,918 photos.
- Output: `allow` / `hold` / `block`. Thresholds: HOLD = <HOLD>, BLOCK = <BLOCK>, chosen from the evaluation below. Visual similarity is a signal, never proof of a recalled batch.
- India layer: 26 curated notices (22 BIS public alerts, 4 CCPA items) in `data/india_notices.json`, searchable on the site. They have no photos, so they are text records and not photo-matched. It is a small hand-picked sample of non-food entries, not a complete database.

## 3-line integration
```js
const guard = recallGate({ url: process.env.RG_URL, apiKey: process.env.RG_KEY });
const v = await guard.check(req.files.map(f => f.buffer));
if (v.action !== 'allow') return res.status(202).json({ status: 'held', matches: v.matches });
```
API: `POST /v1/check`, multipart field `images` (1-5 files), optional `x-api-key` header.
```json
{ "action": "hold", "matches": [{ "recall_id": "CPSC-xxxxx", "authority": "CPSC", "score": 0.87, "title": "...", "notice_url": "https://..." }],
  "thresholds": { "HOLD": 0.8, "BLOCK": 0.92 }, "note": "Visual similarity is a signal, not proof of a recalled batch." }
```
The marketplace keeps its key on its own server. Python: `requests.post(url + '/v1/check', files=[('images', open(p, 'rb'))], headers={'x-api-key': key})`.

## Results
Generated by `node eval/run.mjs` (see `eval/results.txt`). The held-out photo of each recall is excluded from the search; that recall's other photos stay in the index.

| Test | n | Result |
|---|---:|---:|
| recall@1 / recall@5, clean | 150 | 0.260 / 0.387 |
| recall@5, crop | 150 | 0.313 |
| recall@5, blur + heavy JPEG | 150 | 0.313 |
| recall@5, darker + rotated | 150 | 0.300 |
| recall@5, grayscale + small | 150 | 0.213 |
| False-positive rate at HOLD 0.80 (held-out recalled products, never indexed) | 116 | 68.1% (79/116) |

Misses and false positives are in `eval/results.txt`; we did not hide them.
Not run: the wild resale-photo benchmark, the hard-negative lookalike set, and the Indian-marketplace evidence run (time limit). The negatives are recalled products left out of the index, not ordinary resale photos, so real-world false-positive rates may differ. Latency was not measured.

## Who else
Details, sources and the searches we ran are in `docs/competitors.md`. In short: recall aggregators and alert feeds (ProductGuru, RecallStream), paid image and UPC search (Recall Kitchen), a Shopify catalogue monitor (RecallDocket), a commercial pre-publication checker (DeepRecall) and general marketplace-risk AI (SafetyKit). Their pages show mostly US/EU/UK-style data, paid tiers or closed systems; we did not test any of them. We did not find a free, open pre-listing photo gate with an Indian notices layer. That is a search result, not proof.

## Roadmap (not built)
Support more countries by adding more official feeds in the same record format, starting with EU Safety Gate, UK OPSS, Health Canada and Australia's ACCC, plus more Indian notices. Photo matching in a country depends on its regulator publishing photos. A pilot with a small marketplace is the next step.

## Limitations
- A photo cannot show batch or model scope; every hold needs human review.
- No match does not mean safe.
- Photo matching uses US CPSC recalls only. Indian notices are text records without photos.
- Test sets are small and come from the same source as the index.
- The hosted site downloads the model from the Hugging Face Hub on first use (about 89 MB). API mode is shown in the demo video; the hosted site runs on-device.
- More in `docs/limitations.md`.



## Data, tools and AI use
- Data: US CPSC Recalls API (public); BIS public alerts for product recall; CCPA/PIB press releases.
- Model: Xenova/clip-vit-base-patch32 from the Hugging Face Hub.
- AI tools: built with Claude (Anthropic) for planning and code. No pre-existing code.
- Licence: MIT.
- Research: ChatGPT and Claude

## Sources
- CPSC Recalls API: https://www.cpsc.gov/Recalls/CPSC-Recalls-Application-Program-Interface-API-Information
- Consumer Reports, used baby gear: https://www.consumerreports.org/babies-kids/how-to-avoid-unsafe-used-baby-gear-when-shopping-online-a7805010094/
- BIS public alerts for product recall: https://www.bis.gov.in/public-alert-for-product-recall-on-account-of-non-conformity-of-product/
- PIB, CCPA order on Flipkart pressure cookers: https://pib.gov.in/PressReleasePage.aspx?PRID=1852508
- Outlook Business, FSSAI digital recall portal: https://www.outlookbusiness.com/amp/story/news/paper-to-portal-indias-food-recall-system-gets-a-digital-fix
- Competitor sources: see docs/competitors.md
