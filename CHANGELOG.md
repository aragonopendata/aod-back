# Change Log
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/)
and this project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]
## Added
- New `/aod/api/*` reverse-proxy in front of the CKAN API (`server/routes/proxy/ckan-api-proxy.js`).
  - Whitelist + deny-by-default policy (`server/util/ckan-api-whitelist.js`).
  - URL rewriter sanitises responses, replacing `/ckan/api`, `/ckan/dataset/<id>/resource/<id>/download`, `/ckan/dataset/<id>/resource/<id>/view`, `/ckan/dataset/<id>.rdf` and `/ckan/uploads/` with their public-facing equivalents (`server/util/ckan-url-rewriter.js`). `/ckan/webassets/` is preserved intentionally.
  - Configuration via `CKAN_API_PROXY_TARGET`, `CKAN_API_PROXY_TARGET_PATH`, `CKAN_API_PROXY_LOG_LEVEL`, `CKAN_API_PROXY_EXTRA_ALLOWED_ACTIONS` env vars.
- Response sanitiser middleware (`server/middleware/ckan-response-rewriter.js`) mounted on `/aod/services/web` and `/aod/services/admin`. It wraps `res.json` and runs the same URL rewriter over the bodies aod-back returns to its clients (the existing endpoints keep calling CKAN over the internal network; only the client-facing output is sanitised). Covers every endpoint that forwards CKAN data, including `getDatasetRDF` (XML). No-op when the body has no `/ckan` substring.
- Jest test suite (`npm test`) with 42 tests covering the whitelist, the URL rewriter, the response middleware and integration of the proxy against a mock CKAN backend.
- New `GET /aod/services/web/datasets/countVisits` endpoint (ODA-1942) returning visits to active public datasets, read from CKAN's `tracking_summary` table (same figure as `package_show` `tracking_summary.total`).
  - Without parameters returns the global total: `{"success": true, "result": {"count": N}}`. Cached in memory for `DATASETS_VISITS_CACHE_TTL` seconds (default 3600); concurrent requests share a single query and a stale value is served if the database fails.
  - `?dataset=<name or id>` returns the visits of a single dataset: `{"success": true, "result": {"dataset": "<name>", "count": N}}`. 404 if the dataset does not exist or is not public, 400 if the parameter is invalid.
## Updated
- Functionality bugs fixed (admin)
- `POST`/`PUT /aod/services/admin/dataset` adapted to the new CKAN dataset schema (`ckanext-aod-schema`, ODA-1960). `createAndCleanDatasetDict` now forwards the new field `contact_name`, so editing a dataset no longer blanks it. Granularity, data dictionary and data quality stay as extras (`Granularity`, `Data Dictionary`, `Data Dictionary URL0..N`, `Data Quality`, `Data Quality URL0..N`) and go through `extras` as before.
  - **Breaking for clients:** like the rest of the keys of the dictionary, `contact_name` must be present in the request body (empty value allowed: `""`); otherwise the response is `400 Parámetros incorrectos`. The front must send it before this version is deployed.
  - Fixed: an exception while building the dictionary called an undefined `reject`; it is now logged and answered as `Parámetros incorrectos`.
  - Tests: `server/routes/admin/__tests__/datasets-schema.test.js`.

## [1.4.0] - 2018-05-31
- Fixed: Searcher autocomplete modified to write lowercase, hide results optimized.
- Fixed: Update datasets details searching by header menu searcher.
- Upgrade: Angular 4 to Angular 6.
- Fixed: Clean URL home for hash elements.
- Fixed: Display responsive datasets table in organization detail component.
- Fixed: Add filename to file view url.
- Fixed: https protocol in aod-core web service

## [1.3.9] - 2018-05-03
- Fixed: JSON files
- Fixed: GA_OD_Core views
- Fixed: Hide access number column
- Fixed: Detail dataset
- Fixed: SPARQL section content

## [1.3.8] - 2018-04-09
- Fixed: Free search with multiple terms.
- Fixed: Organizations heading title.
- Fixed: Login responsive.

## [1.3.7] - 2018-03-12
## Updated
- Fixed: RDF generator.
- Fixed: Search tags engine.

## [1.3.6] - 2018-03-08
## Updated
- Fixed: White line under footer.
- Fixed: Search datasets by organizations.
- Fixed: Search datasets by tags.
- Fixed: Tags functionality.

## [1.3.5] - 2018-03-06
## Updated
- Fixed: Campus responsive style.
- Fixed: Pagination datacenter.
- Fixed: Dataset responsive style.
- Fixed: Search engine based on title.

## [1.3.4] - 2018-03-01
## Updated
- Fixed: Upload organization image.

## [1.3.3] - 2018-02-27
## Updated
- Fixed: Search data center.
- Fixed: Static content links.
- Fixed: SPARQL queries Aragopedia 1.0
- Fixed: Only global admins can see and enter in Analytics portal admin section.

## [1.3.2] - 2018-02-26
## Updated
- Fixed: Pagenotfount to home
- Fixed: Aragopedia fallen
- Fixed: Old dataset routes added

## [1.3.1] - 2018-02-15
## Updated
- Functionality bugs fixed (web)
- Functionality bugs fixed (admin)
- Styles fixed (headers ad footers)

## [1.3.0] - 2018-02-05
## Updated
- Fix ckan functionality
- Fix styles

## [1.2.3] - 2018-01-15
## Updated
- Fix Kibana features
- Fix AOD-Home features

## [1.2.2] - 2018-01-02
## Updated
- Fix configuration network (Analytics)
- Fix 30 days chart dynamic

## [1.2.1] - 2017-12-21
## Updated
- Fix Analytics templates.
- Fix organizations image path.

## [1.2.0] - 2017-12-21
## Updated
- Fix tags searcher issues.
- The "Edit" button in dataset-detail / dataset-show-admin now goes directly to edit page.
- Fix Analytics functionality.
## Added
- New function to add many tags
- Show a default text in extra dictionary/quality of dataset if exists urls without explain text.
- Add Analytics templates.

## [1.1.5] - 2017-12-18
## Updated
- Modified dataset's extras URL, modified css dataset admin show component
- Fix "Save and continue" option in creation/edition of dataset.

## [1.1.4] - 2017-12-18
## Updated
- Use a calendar element to select extra temporalForm

## [1.1.3] - 2017-12-14
## Updated
- Eurovoc tags added
- RDF download fixed
- Dataset title modification fixed
- Retrieve dataset/organization bug fixed

## [1.1.2] - 2017-12-07
## Updated
- CSS Syles fixed
- Functionality bugs fixed (portal)
## Added
- Terminos page added
- Dataset number in publicadores listview

## [1.1.1] - 2017-12-05
## Updated
- Token Verification CROS fixed
- Edit dataset and organization button working with login status

## [1.1.0] - 2017-12-04
## Updated
- Functionality bugs fixed (portal and admin)
## Added
- Image upload functionality for Organization creation

## [1.0.0] - 2017-11-29
### Added
- New web front pages designed with Angular 4, Bootstrap 4 and FacesNG.
- New admin fron pages to manage the web contents and several page information.


[Unreleased]: https://github.com/aragonopendata/AOD-Home/compare/master...develop
[1.4.0]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.9...v1.4.0
[1.3.9]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.8...v1.3.9
[1.3.8]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.7...v1.3.8
[1.3.7]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.6...v1.3.7
[1.3.6]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.5...v1.3.6
[1.3.5]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.4...v1.3.5
[1.3.4]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.3...v1.3.4
[1.3.3]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/aragonopendata/AOD-Home/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/aragonopendata/AOD-Home/compare/v1.2.3...v1.3.0
[1.2.3]: https://github.com/aragonopendata/AOD-Home/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/aragonopendata/AOD-Home/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/aragonopendata/AOD-Home/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/aragonopendata/AOD-Home/compare/v1.1.5...v1.2.0
[1.1.5]: https://github.com/aragonopendata/AOD-Home/compare/v1.1.4...v1.1.5
[1.1.4]: https://github.com/aragonopendata/AOD-Home/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/aragonopendata/AOD-Home/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/aragonopendata/AOD-Home/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/aragonopendata/AOD-Home/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/aragonopendata/AOD-Home/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/aragonopendata/AOD-Home/releases/tag/v1.0.0
