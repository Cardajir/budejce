# České Budějovice ve 3D

Model města v prohlížeči (three.js): letecký snímek na skutečném terénu, budovy a stromy se změřenými výškami, slunce, měsíc, počasí a všechny linky MHD podle oficiálního jízdního řádu.

## Spuštění

    python3 -m http.server 8000

a otevřít http://localhost:8000. Hotová data jsou ve `web/data` a `web/orto`.

## Přegenerování dat

    pip install pyarrow shapely numpy scipy mapbox_earcut pillow lerc
    mkdir -p /tmp/ov /tmp/cuzk /tmp/osm
    python tools/fetch_overture.py base/water base/land_use base/land base/infrastructure transportation/segment buildings/building_part buildings/building
    python tools/fetch_cuzk.py h     # výšky povrchu a terénu
    python tools/fetch_cuzk.py o     # letecký snímek do web/orto
    python tools/fetch_jdf.py        # jízdní řády MHD do tools/mhd.json
    bash tools/fetch_osm.sh          # ulice, zastávky, budovy, mobiliář a koleje z Overpass
    python tools/build_data.py       # terén, budovy, stromy, voda
    python tools/build_net.py        # silniční síť, zastávky po směrech, trasy linek
    python tools/build_detail.py     # typy domů, obchody, ploty (po build_data)
    python tools/build_yard.py       # hřiště, kontejnery, zahrady (po build_cover)
    python tools/build_rail.py       # vlaky z ročního řádu (po fetch_osm)

Řády MHD v modelu platí do 31. 12. 2027, výluky se mění častěji. Aktualizuje je `fetch_jdf.py` a `build_net.py`.

## Co umí

- Mapa se všemi ulicemi, hledání ulic, zastávek a obchodů, spojení MHD odkud kam.
- Procházka z první osoby: tabule odjezdů u zastávek, nástup do vozu, výlohy podle otevírací doby.
- Vlaky na skutečných kolejích a odjezdy z hlavního nádraží.
- Předpověď počasí, volba počasí (označená jako simulace), zvuky, prohlídka a sdílení pohledu.

## Co je skutečné

- Slunce, měsíc, čas a počasí (Open-Meteo) odpovídají skutečnosti.
- MHD a vlaky jedou podle jízdního řádu, ne podle GPS. Zpoždění model nezná. Typ vozu MHD je podle obvyklého nasazení na lince.
- Auta: 30 skutečných modelů, hustota podle sčítání ŘSD 2020 a denní doby, ne živý provoz.
- Chodci, vzhled vlaků, fasády a okna jsou ilustrační. Tvar mraků, kouř z komínů, ptáci a stébla trávy také; oblačnost, vítr a teplota, které je řídí, jsou z Open-Meteo.
- Postavy chodců jsou z knihovny [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (© 2020 Microsoft, licence MIT, plné znění ve `web/people/LICENSE-ROCKETBOX.md`) v úpravě [rocketbox-threejs](https://github.com/ch-bas/rocketbox-threejs) (MIT). Pro web je zmenšuje `tools/build_people.cjs`.
- Karoserie aut jsou vlastní modely ve skutečných rozměrech. Značky na nich jsou jen obecné kolečko a registrační značky nečitelné.
- Postupy pro stromy, trávu a mraky vycházejí z volně šiřitelných balíčků [Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills), [threejs-cinematic-skill-for-agents](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) a [sea-tree-skills](https://github.com/CodeByPinar/sea-tree-skills) (vše MIT). Kód je vlastní.

## Zdroje a licence

- Letecký snímek, výškové modely DMR 5G a DMP: © ČÚZK (CC BY 4.0), upraveno.
- Kopce na obzoru: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) na AWS (EU-DEM vytvořený s podporou programu Copernicus Evropské unie, NASA SRTM).
- Mapová data: © přispěvatelé OpenStreetMap (ODbL), Overture Maps, Microsoft ML Buildings (ODbL). Odvozená data ve `web/data` jsou také pod ODbL.
- Jízdní řády: CIS JŘ (MHD ve formátu JDF, vlaky CZPTTCIS). Intenzity dopravy: ŘSD, celostátní sčítání 2020. Textury: Poly Haven (CC0). Počasí: Open-Meteo (CC BY 4.0).
