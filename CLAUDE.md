# České Budějovice ve 3D

## Hotová věc
Realistický model Českých Budějovic, který působí „jako teď a tady“: skutečný čas, světlo, počasí a co nejvíc živých dat (hlavně MHD). Musí běžet i na telefonu.

## Pravidla
- Nikdy nevydávat odhad nebo simulaci za živá data. V rozhraní je vždy napsáno, co je skutečné.
- Web je bez buildu: `web/main.js` spojuje moduly (`mhd` řád, `vehicles` modely MHD, `cars` modely aut, `traffic` provoz aut, `street` vedení a nástupiště, `buildings`, `shop` výlohy, `square` náměstí podle fotografií, `landmarks` známé domy mimo náměstí (nádraží, muzeum, věže, kostel), `ground`, `lanes` šířky ulic a pruhy, `roads` křižovatky a čáry, `bridges` mosty, `walk` první osoba, `bike` jízda na kole, `cockpit` řídítka s tachometrem, `passages` průjezdy domů, `people` pohyb chodců, `figures` jejich postavy, `trees` stromy, `grass` tráva, `air` mraky, kouř a ptáci, `trains`, `trip` spojení, `places` otevírací doby, `sound`, `tour`, `horizon` kopce za městem, `night` lampy a jejich mapa světla, `xmas` vánoční výzdoba a stánky, `water` řeka a jezy, `station` nástupiště, `halls` haly a čerpací stanice, `lod` známé domy po částech, `plots` zahrady a ploty rodinných domů, `post` dokreslení obrazu, `props` značky, kola a zahrádky, `yard` dvory, hřiště a zahrady, `dogs` psi, `controls` ovládání myší a klávesnicí, `ui` hledání). Data ve `web/data` generují `tools/build_*.py` v pořadí data, net, detail, rail, bridges, junctions, trees, cover, roofs, paving, paths, stalls, plots, fix_trees, yard, shops, street, station, river, halls, around, pak `build_mobile.py` a úplně poslední `pack_data.py` (web čte zabalené `.bin.gz`, bez něj zůstanou stará data); dlaždice snímku ve `web/orto` stahuje `tools/fetch_cuzk.py`. Kořenový `index.html` jen přesměruje do `web/`.
- Souřadnice: metry od náměstí Přemysla Otakara II. (14.4741, 48.97475), v three.js je sever -z.
- Vlastní úpravy barev patří v shaderu až za `color_fragment`, jinak je přenásobí barva vrcholu.

## Co víme
- Zem zblízka kreslí `gnd()` v `main.js`: letecký snímek jen určí druh plochy (tráva, hlína, zpevněno) a jas, barvu dávají materiály; do 480 m přejde ve snímek. Barvy trávy v `grass.js` jsou stejné jako v `gnd`, měnit společně.
- Letecký snímek zblízka nikdy nekreslit přímo. Střechy: `roofs.bin` dá domu barvu a druh krytiny (odhad), tašky, plech a lepenku kreslí `ROOFING` v `buildings.js`; druh jde do shaderu alfou barvy vrcholu. Tráva: zelený kanál `water.png` (`build_cover.py`) říká, kde je jistá, stejně ho čtou `gnd` i `grass.js`.
- Panelové domy: schodiště a zapuštěné lodžie kreslí shader v `buildings.js` (`stair`, `log`), zábradlí k nim staví `cell`; podmínky, která osa je lodžie, musí být na obou místech stejné. Paneláky nad 4 podlaží mají vždy rovnou střechu.
- Bílá v rozptýleném světle (`U.wb`) je kompromis: víc teplé dá olivové stíny, bez ní jsou stíny tmavě modré.
- Koruny stromů: hloubku a chomáče dělá šum `ao`/`rg` ve shaderu `trees.js`, bez něj karty vypadají jako papírové listy. Zdi domů držet pod .75 odrazivosti, jinak na slunci zbělají.
- Barvy držet neutrální: teplé tónování (`U.wb`, `Grade`, `hemi`) dělalo zelenožlutý nádech a stíny byly černé. Po změně světla zkontrolovat 10 h, 16 h, 21 h, leden a pohled z výšky.
- `xS` v `patch()` je odrazivost (skla oken .2). `worn()` ošlape barvu čar, `crk()` kreslí praskliny. Povrchy v `web/tex` dělá `tools/build_tex.py`.
- `Passages` najde místa, kde cesta z mapy vede skrz dům, nakreslí otvor a `Walk.solid` tudy pustí. Zbylá blokovaná místa jsou vjezdy bez výjezdu a cesty na střechách garáží.
- `node tools/check_ride.cjs díl dílů okruh` projede město robotem na kole a vypíše, kde se zasekne; víc dílů pouštět souběžně.
- Start: věci, které nejsou hned vidět (`makeProps`, `makeGates`, jemné textury, plný snímek), se staví až po spuštění po dávkách. Nový modul přidat do `modulepreload` v `index.html`.
- Výšky budov, stromů a terénu jsou z ČÚZK (DMP a DMR 5G). ArcGIS export roztáhne výřez, když poměr stran obrázku neodpovídá výřezu; snímek pak nesedí s domy.
- Jízdní řády jsou z CIS JŘ (JDF). Pro každý den platí verze s nejnovější platností, při shodě výluková.
- Živé polohy MHD: mpvnet.cz/jikord nemá veřejné API ani licenci k dalšímu použití. Neobcházet, je potřeba svolení provozovatele.
- Google data o provozu se podle podmínek nesmějí zobrazit na jiné než Google mapě. Možná náhrada je TomTom s vlastním klíčem.
- `web/index.html?test` zpřístupní `window.city.shot(čas, místo, počasí)` pro snímky.
- Zastávky mají pro každý směr vlastní nástupiště (OSM). `build_net.py` vypíše, kolik se jich podařilo spárovat s řádem.
- Názvy cílů vlaků: poslední zastávka s nástupem cestujících, ne poslední bod v datech (ten bývá depo).
- Skupiny v poli `cells` se samy skrývají podle vzdálenosti od kamery. Nové opakované předměty přidávat přes `tiled()` ze `street.js`.
- Simulované počasí musí mít v záhlaví nápis „simulace“.
- Hloubka je obrácená (`reversedDepthBuffer`), proto má `shadow.bias` kladné znaménko. Se záporným se domy zastíní samy a slunce zmizí.
- `patch(..., {b: 1})` zapne hrbolatost z výšky `xB` v metrech. Alfa obrazu nese značku pro odrazy: 3 voda, 2 vozovka, jinak nejvýš 1. Průhledné vrstvy na zemi ji nesmějí přepsat (`keep` v `ground.js`).
- Tráva roste jen tam, kde je snímek zelený a neleží tam dům, cesta ani voda (`grass.js` si kreslí výřez kolem kamery). Podrobné stromy (`NearTrees`) nahrazují karty jen v okolí kamery.
- Obloha a stíny mraků počítají hustotu stejným vzorcem `CLOUDS` z `air.js`, měnit jen společně.
- Hlavní ulice kreslí `roadsMesh` (dálka) i `ground.js` (do 290 m) z `net.json`, z `roads.bin` jsou jen koleje. Šířku určuje `streetHalf` v `lanes.js` a stejně `half` v `tools/build_junctions.py`, měnit společně a data znovu vygenerovat.
- Křižovatky, obrubníky, čáry, šipky, přechody a ostrůvky jsou v `junctions.json`, `roads.js` a `ground.js` je jen vykreslí. Čára zastavení (`bar`) zároveň určuje, kde auta stojí (`Traffic`). U obousměrných ulic s lichým počtem pruhů jsou pruhy posunuté (`split`, `sh`) a autobusy jedou o půl pruhu víc vpravo (`oddLane`).
- Výšky: `zat(x, y)` je terén, `zat(x, y, směr)` mostovka, když tudy tím směrem vede most, `zup` nejvyšší povrch, `zwalk` úroveň, ve které chodec už je. Vše, co jede nebo stojí na ulici, musí dostat směr, jinak spadne pod most. Kolem mostů a všude, kde se hrubá síť liší od výškopisu o víc než půl metru (břehy, náspy, svahy), je terén jemný (6 m, `Decks.land`, data `fine.bin` z `build_bridges.py`, který podle něj přepočte i paty domů), sousední buňky musí mít na hranách stejné výšky.
- Mosty staví `bridges.js` z `bridges.json`: `SPECIAL` jsou známé mosty (Dlouhý a Zlatý podle fotografií, Modrý podle DMP), ostatní podle druhu z OSM. Vozidla v různých úrovních si nepřekážejí (`apart` v `traffic.js`).
- `web/index.html?nopost` vypne dokreslení (AO, odrazy, záře, ladění barev). Na pomalém telefonu se AO a odrazy vypnou samy.
- Postavy (`web/people/`, Rocketbox, MIT, licenci nechat u souborů) převádí `tools/build_people.cjs`. `WHO` určuje, kdo chodí v zimě a kdo v létě. Pohyb je v textuře kostí, pózy skládá `Figures.bake`. Stojící lidé mají náhodu se semínkem, aby při pohybu kamery nepřeskakovali.
- Náměstí staví `square.js`: `HOUSES` popisuje každý dům (střed průčelí, římsa, barvy, okna, štít, střecha) podle fotografií, dům bez záznamu dostane odhad. `Buildings.own` jsou stavby nahrazené celé, `arc` domy s podloubím bez průčelí, `bare` domy bez původní střechy. Konstruktor `Square` musí běžet před `bld.build()`.
- Známé domy mimo náměstí staví `landmarks.js` stejnou stavebnicí `Kit` (díly v `kit.js`, novější domy po jednom souboru ve složce `lm`, každý vrací `[[místo, funkce], …]`): `face` zeď s okny, `trim` šambrány, `bands` římsy, `slope` střecha, souřadnice u podél průčelí a d do ulice. Nový dům = záznam v `SITES`: `A`, `u` osa průčelí, `box` obdélník (u, d), ve kterém zmizí původní domy z mapy, `at` místa pro výšku země, `solid` překážky pro chodce, `flat` přístavky, kterým výškopis přičetl výšku sousední věže. Před stavbou ověřit na leteckém snímku, že průčelí patří k domu, který má v mapě stejné místo. Kvádr (`box`) má zadní stěnu jen při `d0 <= -.4`. Druhy povrchu a skel (`M`, typ v `glass`) jsou v `materials` ve `square.js`, noční světla nádraží tamtéž. Ploty druhu 4 jsou skutečná zábradlí z OSM, modrá jen u nádraží.
- Hrany náměstí jsou v `EDGE` (`square.js`) a v `OFFSQ` (`ground.js`), měnit společně. Podloubím se dá projít (`Square.pass`).
- Aditivní světla kreslit s `GLOW` z `main.js`: obyčejné `AdditiveBlending` přepíše značku v alfě a zem se pak leskne jako voda.
- Předlohy: fotky z Wikimedia Commons jen jako vzor, do repozitáře nepatří. `upload.wikimedia.org` pouští pomalu, stačí náhled 1280 px a jeden soubor za několik vteřin.
- `cars.js`: shader auta kreslí podle atributu `q` (poloha před zaoblením karoserie, `w` = výška v řezu), ne podle skutečné polohy. Mění se vždy společně s `carGeo`.
- Parapety a šambrány v `buildings.js` (`cell`) musí mít stejné rozměry jako okna ve shaderu.
- `vehicles.js`: do `near` metrů se kreslí podrobný vůz, dál zjednodušený (`FAR`). Interiér za skly počítá `cabin` ve shaderu, kola se otáčejí podle ujeté dráhy (`b.rl`), `em` větší než 3 nese polohu osy kola. Čísla linek a cíle jsou v jedné textuře (nejvýš 32 linek a 47 cílů).
- `Buildings.bump` vybírá arkýře a rizality: hmotu přidá `build` se stejnými souřadnicemi průčelí, takže okna kreslí tentýž shader, římsy a šambrány kolem staví `cell` posunem `dz`.
- Výlohy: vnitřek obchodů je `SHOP` v `shop.js` (shader pro `buildings.js` i `square.js`), portály kolem staví `cell` v `buildings.js` podle stejných rozměrů. Kostky v ulicích kreslí `sett` v `main.js`, druh povrchu je z OSM.
- Vozidla se nesmějí překrývat. `Traffic.step` posouvá auta i autobusy: každé má obrysy (`boxes`), dívá se po vlastní dráze (`look`) a krok, který by se dotkl cizího obrysu, se zruší. Autobus dohání polohu podle řádu (`Bus.move` v `mhd.js`), nikdy na ni neskočí. Nový druh překážky potřebuje `boxes` s odkazem `o` na vlastníka, který má `v`.
- `props.js`: místo je skutečné (přednosti, přechody a jednosměrky z OSM, stojany na kola, podniky), počet kol, zahrádky, tabule, zeleň a vpusti jsou odhad a v „O modelu“ to musí zůstat napsané. Nic nesmí stát v jízdním pruhu (`road`, `free`). Zahrádky řídí `Props.set` podle měsíce, teploty a hodiny.
- `yard.js` kreslí `yard.json` (`tools/build_yard.py`): klíče bez předpony jsou skutečná místa z OSM, klíče `e_` odhad, a to musí zůstat napsané v „O modelu“. Volné místo (domy, cesty, křižovatky, parkoviště, ploty, zeleň) hlídá `free` a `green` v Pythonu. Velké věci jsou překážkou pro chodce (`Yard.block`).
- `tiled()` schovává dlaždici podle vzdálenosti od jejího středu, takže dohled musí být větší než asi 0,65 strany dlaždice (`far` v `yard.js`), jinak věci u kamery zmizí.
- Kdo sedí na lavičkách a stojí na hřištích, určuje `People.rest` podle teploty, deště a hodiny. Sezení (`POSE.sit`) je spočítané na lavičku z `furniture` v `ground.js`.
- Dlážděné pěší ulice do 330 m od náměstí se kreslí o 3 m širší než v mapě (`Streets`), jinak u zdí prosvítá zeleň z letecké fotky.
- Značky aut mají v pořadí písmeno Q, které se v Česku nepoužívá, aby neodpovídaly skutečnému vozu.
- Ovládání na počítači (`controls.js`, jen když `FINE`): kolečko nad mapou si řídí `Nav.zoom`, ne `MapControls`. Pravé tlačítko nikde nepoužívat (gesta prohlížeče otevírají listy), otáčí Shift s tažením a pole `#spin`. Při chůzi klik na zem = cíl (`Walk.head`), tažení drží obraz u kurzoru jako panorama, zamčená myš (M) otáčí po směru pohybu. Nový způsob ovládání dopsat i do `HELP`.
- Výpočet provozu běží po 0,1 s (`simulate` v `main.js`), kreslí se plynule mezi kroky (`Bus.draw`, `Traffic.draw`). Vzdálená auta se počítají třikrát řidčeji.
- Zaparkovaná auta v pruhu, na trase MHD nebo v jiném autě vynechává `parkCell`.
- `node tools/check_overlap.mjs 7.5 60` spočítá překryvy, zpoždění a zácpy; po zásahu do provozu musí být překryvů nula i po 15 minutách (`7 900 1 0 0 1500`).
- Krajina za městem (`horizon.js`, data z `tools/build_horizon.py`) začíná na okraji města a sahá 45 km daleko, načítá se až po spuštění. Rozměry sítě musí být v obou souborech stejné. Viditelnost z předpovědi od 20 km výš se násobí dvěma, protože model ji uvádí nejvýš kolem 24 km a Kleť je 18 km daleko.
- Paprsky slunce a mlhu nad řekou počítá `voM` v `post.js` z mapy stínů, na pomalém telefonu se vypnou jako první (`fx.vol`). Mlha je odhad z vlhkosti, větru a teploty, v textu „O modelu“ to musí zůstat napsané.
- Paměť na telefonu: iPhone stránku zavře, když si vezme moc. Obrázky a sítě se po nahrání na kartu uvolňují (`freeTex`, `freeGeo` v `mem.js`), po nahrání se proto nedají číst ani měnit. Proměnlivá pole posílat přes `part()`. Telefon bere snímky z `web/orto/m` (`tools/build_mobile.py`), nejvýš `NTEX` dlaždic. Cíl na telefonu: do 450 MB na kartě a při dlouhé chůzi bez růstu.
- Úspory paměti: `tiled()` staví síť čtverce, až je na dohled (`Lazy.show`), a po čase ji uvolní, proto nečekat, že skupina má hned potomky. Domy a detaily mají polohy v celých číslech (`pack`) a `buv` v 1/64 m (rozsah ±512 m, na střechách tedy jen relativní souřadnice). Atributy zarovnávat na 4 bajty (`nor4`). Mapa stínů má barevnou vrstvu jen jednobajtovou.
- `guard()` v `mem.js` pozná pád z minula a spustí úsporný režim (`LITE`, ručně `?lite`), drží se týden nebo do „Zkusit plnou kvalitu“.
- Složka `web/lm` jsou známé domy po souborech (Lannova, Prior, Solnice, Masné krámy, klášter, divadlo, Slavie, justiční palác, Koh-i-noor, aréna, stadion). Bez předlohy zůstává kostel Nejsvětějšího srdce Páně, pivovar Samson, reliéfy na Otakarově a sídlo ČEVAK. Nový soubor přidat do importu v `landmarks.js` i do `modulepreload`.
- Štěrk, pražce a kolejnice kreslí shader kolejí v `main.js`, pole a lesy za městem shader v `horizon.js` (odhad). `roadsMesh` dělí vozovku na jemném terénu i napříč, jinak jí prosvítá zem.
- Funkci domu v `lm` volá `lod.js` opakovaně a po částech (zdálky jen hmota, zblízka celek), proto musí být pokaždé stejná a kreslit jen díly `Kit`. `gone` v záznamu je dům z mapy, který ve skutečnosti nestojí nebo se pod ním chodí.
- V `inf.w` domů je 6 až 239 druh obchodu, 243 slepý štít paneláku, 250 a 251 hladká zeď. `cell()` v `buildings.js` je generátor a píše jen přes `tri` a `quad`.
- `tAO` v `post.js`: r je zastínění, zbytek logaritmus hloubky, číst jen přes `up()`. Po stavbě se uvolňují `JN.kerb` a `B.buildings.ri`, později je číst nejde. Velká pole řádků držet v `Rows` (`mem.js`), ne v polích polí.
- Hladinu a vlny (`WAVE`) sdílí `water.js` s `post.js`. Nad nástupištěm vrací `zat` a `zup` různé výšky, terén pod ním dá druh 2.
- Ploty bez záznamu v mapě (`plots.js`) jsou odhad a chodci neblokují; prkenné jsou jen u rodinných domů, ploty z OSM jsou pletivo nebo kov.
- Vánoční výzdoba svítí od 1. adventní neděle do 6. ledna, termíny jsou odhad v `xmas.js`.
- Mokro v noci tlumí `RELIEF` a `directSpecular` v `main.js`, jinak kostky blikají.
- Overpass z cloudu nás po mnoha dotazech zablokuje; stahovat jednou a uložit.
