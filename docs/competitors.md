# Who else is doing this (checked 13 Dec 2026)

Method: web searches only, reading each product's own public pages. We did not sign up for, test or benchmark any of them. Their descriptions may be marketing, may be out of date, and may miss features. This is a search result, not proof that nothing else exists.

## Searches we ran
1. SafetyKit recalled products marketplace listings detection
2. SafetyKit AI product safety recalled listings marketplace compliance
3. "Recall Kitchen" recall image search
4. ProductGuru recall monitoring product safety
5. RecallStream product recall API
6. CCPA orders recall pressure cookers sold online Amazon Flipkart notice
7. India no national product recall database consumer goods recall system gap

## What we found

| Tool | What it does (from its own pages) | Drawback for a small marketplace that wants a pre-listing photo gate | Source |
|---|---|---|---|
| ProductGuru (myproduct.guru) | Free aggregator of recall notices from many countries; barcode lookup | A lookup/aggregator for consumers and data users. We found no pre-publication photo check for marketplaces | https://data.public.lu/en/users/lubomir-petras/ , https://civictech.guide/projects/product-recalls |
| RecallStream | One normalised feed of about 31-32 government recall sources in 20+ countries, with watchlists, alerts and a REST API | Text and metadata feed; no photo matching on its pages. API and webhooks are paid (from $49/mo) | https://peerlist.io/yayarik1337/project/recallstream , https://huntscreens.com/products/recallstream |
| Recall Kitchen | Recall search API/MCP, UPC search and image search | Image search is not free (needs a key or per-call payment); its REST API is described as in development | https://mcpservers.org/servers/recallkitchen-com-docs |
| DeepRecall (listed at F/AI, Station F) | Commercial AI agents that check listings (text, images, metadata) against EU, UK, US and French recall data and can block before publication | Commercial and closed; data sources listed are EU/UK/US/France, no India mentioned | https://f4.fund/startups/deeprecall |
| SafetyKit | General AI risk agents for marketplaces and fintechs (fraud, prohibited items, policy disclosure) | General-purpose commercial platform, not recall-photo specific; OpenAI's case study says it runs on hosted OpenAI models | https://openai.com/index/safetykit/ |
| RecallDocket (Shopify app) | Daily CPSC monitoring with catalogue matching for Shopify merchants | Matches a seller's own catalogue against US recalls; AI matching listed as coming soon; paid tiers | https://apps.shopify.com/recalldocket |
| Marketplace in-house systems (Amazon, eBay, etc.) | Proprietary detection and policies | Not available to small marketplaces; Which? and Consumer Reports still found recalled items listed | https://www.which.co.uk/policy-and-insight/article/online-marketplaces-easily-infiltrated-with-dangerous-and-illegal-products-which-finds-a30x08L6VP1t , https://www.consumerreports.org/babies-kids/how-to-avoid-unsafe-used-baby-gear-when-shopping-online-a7805010094/ |

We did not check EU eSurveillance, PullSignal, Relisted or Vetted, so we do not describe them.

## India (what we found)
- BIS publishes product-recall alerts as a table (manufacturer, brand, standard, manufacture date, PDF link), without photos: https://www.bis.gov.in/public-alert-for-product-recall-on-account-of-non-conformity-of-product/
- CCPA has issued recall directions to online platforms (for example pressure cookers): https://pib.gov.in/PressReleasePage.aspx?PRID=1852508 . The Delhi High Court put the Amazon and Flipkart orders in abeyance in September 2022 (Business Standard).
- Food has its own digital recall portal (FSSAI, launched March 2026, per Outlook Business) and drugs have CDSCO guidelines. We did not find a single national recall database for general consumer goods; commentary describes an integrated product-recall framework as largely absent (https://www.iasparliament.com/current-affairs/product-recall-norms, older and not authoritative).
- We could not tell from ProductGuru's or RecallStream's pages whether either covers India's BIS/CCPA notices.

## What RecallGate adds, and what it does not
Adds: free and open source; a pre-listing photo gate any small marketplace can call in about 3 lines; an on-device mode where photos are never uploaded; an Indian notices layer (text records); published evaluation including misses.
Does not add: a better model (we use a pretrained CLIP model), a larger database (we index 1 US source), exact model/batch confirmation (every hold needs a human), or any claim that other tools are worse overall.

## Plan (not built)
Add more official sources, starting with EU Safety Gate, UK OPSS, Health Canada and Australia's ACCC, plus more Indian notices, using the same record format. Photo matching for any country depends on that regulator publishing photos.
