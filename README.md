# Study Map · Bangladesh

[Open the editor](https://farhaz-sakib.github.io/study-map/)

Linked zoom is the default. The opening example shows Doail and Sarishabari Paurashava in Jamalpur. Choose a place to preview three linked panels or add multiple selections to combine them. Enable Zoom lines to connect the country overview, intermediate context and detailed map. GPS sites are numbered in input order. The opening example has no field measurements.

Single map is also available. Select polygons, index entries or dropdowns to navigate divisions, districts, upazilas or thanas, unions or wards and populated places. Use the trail above the map to go back. The visible map can be exported immediately. Add this area saves the administrative selection for combined maps and the other layouts. Select All added areas to return to the combined view. Toggle Show finer boundaries to reduce detail. Use a current desktop browser. You can also serve this directory with a static HTTP server.

## Inputs

- CSV columns in order: latitude, longitude, optional name, optional group. Use decimal degrees or DMS with comma or tab separators. Avoid commas inside names. Example coordinates are illustrative.
- Polygon and point GeoJSON, KML or zipped shapefile. Include the projection file for projected coordinates. Import a local thematic file with a name or class attribute and cite its source. [BARC downloads](https://apps.barc.gov.bd/maps/) may require an account. No BARC data is bundled.
- Files are processed in memory. Reloading clears the editor. Exports and copied captions can contain sensitive coordinates or site names.

## Sources and limitations

[geoBoundaries gbOpen Bangladesh](https://www.geoboundaries.org/) 2020 ADM2–4, [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). [Snapshot](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/BGD/ADM2/geoBoundaries-BGD-ADM2_simplified.geojson). Files 2.gz through 4.gz contain simplified geometry rounded to five decimals. Several district spellings are modernized. Parent areas were estimated by sampled boundary vertices. Division selection groups districts. Local units include urban wards and municipalities. Check matches, spellings, boundary dates and coordinates against authoritative data before publishing. Small islands and boundary sites can be misclassified. Scale bars use a spherical approximation at panel centre. Geographic inputs use WGS 84.

Use SVG for editing labels or crowded layouts. Palettes repeat for large category counts. Exports use panel-specific equirectangular projections and are not georeferenced GIS files.

Shapefile reader: [shpjs 6.2.0](https://github.com/calvinmetcalf/shapefile-js), MIT (LICENSE-shp.txt).


## Settlement layer

[GeoNames Bangladesh extract](https://download.geonames.org/export/dump/BD.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The places.gz file contains 48,840 populated places from feature codes PPL, PPLA, PPLA2, PPLA3, PPLA4, PPLC and PPLX matched by point-in-polygon to 4,694 local units. We retained ASCII names, longitude and latitude and grouped them by the simplified local boundaries. Coverage is incomplete and coordinates can be approximate. These are settlement points, not village polygons. Wards occur alongside unions in this dataset. Selection of a settlement highlights it in the single map. Adding an area stores its administrative polygon.


## Linked figure basemap

The water.gz file contains cropped [Natural Earth](https://www.naturalearthdata.com/) 1:10m land and river centreline data (public domain). Major rivers are generalized and do not indicate surveyed banks or local drainage. Detailed outlines use the simplified administrative data described above.
