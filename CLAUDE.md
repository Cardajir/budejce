# České Budějovice ve 3D

## Hotová věc
Realistický model Českých Budějovic, který působí „jako teď a tady“: skutečný čas, světlo, počasí a co nejvíc živých dat (hlavně MHD). Musí běžet i na telefonu.

## Pravidla
- Nikdy nevydávat odhad nebo simulaci za živá data. V rozhraní je vždy napsáno, co je skutečné.
- Web je bez buildu: `web/index.html`, `web/main.js`, data v `web/data` (generuje `tools/build_data.py`).
- Souřadnice: metry od náměstí Přemysla Otakara II. (14.4741, 48.97475), v three.js je sever -z.
- Vlastní úpravy barev patří v shaderu až za `color_fragment`, jinak je přenásobí barva vrcholu.

## Co víme
- Skoro žádná budova v OSM nemá výšku (0,1 %), patra má 39 %. Zbytek je odhad. Přesnější by byl DMP 1G a ortofoto z ČÚZK.
- Živé polohy MHD: krajská mapa mpvnet.cz/jikord a dopravanajihu.cz. Veřejné zdokumentované API jsme nenašli.
- PDF řádů linek 2 a 7 se strojově přečetla nespolehlivě, proto v modelu nejsou.
- `index.html?test` zpřístupní `window.city.shot(čas, místo, počasí)` pro snímky.
