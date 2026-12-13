# Limitations
- Visual similarity is a signal, not proof of a recalled batch or model. Holds need human review.
- No match does not mean safe.
- The photo index covers US CPSC recalls that include photos. Indian notices (BIS, CCPA) are mostly text and are not in the photo index.
- Test sets are small and come from the same source as the index; see eval/results.txt (including misses).
- The held-out negatives are recalled products not in the index, not a sample of ordinary resale photos.
- The API demo runs on a laptop behind a temporary tunnel and may be offline; the on-device mode works without it.
- India layer: 22 BIS entries (non-food, hand-picked from the BIS public-alert page, which also lists many food and water recalls) and 4 CCPA items (press releases on pressure-cooker notices and orders). It is a sample, not a complete database. The Delhi High Court put the CCPA orders against Amazon and Flipkart in abeyance in September 2022. These notices are text and are not photo-matched.
- Index coverage: a subset of US CPSC recalls since 2018 that have photos and match children/furniture/heater/charger/battery/scooter/kitchen-appliance keywords (1,036 recalls, 1,918 photos). Many real recalls are not in it.
