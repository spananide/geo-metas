// Welle 2: Amerika. m(land, kategorie, schwierigkeit e/f/p, verlässlichkeit s/m/u, titel, text, extras)
const YW = mark('#f2c200', 'gestrichelt', W, 'durchgezogen');
const YDW = mark('#f2c200', 'doppelt', W, 'durchgezogen');
const DIAMOND = sign('raute', Y, K);
const MERCOSUR = (name, sample) => plate(W, K, null, null, sample, { top: '#003399', topText: name });

// ---------- USA ----------
m('us', 'kennzeichen', 'e', 's', 'Jeder Bundesstaat anders, oft nur hinten', 'Kennzeichen unterscheiden sich je Staat in Farbe und Motiv. In rund 20 Staaten gibt es vorn kein Kennzeichen. Format kurz und breit (30 × 15 cm).', { mn: 'Kein Kennzeichen vorn: Amerika, nicht Europa.', v: plate(W, '#1b2a6b', null, null, 'ABC 1234', { shape: 'us' }) });
m('us', 'markierungen', 'e', 's', 'Gelbe Mitte, weiße Ränder', 'Gegenverkehr wird mit gelben Linien getrennt (doppelt gelb = Überholverbot), Ränder weiß.', { v: YDW, cf: [['ca', 'Kanada: gleiche Linienfarben.']] });
m('us', 'schilder', 'e', 's', 'Gelbe Warnrauten, „SPEED LIMIT“ in mph', 'Warnschilder sind gelbe Rauten. Tempolimits stehen als weißes Rechteck „SPEED LIMIT 55“ in Meilen pro Stunde.', { v: DIAMOND, cf: [['ca', 'Kanada: km/h und „MAXIMUM“.']] });
m('us', 'wegweiser', 'e', 's', 'Grüne Wegweiser, Interstate-Schild rot-blau', 'Wegweiser grün mit weißer Schrift. Interstates haben ein rot-blaues Wappenschild, US-Highways ein weißes Schild.');
m('us', 'masten', 'e', 's', 'Holzmasten', 'Fast überall Holzmasten, oft mit Transformator-Tonnen.');
m('us', 'chevrons', 'e', 's', 'Schwarz auf Gelb', 'Kurventafeln: schwarzer Pfeil auf gelbem Grund.', { v: chev(Y, K) });
m('us', 'sprache', 'e', 's', 'Englisch, im Süden auch Spanisch', 'Englisch, an der Grenze zu Mexiko viel Spanisch auf Werbung.');

// ---------- Kanada ----------
m('ca', 'kennzeichen', 'e', 's', 'Je Provinz anders', 'Ontario: weiß-blau, Québec: nur hinten mit „Je me souviens“, Alberta: nur hinten. Viele Provinzen ohne Frontkennzeichen.', { v: plate(W, '#1b2a6b', null, null, 'ABCD 123', { shape: 'us' }) });
m('ca', 'markierungen', 'e', 's', 'Gelbe Mitte, weiße Ränder', 'Wie in den USA.', { v: YW, cf: [['us', 'Vereinigte Staaten: gleiche Farben, aber Meilen.']] });
m('ca', 'schilder', 'e', 's', 'km/h und „MAXIMUM“', 'Tempolimits in km/h, oft mit dem Wort „MAXIMUM“. In Québec Stoppschilder „ARRÊT“.', { mn: 'Kilometer + gelbe Rauten = Kanada.', cf: [['us', 'Vereinigte Staaten: „SPEED LIMIT“ in mph.']] });
m('ca', 'sprache', 'e', 's', 'Französisch auf Schildern in Amerika', 'Québec und Teile von New Brunswick beschriften Französisch, sonst Englisch.', { cf: [['fr', 'Frankreich: ganz andere Schilder und Linien.']] });
m('ca', 'masten', 'e', 's', 'Holzmasten', 'Holzmasten wie in den USA.');

// ---------- Mexiko ----------
m('mx', 'kennzeichen', 'f', 'm', 'Je Bundesstaat anders', 'Format ähnlich den USA, Motive pro Bundesstaat, oft mit „MÉXICO“.', { v: plate(W, K, null, null, 'ABC-123-D', { shape: 'us' }) });
m('mx', 'markierungen', 'e', 'm', 'Gelbe Mitte, weiße Ränder', 'Mittellinien meist gelb, Randlinien weiß.', { v: YW });
m('mx', 'schilder', 'e', 's', 'Stoppschild „ALTO“', 'Stoppschilder sagen „ALTO“. Viele Bodenschwellen („topes“).', { cf: [['pr', 'Puerto Rico: „PARE“.'], ['gt', 'Guatemala: auch „ALTO“.']] });
m('mx', 'sprache', 'e', 's', 'Spanisch, „Calle“, „Av.“', 'Spanisch, viel bunte handgemalte Werbung an Hauswänden.');
m('mx', 'architektur', 'e', 'm', 'Flachdächer, Bewehrungsstäbe', 'Flachdachhäuser aus Beton, oft unfertig mit herausstehenden Eisenstäben, bunt gestrichen.');

// ---------- Guatemala ----------
m('gt', 'kennzeichen', 'f', 'm', 'Beginnt mit „P“', 'Privatwagen haben Nummern, die mit „P“ beginnen.', { v: plate(W, BLU, null, null, 'P 123ABC', { shape: 'us' }) });
m('gt', 'markierungen', 'e', 'u', 'Gelbe Mitte', 'Mittellinien meist gelb; nicht sicher geprüft.', { v: YW });
m('gt', 'sprache', 'e', 's', 'Spanisch', 'Spanisch, „ALTO“ auf Stoppschildern.');
m('gt', 'fahrzeuge', 'e', 's', 'Bunte „Chicken Buses“', 'Alte US-Schulbusse, knallbunt lackiert.');
m('gt', 'landschaft', 'f', 'm', 'Vulkane und Hochland', 'Grünes Hochland, Vulkankegel, Maisfelder an Hängen.');

// ---------- Costa Rica ----------
m('cr', 'markierungen', 'e', 'm', 'Gelbe Mitte, weiße Ränder', 'Gelbe Mittellinien, weiße Ränder.', { v: YW });
m('cr', 'kennzeichen', 'p', 'u', 'Weiß mit Landesnamen', 'Weiß mit blauer Schrift und Landesnamen; nicht sicher geprüft.');
m('cr', 'sprache', 'e', 's', 'Spanisch, Regenwald', 'Spanisch; sehr grün, tropische Vegetation, Häuser mit Wellblechdach.');

// ---------- Panama ----------
m('pa', 'markierungen', 'e', 'u', 'Gelbe Mitte', 'Gelbe Mittellinien; nicht sicher geprüft.', { v: YW });
m('pa', 'kennzeichen', 'p', 'u', 'Kennzeichen im US-Format', 'Kennzeichen im US-Format; Details nicht sicher geprüft.');
m('pa', 'sprache', 'e', 's', 'Spanisch, tropisch', 'Spanisch; tropisch-feuchtes Grün, Panama-Stadt mit Hochhäusern.');

// ---------- Dominikanische Republik ----------
m('do', 'kennzeichen', 'f', 'm', 'Kennzeichen „REPÚBLICA DOMINICANA“', 'Kennzeichen tragen den Landesnamen oben; viele Motorräder (Motoconchos).');
m('do', 'markierungen', 'e', 'u', 'Gelbe und weiße Linien', 'Linien teils gelb, teils weiß; nicht sicher geprüft.');
m('do', 'sprache', 'e', 's', 'Spanisch, Karibik', 'Spanisch, Palmen, bunte Betonhäuser, viele Motorräder.', { cf: [['pr', 'Puerto Rico: US-Schilder.']] });

// ---------- Puerto Rico ----------
m('pr', 'schilder', 'e', 's', 'US-Schilder auf Spanisch, „PARE“', 'Schilder im US-Stil, aber spanisch: Stoppschild „PARE“. Entfernungen in Kilometern, Tempo in Meilen.', { mn: 'PARE = Puerto Rico.', cf: [['mx', 'Mexiko: „ALTO“.']] });
m('pr', 'kennzeichen', 'f', 'm', 'US-Format', 'Kennzeichen im US-Format mit „Puerto Rico“.', { v: plate(W, K, null, null, 'ABC-123', { shape: 'us' }) });
m('pr', 'markierungen', 'e', 's', 'Gelbe Mitte, weiße Ränder', 'Wie in den USA.', { v: YW });
m('pr', 'sprache', 'e', 's', 'Spanisch', 'Werbung und Straßennamen auf Spanisch.');

// ---------- Amerikanische Jungferninseln ----------
m('vi', 'markierungen', 'e', 's', 'Linksverkehr mit US-Autos', 'Gefahren wird links, die Autos haben aber das Lenkrad links wie in den USA. Gelbe Mittellinien.', { mn: 'Links fahren, US-Schilder = Jungferninseln.', v: YW });
m('vi', 'kennzeichen', 'f', 'm', 'US-Format', 'Kennzeichen im US-Format.', { v: plate(W, K, null, null, 'ABC 123', { shape: 'us' }) });
m('vi', 'sprache', 'e', 's', 'Englisch, Karibik', 'Englisch, steile grüne Hügel, Meer.');

// ---------- Curaçao ----------
m('cw', 'sprache', 'e', 's', 'Niederländisch und Papiamentu', 'Schilder auf Niederländisch, Werbung oft Papiamentu („bon bini“).');
m('cw', 'markierungen', 'e', 'u', 'Weiße Linien', 'Weiße Linien; nicht sicher geprüft.');
m('cw', 'kennzeichen', 'p', 'u', 'Kennzeichen „CUR“', 'Kennzeichen mit Inselbezug; nicht sicher geprüft.');
m('cw', 'landschaft', 'e', 's', 'Trocken mit Kakteen, bunte Häuser', 'Trockene Insel mit Säulenkakteen; Willemstad mit pastellfarbenen Häusern.');

// ---------- Bermuda ----------
m('bm', 'architektur', 'e', 's', 'Weiße Stufendächer', 'Weiße, gestufte Kalksteindächer zum Regenwasser-Sammeln, Häuser in Pastell.', { mn: 'Weiße Treppendächer = Bermuda.' });
m('bm', 'markierungen', 'e', 'm', 'Linksverkehr, schmale Straßen', 'Linksverkehr auf schmalen Straßen; Mittellinien teils doppelt.', { v: mark('#f2c200', 'doppelt', W, 'keine') });
m('bm', 'kennzeichen', 'p', 'u', 'Kurze Nummern', 'Kurze Kennzeichen; kleine Autos und viele Roller.');
m('bm', 'sprache', 'e', 's', 'Englisch', 'Englisch, britisch geprägte Schilder.');

// ---------- Grönland ----------
m('gl', 'architektur', 'e', 's', 'Bunte Holzhäuser auf Fels', 'Rote, blaue, gelbe Holzhäuser auf nacktem Fels, keine Bäume.');
m('gl', 'sprache', 'e', 's', 'Sehr lange Wörter mit vielen q', 'Grönländisch mit sehr langen Wörtern und vielen q; daneben Dänisch.');
m('gl', 'sonstiges', 'f', 'm', 'Wenig Abdeckung', 'Nur wenige Orte, vor allem Nuuk.');

// ---------- Kolumbien ----------
m('co', 'kennzeichen', 'e', 's', 'Gelbes Kennzeichen mit Stadtname', 'Vorn und hinten gelb mit schwarzer Schrift, darunter der Name der Stadt.', { mn: 'Gelb mit Stadt drunter = Kolumbien.', v: plate(Y, K, null, null, 'ABC 123', { shape: 'us' }), cf: [['nl', 'Niederlande: auch gelb, aber mit EU-Band.']] });
m('co', 'markierungen', 'e', 's', 'Gelbe Mitte, weiße Ränder', 'Gelbe Mittellinien, weiße Ränder.', { v: YDW });
m('co', 'schilder', 'e', 's', 'Gelbe Warnrauten', 'Warnschilder gelbe Rauten wie in Amerika.', { v: DIAMOND });
m('co', 'sprache', 'e', 's', 'Spanisch, „Carrera“ und „Calle“', 'Städte haben nummerierte „Calle“ und „Carrera“.');
m('co', 'landschaft', 'e', 'm', 'Grüne Anden', 'Steile, grüne Berge, Kaffee- und Bananenpflanzungen.');

// ---------- Ecuador ----------
m('ec', 'markierungen', 'e', 'm', 'Gelbe Mitte, weiße Ränder', 'Gelbe Mittellinien, weiße Ränder.', { v: YW });
m('ec', 'kennzeichen', 'f', 'u', 'Weiß mit farbigem Streifen oben', 'Kennzeichen weiß mit Streifen und „ECUADOR“ oben; Farbe zeigt die Fahrzeugart.');
m('ec', 'sprache', 'e', 's', 'Spanisch, Anden und Küste', 'Spanisch; Hochland mit Vulkanen, tropische Küste.');

// ---------- Peru ----------
m('pe', 'kennzeichen', 'f', 'm', 'Weiß mit Landesnamen im Band oben', 'Weiß mit schwarzer Schrift und „PERÚ“ in einem Band oben.', { v: plate(W, K, null, null, 'ABC-123', { shape: 'us', top: '#1f4fa0' }) });
m('pe', 'markierungen', 'e', 'm', 'Gelbe Mitte', 'Mittellinien meist gelb.', { v: YW });
m('pe', 'landschaft', 'e', 's', 'Küstenwüste und Hochanden', 'Die Küste ist Wüste mit Sand und Lehmziegeln, das Hochland karg und hoch.', { cf: [['cl', 'Chile: Atacama ähnlich, aber andere Kennzeichen.']] });
m('pe', 'fahrzeuge', 'e', 's', 'Mototaxis', 'Dreirädrige Mototaxis sind überall.');
m('pe', 'sprache', 'e', 's', 'Spanisch', 'Spanisch, Wahlwerbung auf Mauern gemalt.');

// ---------- Bolivien ----------
m('bo', 'landschaft', 'e', 's', 'Altiplano', 'Hochebene über 3500 m, karg und braun, Lehmziegelhäuser.');
m('bo', 'markierungen', 'e', 'u', 'Gelbe Mitte', 'Mittellinien meist gelb; nicht sicher geprüft.', { v: YW });
m('bo', 'kennzeichen', 'p', 'u', 'Weiß mit Landesnamen', 'Weiße Kennzeichen mit Landesnamen; nicht sicher geprüft.');
m('bo', 'sprache', 'e', 's', 'Spanisch, auch Aymara und Quechua', 'Spanisch, daneben indigene Sprachen.');

// ---------- Chile ----------
m('cl', 'kennzeichen', 'f', 'm', 'Vier Buchstaben, zwei Ziffern', 'Weiß mit schwarzer Schrift, Format AB CD 12, unten „CHILE“.', { v: plate(W, K, null, null, 'BC DF 12', { shape: 'us' }) });
m('cl', 'markierungen', 'e', 'u', 'Weiße Linien', 'Mittellinien meist weiß; hier nicht sicher geprüft.', { v: WHITE_LINES_AM() });
m('cl', 'sprache', 'e', 's', 'Spanisch, „Ruta“', 'Spanisch.');
m('cl', 'landschaft', 'e', 's', 'Lang und schmal', 'Wüste im Norden, Weinbau in der Mitte, Wald und Fjorde im Süden; die Anden immer im Osten.', { cf: [['ar', 'Argentinien: Anden im Westen.']] });

// ---------- Argentinien ----------
m('ar', 'kennzeichen', 'e', 's', 'Mercosur-Schild oder altes schwarzes', 'Neu: weiß mit blauem Band „ARGENTINA“ oben. Alt: schwarz mit weißer Schrift.', { mn: 'Schwarzes Schild in Südamerika = Argentinien.', v: MERCOSUR('MERCOSUR', 'AB 123 CD') });
m('ar', 'markierungen', 'e', 'u', 'Weiße und gelbe Linien', 'Mittellinien weiß oder gelb; nicht sicher geprüft.');
m('ar', 'sprache', 'e', 's', 'Spanisch, „Ruta Nacional“', 'Spanisch; Fernstraßen heißen „Ruta“.');
m('ar', 'landschaft', 'e', 'm', 'Pampa', 'Weite, flache Pampa mit Rindern und Eukalyptus-Reihen.', { cf: [['uy', 'Uruguay: ähnlich flach.']] });

// ---------- Uruguay ----------
m('uy', 'kennzeichen', 'e', 'm', 'Mercosur-Schild, drei Buchstaben', 'Weiß mit blauem Band oben.', { v: MERCOSUR('MERCOSUR', 'ABC 1234') });
m('uy', 'markierungen', 'e', 'u', 'Weiße Linien', 'Mittellinien meist weiß; nicht sicher geprüft.');
m('uy', 'sprache', 'e', 's', 'Spanisch, flaches Grasland', 'Spanisch; flach bis hügelig, Weideland.');

// ---------- Brasilien ----------
m('br', 'kennzeichen', 'e', 's', 'Mercosur-Schild, alt grau', 'Neu: weiß mit blauem Band oben, dort „BRASIL“ und (auf Portugiesisch) „MERCOSUL“. Alt: grau mit Stadtname.', { v: MERCOSUR('MERCOSUL', 'ABC1D23') });
m('br', 'markierungen', 'e', 's', 'Gelbe Mitte, weiße Ränder', 'Doppelte gelbe Mittellinien sind häufig.', { v: YDW });
m('br', 'sprache', 'e', 's', 'Portugiesisch: „Rua“, „ã“, „ç“', 'Portugiesisch, „Rua“, „Avenida“, „-ção“.', { cf: [['pt', 'Portugal: EU-Kennzeichen.']] });
m('br', 'telefon-domain', 'f', 's', 'Zweistellige Vorwahl in Klammern', 'Telefonnummern auf Werbung mit Ortsvorwahl in Klammern, z. B. (11) für São Paulo.');
m('br', 'landschaft', 'e', 's', 'Roter Boden', 'Rote Erde, viel Grün, Bananen und Zuckerrohr.');
m('br', 'masten', 'f', 'm', 'Betonmasten mit eckigem Querschnitt', 'Betonmasten, oft mit Kreuzprofil oder rechteckig.');

function WHITE_LINES_AM() { return mark(W, 'gestrichelt', W, 'durchgezogen'); }
