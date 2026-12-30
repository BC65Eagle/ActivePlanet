// Built-in places: name|province or state|latitude|longitude|IANA time zone. City-centre coordinates, about 0.05 degrees.
const PLACES = `
Abbotsford|BC|49.050|-122.304|America/Vancouver
Airdrie|AB|51.292|-114.014|America/Edmonton
Anchorage|AK|61.218|-149.900|America/Anchorage
Athabasca|AB|54.720|-113.286|America/Edmonton
Atlanta|GA|33.749|-84.388|America/New_York
Banff|AB|51.178|-115.571|America/Edmonton
Barrhead|AB|54.123|-114.402|America/Edmonton
Barrie|ON|44.389|-79.690|America/Toronto
Bathurst|NB|47.618|-65.651|America/Moncton
Beaumont|AB|53.357|-113.415|America/Edmonton
Belleville|ON|44.163|-77.383|America/Toronto
Billings|MT|45.783|-108.501|America/Denver
Boise|ID|43.615|-116.202|America/Boise
Bonnyville|AB|54.268|-110.731|America/Edmonton
Boston|MA|42.360|-71.059|America/New_York
Brampton|ON|43.685|-79.760|America/Toronto
Brandon|MB|49.848|-99.950|America/Winnipeg
Brantford|ON|43.139|-80.264|America/Toronto
Brooks|AB|50.564|-111.899|America/Edmonton
Buffalo|NY|42.886|-78.878|America/New_York
Burlington|ON|43.326|-79.799|America/Toronto
Burnaby|BC|49.249|-122.980|America/Vancouver
Calgary|AB|51.045|-114.072|America/Edmonton
Campbell River|BC|50.024|-125.247|America/Vancouver
Camrose|AB|53.017|-112.828|America/Edmonton
Canmore|AB|51.089|-115.359|America/Edmonton
Charlottetown|PE|46.238|-63.131|America/Halifax
Chicago|IL|41.878|-87.630|America/Chicago
Chilliwack|BC|49.158|-121.951|America/Vancouver
Churchill|MB|58.768|-94.165|America/Winnipeg
Cleveland|OH|41.499|-81.694|America/New_York
Cochrane|AB|51.189|-114.467|America/Edmonton
Cold Lake|AB|54.464|-110.183|America/Edmonton
Corner Brook|NL|48.950|-57.952|America/St_Johns
Cornwall|ON|45.021|-74.730|America/Toronto
Courtenay|BC|49.688|-124.994|America/Vancouver
Cranbrook|BC|49.512|-115.769|America/Edmonton
Creston|BC|49.095|-116.513|America/Creston
Dallas|TX|32.777|-96.797|America/Chicago
Dartmouth|NS|44.671|-63.577|America/Halifax
Dauphin|MB|51.149|-100.050|America/Winnipeg
Dawson City|YT|64.060|-139.433|America/Dawson
Dawson Creek|BC|55.760|-120.236|America/Dawson_Creek
Denver|CO|39.739|-104.990|America/Denver
Detroit|MI|42.331|-83.046|America/Detroit
Devon|AB|53.363|-113.732|America/Edmonton
Drayton Valley|AB|53.222|-114.977|America/Edmonton
Drumheller|AB|51.463|-112.719|America/Edmonton
Edmonton|AB|53.546|-113.494|America/Edmonton
Edson|AB|53.582|-116.434|America/Edmonton
Estevan|SK|49.139|-102.986|America/Regina
Fargo|ND|46.877|-96.790|America/Chicago
Flin Flon|MB|54.768|-101.865|America/Winnipeg
Fort McMurray|AB|56.727|-111.381|America/Edmonton
Fort Nelson|BC|58.805|-122.700|America/Fort_Nelson
Fort Saskatchewan|AB|53.713|-113.213|America/Edmonton
Fort St. John|BC|56.246|-120.848|America/Dawson_Creek
Fredericton|NB|45.964|-66.643|America/Moncton
Gander|NL|48.957|-54.609|America/St_Johns
Gatineau|QC|45.477|-75.701|America/Montreal
Golden|BC|51.298|-116.964|America/Edmonton
Grande Prairie|AB|55.171|-118.795|America/Edmonton
Great Falls|MT|47.505|-111.301|America/Denver
Guelph|ON|43.545|-80.248|America/Toronto
Halifax|NS|44.649|-63.575|America/Halifax
Hamilton|ON|43.256|-79.871|America/Toronto
Happy Valley-Goose Bay|NL|53.303|-60.326|America/Goose_Bay
Hay River|NT|60.816|-115.786|America/Yellowknife
High Level|AB|58.517|-117.136|America/Edmonton
High Prairie|AB|55.433|-116.486|America/Edmonton
High River|AB|50.580|-113.874|America/Edmonton
Hinton|AB|53.411|-117.564|America/Edmonton
Honolulu|HI|21.307|-157.858|Pacific/Honolulu
Houston|TX|29.760|-95.370|America/Chicago
Indianapolis|IN|39.768|-86.158|America/Indiana/Indianapolis
Inuvik|NT|68.361|-133.723|America/Inuvik
Iqaluit|NU|63.747|-68.517|America/Iqaluit
Jasper|AB|52.873|-118.082|America/Edmonton
Kamloops|BC|50.675|-120.341|America/Vancouver
Kelowna|BC|49.888|-119.496|America/Vancouver
Kenora|ON|49.767|-94.490|America/Winnipeg
Kingston|ON|44.231|-76.486|America/Toronto
Kitchener|ON|43.452|-80.493|America/Toronto
Labrador City|NL|52.942|-66.912|America/Goose_Bay
Lac La Biche|AB|54.769|-111.973|America/Edmonton
Lacombe|AB|52.468|-113.737|America/Edmonton
Las Vegas|NV|36.170|-115.140|America/Los_Angeles
Laval|QC|45.570|-73.692|America/Montreal
Leduc|AB|53.260|-113.549|America/Edmonton
Lethbridge|AB|49.694|-112.833|America/Edmonton
Lloydminster|AB|53.278|-110.005|America/Edmonton
Lloydminster|SK|53.278|-110.005|America/Edmonton
London|ON|42.984|-81.245|America/Toronto
Longueuil|QC|45.531|-73.518|America/Montreal
Los Angeles|CA|34.052|-118.244|America/Los_Angeles
Medicine Hat|AB|50.041|-110.677|America/Edmonton
Miami|FL|25.762|-80.192|America/New_York
Milwaukee|WI|43.039|-87.907|America/Chicago
Minneapolis|MN|44.978|-93.265|America/Chicago
Mississauga|ON|43.589|-79.644|America/Toronto
Moncton|NB|46.088|-64.778|America/Moncton
Montreal|QC|45.502|-73.567|America/Montreal
Moose Jaw|SK|50.393|-105.552|America/Regina
Morinville|AB|53.802|-113.650|America/Edmonton
Nanaimo|BC|49.166|-123.940|America/Vancouver
Nashville|TN|36.163|-86.781|America/Chicago
Nelson|BC|49.493|-117.294|America/Vancouver
New Orleans|LA|29.951|-90.072|America/Chicago
New Westminster|BC|49.206|-122.911|America/Vancouver
New York|NY|40.713|-74.006|America/New_York
Niagara Falls|ON|43.090|-79.085|America/Toronto
North Battleford|SK|52.779|-108.297|America/Regina
North Bay|ON|46.309|-79.461|America/Toronto
North Vancouver|BC|49.320|-123.072|America/Vancouver
Okotoks|AB|50.726|-113.975|America/Edmonton
Olds|AB|51.793|-114.107|America/Edmonton
Orlando|FL|28.538|-81.379|America/New_York
Oshawa|ON|43.897|-78.866|America/Toronto
Ottawa|ON|45.417|-75.700|America/Toronto
Owen Sound|ON|44.569|-80.941|America/Toronto
Peace River|AB|56.234|-117.290|America/Edmonton
Penticton|BC|49.491|-119.589|America/Vancouver
Peterborough|ON|44.309|-78.320|America/Toronto
Philadelphia|PA|39.953|-75.165|America/New_York
Phoenix|AZ|33.448|-112.074|America/Phoenix
Pincher Creek|AB|49.486|-113.950|America/Edmonton
Pittsburgh|PA|40.441|-79.996|America/New_York
Ponoka|AB|52.677|-113.581|America/Edmonton
Portage la Prairie|MB|49.973|-98.292|America/Winnipeg
Portland|OR|45.515|-122.678|America/Los_Angeles
Prince Albert|SK|53.203|-105.753|America/Regina
Prince George|BC|53.917|-122.750|America/Vancouver
Prince Rupert|BC|54.315|-130.321|America/Vancouver
Quebec City|QC|46.813|-71.208|America/Montreal
Quesnel|BC|52.979|-122.493|America/Vancouver
Rankin Inlet|NU|62.809|-92.085|America/Rankin_Inlet
Red Deer|AB|52.268|-113.811|America/Edmonton
Regina|SK|50.445|-104.619|America/Regina
Revelstoke|BC|50.998|-118.196|America/Vancouver
Richmond|BC|49.166|-123.134|America/Vancouver
Rimouski|QC|48.449|-68.524|America/Montreal
Rocky Mountain House|AB|52.375|-114.922|America/Edmonton
Sacramento|CA|38.582|-121.494|America/Los_Angeles
Saguenay|QC|48.428|-71.068|America/Montreal
Saint John|NB|45.273|-66.063|America/Moncton
Salmon Arm|BC|50.700|-119.283|America/Vancouver
Salt Lake City|UT|40.761|-111.891|America/Denver
San Diego|CA|32.716|-117.161|America/Los_Angeles
San Francisco|CA|37.775|-122.419|America/Los_Angeles
Sarnia|ON|42.975|-82.406|America/Toronto
Saskatoon|SK|52.133|-106.670|America/Regina
Sault Ste. Marie|ON|46.522|-84.346|America/Toronto
Seattle|WA|47.606|-122.332|America/Los_Angeles
Sept-Iles|QC|50.202|-66.377|America/Montreal
Sherbrooke|QC|45.404|-71.889|America/Montreal
Sherwood Park|AB|53.517|-113.317|America/Edmonton
Slave Lake|AB|55.283|-114.769|America/Edmonton
Spokane|WA|47.659|-117.426|America/Los_Angeles
Spruce Grove|AB|53.545|-113.901|America/Edmonton
St. Albert|AB|53.634|-113.626|America/Edmonton
St. Catharines|ON|43.159|-79.247|America/Toronto
St. John's|NL|47.562|-52.713|America/St_Johns
St. Louis|MO|38.627|-90.199|America/Chicago
St. Paul|AB|53.993|-111.297|America/Edmonton
Stettler|AB|52.324|-112.719|America/Edmonton
Stony Plain|AB|53.526|-114.007|America/Edmonton
Sudbury|ON|46.490|-81.010|America/Toronto
Summerside|PE|46.396|-63.790|America/Halifax
Surrey|BC|49.191|-122.849|America/Vancouver
Swift Current|SK|50.288|-107.794|America/Swift_Current
Sydney|NS|46.137|-60.194|America/Halifax
Taber|AB|49.785|-112.151|America/Edmonton
Terrace|BC|54.516|-128.599|America/Vancouver
The Pas|MB|53.825|-101.254|America/Winnipeg
Thompson|MB|55.743|-97.855|America/Winnipeg
Thunder Bay|ON|48.381|-89.247|America/Thunder_Bay
Timmins|ON|48.476|-81.330|America/Toronto
Toronto|ON|43.653|-79.383|America/Toronto
Trail|BC|49.096|-117.712|America/Vancouver
Trois-Rivieres|QC|46.343|-72.543|America/Montreal
Truro|NS|45.365|-63.287|America/Halifax
Val-d'Or|QC|48.097|-77.783|America/Montreal
Vancouver|BC|49.261|-123.114|America/Vancouver
Vegreville|AB|53.493|-112.052|America/Edmonton
Vermilion|AB|53.354|-110.853|America/Edmonton
Vernon|BC|50.267|-119.272|America/Vancouver
Victoria|BC|48.428|-123.365|America/Vancouver
Wainwright|AB|52.838|-110.857|America/Edmonton
Washington|DC|38.907|-77.037|America/New_York
Waterloo|ON|43.464|-80.520|America/Toronto
Westlock|AB|54.152|-113.851|America/Edmonton
Wetaskiwin|AB|52.969|-113.377|America/Edmonton
Weyburn|SK|49.661|-103.853|America/Regina
Whitecourt|AB|54.143|-115.683|America/Edmonton
Whitehorse|YT|60.721|-135.057|America/Whitehorse
Williams Lake|BC|52.142|-122.142|America/Vancouver
Windsor|ON|42.315|-83.036|America/Toronto
Winnipeg|MB|49.895|-97.138|America/Winnipeg
Yarmouth|NS|43.837|-66.117|America/Halifax
Yellowknife|NT|62.454|-114.372|America/Yellowknife
Yorkton|SK|51.214|-102.463|America/Regina
`.trim().split('\n').map(l => {
  const [name, region, lat, lon, tz] = l.split('|');
  return { name, region, lat: +lat, lon: +lon, tz, label: `${name}, ${region}` };
});

const REGIONS = { alberta: 'ab', 'british columbia': 'bc', saskatchewan: 'sk', manitoba: 'mb', ontario: 'on', quebec: 'qc', 'nova scotia': 'ns', 'new brunswick': 'nb', 'prince edward island': 'pe', pei: 'pe', 'newfoundland and labrador': 'nl', newfoundland: 'nl', nfld: 'nl', yukon: 'yt', 'northwest territories': 'nt', nwt: 'nt', nunavut: 'nu' };

function normPlace(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/['.\u2019]/g, '').replace(/[-,]/g, ' ').replace(/\bsaint\b/g, 'st').replace(/\s+/g, ' ').trim();
}

// Returns every match, so "Lloydminster" with no province can be reported as ambiguous
function findPlace(text) {
  let q = normPlace(text).replace(/ (canada|usa)$/, '');
  for (const [long, short] of Object.entries(REGIONS)) if (q.endsWith(' ' + long)) { q = q.slice(0, -long.length) + short; break; }
  const exact = PLACES.filter(p => normPlace(p.label) === q);
  return exact.length ? exact : PLACES.filter(p => normPlace(p.name) === q);
}

if (typeof module !== 'undefined') module.exports = { PLACES, findPlace };
