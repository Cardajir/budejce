# České Budějovice ve 3D

Model města v prohlížeči (three.js): letecký snímek na skutečném terénu, budovy a stromy se změřenými výškami, slunce, měsíc, počasí a všechny linky MHD podle oficiálního jízdního řádu.

## Spuštění

    python3 -m http.server 8000

a otevřít http://localhost:8000. Hotová data jsou ve `web/data` a `web/orto`.

## Přegenerování dat

    pip install pyarrow shapely numpy scipy mapbox_earcut pillow lerc
    mkdir -p /tmp/ov /tmp/cuzk
    python tools/fetch_overture.py base/water base/land_use base/land base/infrastructure transportation/segment buildings/building_part buildings/building
    python tools/fetch_cuzk.py h     # výšky povrchu a terénu
    python tools/fetch_cuzk.py o     # letecký snímek do web/orto
    python tools/fetch_jdf.py        # jízdní řády do tools/mhd.json
    python tools/build_data.py

Řády v modelu platí do 31. 12. 2027, výluky se mění častěji. Aktualizují se posledními dvěma příkazy.

## Co je skutečné

- Slunce, měsíc, čas a počasí (Open-Meteo) odpovídají skutečnosti.
- Vozidla MHD jedou podle jízdního řádu, ne podle GPS. Zpoždění model nezná.
- Auta na ulicích, fasády a okna jsou generované.

## Zdroje a licence

- Letecký snímek, výškové modely DMR 5G a DMP: © ČÚZK (CC BY 4.0), upraveno.
- Mapová data: © přispěvatelé OpenStreetMap (ODbL), Overture Maps, Microsoft ML Buildings (ODbL). Odvozená data ve `web/data` jsou také pod ODbL.
- Jízdní řády: CIS JŘ. Textury: Poly Haven (CC0). Počasí: Open-Meteo (CC BY 4.0).
