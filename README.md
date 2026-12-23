# České Budějovice ve 3D

Model města v prohlížeči (three.js): 39 tisíc budov, ulice, řeky, stromy, denní doba podle slunce, počasí a MHD podle jízdního řádu.

## Spuštění

    python3 -m http.server -d web 8000

a otevřít http://localhost:8000. Hotová data jsou v `web/data`.

## Přegenerování dat

    pip install pyarrow shapely numpy scipy mapbox_earcut pillow
    mkdir -p /tmp/ov /tmp/elev
    curl -o /tmp/elev/N48E014.hgt.gz https://s3.amazonaws.com/elevation-tiles-prod/skadi/N48/N48E014.hgt.gz
    python tools/fetch_overture.py base/water base/land_use base/land base/infrastructure transportation/segment buildings/building_part buildings/building
    python tools/build_data.py

Jízdní řády linek 3, 5 a 9 jsou opsané v `tools/mhd.json` (platí do 31. 12. 2026).

## Zdroje a licence

- Mapová data: © přispěvatelé OpenStreetMap (ODbL), Overture Maps, Microsoft ML Buildings (ODbL). Odvozená data ve `web/data` jsou také pod ODbL.
- Výškopis: SRTM (NASA). Textury: Poly Haven (CC0). Počasí: Open-Meteo (CC BY 4.0). Jízdní řády: DPMČB.
