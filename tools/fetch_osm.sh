#!/bin/sh
# Stáhne z OpenStreetMap (Overpass API) ulice, zastávky, trasy linek a mobiliář do /tmp/osm.
# Server bývá přetížený: co se nepovede, stáhne se při dalším spuštění.
mkdir -p /tmp/osm && cd /tmp/osm || exit 1
B=48.935,14.405,49.015,14.538
get() {
  head -c 5 "$1" 2>/dev/null | grep -q '{' && return
  for h in overpass.kumi.systems overpass-api.de; do
    curl -sf -m 110 -A 'city-model/1.0' -o "$1" --data-urlencode "data=[out:json][timeout:90];$2" "https://$h/api/interpreter" && return
  done
  rm -f "$1"; echo "nestaženo: $1"
}
get routes.json "relation[type=route][route~'bus']($B);out body;"
get stops.json "(node[highway=bus_stop]($B);node[public_transport]($B);way[public_transport=platform]($B););out body center;"
get road.json "(node[highway~'^(traffic_signals|crossing|give_way|stop|mini_roundabout|street_lamp)\$']($B);way[highway]($B););out body geom;"
get bridges.json "(way[bridge][bridge!=no][highway]($B);way[bridge][bridge!=no][railway]($B);way['man_made'=bridge]($B););out body geom;"
get road_a.json "way[highway~'^(motorway|trunk|primary|secondary|tertiary|unclassified)(_link)?\$']($B);out body geom;"
get road_n.json "node[highway~'^(traffic_signals|crossing|give_way|stop)\$']($B);out;"
get area.json "(way['area:highway']($B);way[traffic_calming~'^(island|table)\$']($B););out body geom;"
get furn.json "(node[amenity~'^(bench|waste_basket|fountain|post_box|bicycle_parking|cafe|restaurant|pub|bar|fast_food|pharmacy|bank)\$']($B);node[shop]($B);way[amenity=parking]($B););out body geom;"
get yard.json "(nwr[leisure~'^(playground|fitness_station|picnic_table|pitch)\$']($B);nwr[playground]($B););out body geom;"
get waste.json "nwr[amenity~'^(recycling|waste_disposal)\$']($B);out center;"
get sights.json "node[tourism~'^(artwork|information)\$']($B);out;"
get wires.json "way[power=minor_line]($B);out geom;"
get bld.json "(way[building]($B);way['building:part']($B););out body geom;"
get rail.json "(way[railway~'^(rail|platform)\$']($B);node[railway~'^(stop|halt|station|buffer_stop|signal|level_crossing)\$']($B););out body geom;"
