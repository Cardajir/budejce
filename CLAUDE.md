# České Budějovice ve 3D

## Hotová věc
Realistický model Českých Budějovic, který působí „jako teď a tady“: skutečný čas, světlo, počasí a co nejvíc živých dat (hlavně MHD). Musí běžet i na telefonu.

## Pravidla
- Nikdy nevydávat odhad nebo simulaci za živá data. V rozhraní je vždy napsáno, co je skutečné.
- Web je bez buildu: `web/index.html`, `web/main.js`, `web/trees.js`. Data ve `web/data` generuje `tools/build_data.py`, dlaždice snímku ve `web/orto` stahuje `tools/fetch_cuzk.py`. Kořenový `index.html` jen přesměruje do `web/`.
- Souřadnice: metry od náměstí Přemysla Otakara II. (14.4741, 48.97475), v three.js je sever -z.
- Vlastní úpravy barev patří v shaderu až za `color_fragment`, jinak je přenásobí barva vrcholu.

## Co víme
- Výšky budov, stromů a terénu jsou z ČÚZK (DMP a DMR 5G). ArcGIS export roztáhne výřez, když poměr stran obrázku neodpovídá výřezu; snímek pak nesedí s domy.
- Jízdní řády jsou z CIS JŘ (JDF). Pro každý den platí verze s nejnovější platností, při shodě výluková.
- Živé polohy MHD: mpvnet.cz/jikord nemá veřejné API ani licenci k dalšímu použití. Neobcházet, je potřeba svolení provozovatele.
- Google data o provozu se podle podmínek nesmějí zobrazit na jiné než Google mapě. Možná náhrada je TomTom s vlastním klíčem.
- `web/index.html?test` zpřístupní `window.city.shot(čas, místo, počasí)` pro snímky.
