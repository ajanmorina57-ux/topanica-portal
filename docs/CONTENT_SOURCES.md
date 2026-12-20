# Content sources and verification notes

This file records the provenance and limits of factual content shown by Topanica.net. A citation in application content should be retained when content is edited or translated.

## Population

| Figure | Source attribution in current content | Use and limits |
|---|---|---|
| 1,286 residents (2024) | Kosovo Agency of Statistics (ASK), [2024 census settlement table, Topanicë row](https://askapi.rks-gov.net/Custom/56250807-1e16-4348-a3b7-45256aec667f.pdf#page=23); also the [ASKdata table](https://askdata.rks-gov.net/pxweb/sq/ASKdata/ASKdata__Census%20population__6_Sipas%20vendbanimeve__10%20Popullsia%20e%20komun%C3%ABs%20s%C3%AB%20Kamenic%C3%ABs%20sipas%20vendbanimit/PopSex10.px/) and [ReKos settlement release](https://ask.rks-gov.net/Releases/Details/8471). | Verified in the official PDF table: 1,286 total, with 660 males and 626 females. Census count, not a current estimate. |
| 2,061 residents (2011) | KAS 2011 municipal settlement table available via the [official Kamenicë municipality population page](https://kamenice.rks-gov.net/numri-i-banoreve/) and the [municipal table PDF](https://rahovec.rks-gov.net/wp-content/uploads/2017/10/Popullsia-Sipas-Gjinise-Etnicitetit-Dhe-Vendbanimit.pdf#page=30). | Verified historic census figure (the Topanicë row appears in the Kamenicë section). Do not label it today's population. |

The ASKdata table page confirms the official table title, ASK as source, and that both 2011 and 2024 are selectable. The 2024 number was cross-checked against the exact row in the official KAS PDF. Values are preserved from existing source-attributed records; no new dataset was imported into the application.

The original full wordmark includes the printed year “1434”. It is retained only as part of the historical brand artwork; this repository audit did not establish it as a verified founding date.

## Heritage and oral history

- The Kosovo Cultural Heritage Database's [record for the late-antiquity fortress at Topanicë](https://dtk.rks-gov.net/Objekti?heritageId=3904) calls the location Gradec, identifies it as an archaeological site, gives 480 m elevation, describes the site east of Topanicë at the Domorovc boundary, and reports multiple archaeological periods based on field findings. It shows unique reference number 001197. The path parameter `3904` is the record ID; `001197` is its displayed unique reference. Do not present them as two separate sites.
- The statement that Lisi i Kungullarit is over 100 years old is a community estimate quoted in a 30 May 2025 interview with the Topanica Association (SAM24.info), as recorded in `scripts/seed.ts`. It is oral history, not a scientific tree-age measurement.
- School naming is attributed to the 2025 association interview and a 2014 KQZ archive. The archive uses “Rexhep Malaj”; retain this spelling difference as a source note rather than silently normalizing it.

## Coordinates and map

- The existing seed records the reference coordinate for the settlement center as 42°31′46″N 21°37′35″E and labels it an orientation coordinate. The existing OpenStreetMap link uses the decimal equivalent 42.52944, 21.62639.
- The heritage record gives a description and elevation for Gradec but no geographic coordinates in the published entry. Do not place an archaeological-site marker until coordinates are supplied by a reliable source.
- OSM tile service terms: [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/). The map uses the standard tile endpoint, visible attribution, normal browser requests and caching, and no bulk prefetching. The public OSM tile service is best-effort, not an SLA-backed production map provider.

## Photography

- Public local photographs live under `public/gallery/` and `public/history/`; gallery database records may carry a year and credit. Preserve existing credits and leave unknown dates blank.
- No generated image is presented as Topanicë photography. New public images require permission and accurate captions/credits.
