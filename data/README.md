For authoritative data, please visit Google Drive:

* [art - Google Drive](https://drive.google.com/drive/u/3/folders/1yNe4EVWpa5PmAEnzGa-Uxhb6h3PPkbmz)
  * [icons to data | fk-esr-info - Google Sheets](https://docs.google.com/spreadsheets/d/1_o8HOiZ_35uajupEsw6xLSsneTBTeLh0bqvFQvMpBNY/edit#gid=0)
* [fknms_esr_indicator_data - Google Drive](https://drive.google.com/drive/u/3/folders/1woYB-4kux-hYNEU_ai22pNJ_r39A5fAi)
  * e.g. [yellowtail_abundance - Google Sheets](https://docs.google.com/spreadsheets/d/1wqZRMsh3_4YMrUvX646_KQl1fXgv2ZCgF9ePRsi7iHw/edit#gid=1202931827)

The old `data` folder can be found here in the Github versioned repository:

* https://github.com/marinebon/fk-esr-info/tree/66b96831abcd53795d9599ed339fe7778bb6d86d/data

## Local CSV copies used by the site

The HTML pages read these local CSV snapshots instead of the Google Sheets:

* `icons_to_data.csv`: copy of "icons to data | fk-esr-info". Its `data` column holds paths relative to this file (e.g. `sheets/seagrass.csv`); the original Google Sheet link is kept in the added `data_google_sheet` column.
* `sheets/*.csv`: one CSV per indicator data sheet, named after its icon where there is one.

Charts load them with `libs/csv-query.js` (a CSV-reading stand-in for `google.visualization.Query`) and local copies of `libs/GoogleChartsWrapper.js` and `libs/CreateModalContent.js`. To refresh the data, download each sheet again as CSV over the same file.
