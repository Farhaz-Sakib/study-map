# Study Map · Bangladesh

[Open the editor](https://farhaz-sakib.github.io/study-map/)

Choose Panels, Locator or Site index. Choose a division, then optionally a district, upazila or thana, and union or ward. Click Add this area at any level. The first selection replaces the example. Repeat to combine areas. Use a current desktop browser. You can also serve this directory with a static HTTP server.

## Inputs

- CSV columns in order: latitude, longitude, optional name, optional group. Use decimal degrees or DMS with comma or tab separators. Avoid commas inside names. Example coordinates are illustrative.
- Polygon and point GeoJSON, KML or zipped shapefile. Include the projection file for projected coordinates. Import a local thematic file with a name or class attribute and cite its source. [BARC downloads](https://apps.barc.gov.bd/maps/) may require an account. No BARC data is bundled.
- Files are processed in memory. Reloading clears the editor. Exports and copied captions can contain sensitive coordinates or site names.

## Sources and limitations

[geoBoundaries gbOpen Bangladesh](https://www.geoboundaries.org/) 2020 ADM2–4, [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). [Snapshot](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/BGD/ADM2/geoBoundaries-BGD-ADM2_simplified.geojson). Files 2.gz through 4.gz contain simplified geometry rounded to five decimals. Several district spellings are modernized. Parent areas were estimated by sampled boundary vertices. Division selection groups districts. Local units include urban wards and municipalities. Check matches, spellings, boundary dates and coordinates against authoritative data before publishing. Small islands and boundary sites can be misclassified. Scale bars use a spherical approximation at panel centre. Geographic inputs use WGS 84.

Use SVG for editing labels or crowded layouts. Palettes repeat for large category counts. Exports use panel-specific equirectangular projections and are not georeferenced GIS files.

Shapefile reader: [shpjs 6.2.0](https://github.com/calvinmetcalf/shapefile-js), MIT (LICENSE-shp.txt).
