// Welle 1: Europa. m(land, kategorie, schwierigkeit e/f/p, verlässlichkeit s/m/u, titel, text, extras)
// Deutschland steht handgeschrieben in src/data/metas/de.json.
const EU = (code, sample, more) => plate(W, K, 'eu', code, sample, more);
const WHITE_LINES = mark(W, 'gestrichelt', W, 'durchgezogen');

// ---------- Polen ----------
m('pl', 'kennzeichen', 'e', 's', 'Weißes EU-Kennzeichen „PL“', 'Weiß mit schwarzer Schrift und EU-Band „PL“. Der erste Buchstabe steht für die Woiwodschaft, z. B. W = Masowien (Warschau), K = Kleinpolen (Krakau), D = Niederschlesien.', { v: EU('PL', 'WA 12345') });
m('pl', 'markierungen', 'e', 's', 'Weiße Linien', 'Mittel- und Randlinien sind weiß, die Mittellinie meist gestrichelt.', { v: WHITE_LINES });
m('pl', 'schilder', 'e', 's', 'Gelbe Warnschilder', 'Warndreiecke haben einen gelben Grund und roten Rand. In Mitteleuropa fast ein Alleinstellungsmerkmal; die Nachbarn Deutschland, Tschechien und die Slowakei haben weiße.', { mn: 'Polen warnt in Gelb.', v: sign('dreieck', Y, RED), cf: [['se', 'Schweden: ebenfalls gelbe Warnschilder, aber ganz andere Landschaft und Sprache.'], ['cz', 'Tschechien: weißer Grund.']] });
m('pl', 'wegweiser', 'f', 's', 'Rote Nummernschilder der Landesstraßen', 'Nummern der Landesstraßen (drogi krajowe) stehen weiß auf rotem Rechteck, Woiwodschaftsstraßen schwarz auf gelbem.', { mn: 'Rot-weiß wie die Flagge: die wichtigen Straßen.' });
m('pl', 'sprache', 'e', 's', '„ł“ kommt nur in Polen vor', 'Polnisch nutzt ą ć ę ł ń ó ś ź ż. Das durchgestrichene ł gibt es in keinem anderen Street-View-Land. Häufig: „ul.“ (ulica, Straße), „sklep“ (Laden), „wieś“ (Dorf).', { mn: 'Strich durchs l = Polen.', cf: [['lt', 'Litauen hat auch ą und ę, aber kein ł und dafür ė, į, ų.']] });
m('pl', 'masten', 'f', 'm', 'Betonmasten mit Löchern', 'Schmale Betonmasten mit einer Reihe von Löchern sind in Polen häufig, ebenso in Tschechien, der Slowakei und Ungarn.');
m('pl', 'architektur', 'f', 'm', 'Zeltdächer und Putzhäuser', 'Viele Einfamilienhäuser mit flachem Walm- oder Zeltdach, verputzt in Pastelltönen, oft mit Metallzaun auf gemauertem Sockel.');

// ---------- Tschechien ----------
m('cz', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „CZ“, beginnt mit einer Ziffer', 'Weiß mit EU-Band „CZ“. Das Muster ist Ziffer, Buchstabe, Ziffer, Leerzeichen, vier Ziffern (z. B. 1A2 3456). Der Buchstabe steht für die Region.', { v: EU('CZ', '1A2 3456'), cf: [['sk', 'Slowakei: beginnt mit zwei Buchstaben und hat ein Wappen auf dem Schild.']] });
m('cz', 'poller', 'e', 'm', 'Weißer Poller mit schwarzer Kappe und orangem Reflektor', 'Der tschechische Leitpfosten ist weiß, oben schwarz, mit einem orangen Reflektor in der schwarzen Kappe.', { v: bol('#f4f4f4', ORA, { cap: K, shape: 'eckig' }), cf: [['sk', 'Slowakei: sehr ähnliche Poller.']] });
m('cz', 'markierungen', 'e', 's', 'Weiße Linien', 'Mittel- und Randlinien sind weiß.', { v: WHITE_LINES });
m('cz', 'schilder', 'e', 's', 'Weiße Warnschilder', 'Warndreiecke weiß mit rotem Rand.', { v: sign('dreieck', W, RED), cf: [['pl', 'Polen: gelber Grund.']] });
m('cz', 'wegweiser', 'f', 'm', 'Blaue Wegweiser, grün auf Autobahnen', 'Normale Wegweiser sind blau mit weißer Schrift, Autobahnen (dálnice) grün.', { cf: [['ch', 'Schweiz und Italien: dieselbe Farbaufteilung blau/grün.']] });
m('cz', 'sprache', 'e', 's', '„ř“ und „ů“ gibt es nur auf Tschechisch', 'Tschechisch hat ř und ů, beides kommt im Slowakischen nicht vor. Häufig: „ulice“, „náměstí“ (Platz), „obec“ (Gemeinde).', { mn: 'Kringel auf dem u = Tschechien.', cf: [['sk', 'Slowakisch: ä, ô, ľ, ĺ, ŕ statt ř und ů.']] });
m('cz', 'masten', 'f', 'm', 'Betonmasten mit Löchern', 'Wie in Polen und der Slowakei: schlanke Betonmasten mit Löchern.');

// ---------- Slowakei ----------
m('sk', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „SK“ mit Wappen', 'Weiß mit EU-Band „SK“. Zwischen den zwei Buchstaben des Bezirks und der Nummer steht das kleine slowakische Wappen (rotes Feld, weißes Doppelkreuz).', { v: EU('SK', 'BA 123AB'), cf: [['cz', 'Tschechien: kein Wappen, beginnt mit Ziffer.']] });
m('sk', 'markierungen', 'e', 's', 'Weiße Linien', 'Mittel- und Randlinien sind weiß.', { v: WHITE_LINES });
m('sk', 'sprache', 'e', 's', '„ä“, „ô“, „ľ“: Slowakisch', 'Slowakisch hat ä, ô, ľ, ĺ und ŕ, die es im Tschechischen nicht gibt. Häufig: „ulica“, „obec“.', { cf: [['cz', 'Tschechisch: ř und ů.']] });
m('sk', 'poller', 'f', 'u', 'Poller ähnlich wie in Tschechien', 'Weiße Leitpfosten mit dunkler Kappe; die Unterschiede zu Tschechien sind gering.', { cf: [['cz', 'Tschechien: weiß, schwarze Kappe, oranger Reflektor.']] });
m('sk', 'landschaft', 'f', 'm', 'Hohe Tatra und Hügelland', 'Im Norden Gebirge (Tatra), im Süden flaches Ackerland an der Grenze zu Ungarn, wo Ortsschilder oft zweisprachig Slowakisch/Ungarisch sind.');

// ---------- Ungarn ----------
m('hu', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „H“', 'Weiß mit EU-Band „H“. Ältere Schilder: drei Buchstaben, drei Ziffern (ABC-123). Seit 2022 vier Buchstaben und drei Ziffern (AA BB-123) mit kleinem Wappen.', { v: EU('H', 'AA BB-123') });
m('hu', 'markierungen', 'e', 's', 'Weiße Linien', 'Mittel- und Randlinien weiß.', { v: WHITE_LINES });
m('hu', 'sprache', 'e', 's', '„ő“ und „ű“: Ungarisch', 'Die Doppel-Akzente ő und ű gibt es nur im Ungarischen. Häufig: „utca“ (Straße), „út“ (Weg), viele Wörter mit „sz“, „gy“, „cs“.', { mn: 'Zwei Striche auf dem o = Ungarn.' });
m('hu', 'masten', 'f', 'm', 'Betonmasten mit Löchern', 'Betonmasten mit regelmäßigen Löchern sind sehr verbreitet.');
m('hu', 'landschaft', 'e', 'm', 'Flache Tiefebene', 'Große Teile sind flach (Große Ungarische Tiefebene) mit weiten Feldern und Alleen.');

// ---------- Österreich ----------
m('at', 'kennzeichen', 'e', 's', 'Rot-weiß-roter Rand', 'Weiß mit EU-Band „A“ und je einem roten Streifen oben und unten. Zwischen Bezirkskürzel und Nummer sitzt das Landeswappen.', { mn: 'Die Flagge liegt als Rahmen ums Schild.', v: EU('A', 'W 12345A'), cf: [['de', 'Deutschland: keine roten Streifen, runde Plaketten.']] });
m('at', 'markierungen', 'e', 's', 'Weiße Linien', 'Mittel- und Randlinien weiß.', { v: WHITE_LINES });
m('at', 'sprache', 'e', 's', 'Deutsch mit ß, „Gasse“ sehr häufig', 'Österreich schreibt wie Deutschland „Straße“ mit ß. Typisch österreichisch: „Gasse“ als Straßenname, „Bundesstraße B 1“, „Gemeinde“, „Ortsteil“.', { cf: [['ch', 'Schweiz: kein ß.'], ['de', 'Deutschland: dieselbe Schreibweise, gelbe Wegweiser.']] });
m('at', 'wegweiser', 'f', 'm', 'Blaue Wegweiser, Autobahn grün', 'Wegweiser auf Bundesstraßen sind meist blau, auf Autobahnen grün.', { cf: [['de', 'Deutschland: gelb, Autobahn blau.']] });
m('at', 'poller', 'f', 'u', 'Leitpfosten mit schwarzem Band', 'Weißer Leitpfosten mit schwarzem Band ähnlich wie in Deutschland; die Unterscheidung allein über den Poller ist schwierig.', { cf: [['de', 'Deutschland: fast gleich.']] });
m('at', 'landschaft', 'e', 's', 'Alpen und Almen', 'Im Westen und Süden Hochgebirge mit Almen und Holzbalkonen, im Osten flaches bis hügeliges Land mit Weinbau.');

// ---------- Schweiz ----------
m('ch', 'kennzeichen', 'e', 's', 'Kein EU-Band, Kantonskürzel', 'Weiß ohne EU-Band. Vorn kleines Schild, hinten mit Schweizer Wappen und Kantonswappen. Beginnt mit dem Kanton, z. B. ZH, BE, GE.', { mn: 'Nicht in der EU, also kein blaues Band.', v: plate(W, K, null, null, 'ZH 123456') });
m('ch', 'markierungen', 'e', 's', 'Weiße Linien', 'Weiße Mittel- und Randlinien.', { v: WHITE_LINES });
m('ch', 'wegweiser', 'e', 's', 'Blaue Wegweiser, Autobahn grün', 'Hauptstraßen blau, Autobahnen grün, Nebenstraßen weiß. Gelbe Wanderwegweiser sind überall.', { cf: [['it', 'Italien: gleiche Farben, aber italienische Ortsnamen.'], ['cz', 'Tschechien: ebenfalls blau/grün.']] });
m('ch', 'sprache', 'e', 's', '„Strasse“ ohne ß', 'Die Schweiz schreibt Deutsch ohne ß. Viersprachig: im Westen Französisch, im Tessin Italienisch, in Graubünden auch Rätoromanisch.', { mn: 'Kein ß in der Schweiz.', cf: [['de', 'Deutschland: „Straße“.'], ['at', 'Österreich: „Straße“.']] });
m('ch', 'landschaft', 'e', 's', 'Sehr gepflegte Alpen und Mittelland', 'Saubere Straßen, Chalets, Kühe, Seen; außerhalb der Alpen hügeliges Mittelland mit Einzelhöfen.');

// ---------- Liechtenstein ----------
m('li', 'kennzeichen', 'e', 's', 'Schwarzes Kennzeichen „FL“', 'Schwarzer Grund mit weißer Schrift, beginnt mit „FL“ und dem Landeswappen.', { mn: 'Schwarz ist in Europa sonst nicht üblich.', v: plate(K, W, null, null, 'FL 12345') });
m('li', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Mittel- und Randlinien, wie in der Schweiz.', { v: WHITE_LINES });
m('li', 'sprache', 'e', 's', 'Deutsch ohne ß', 'Wie in der Schweiz wird „ss“ statt ß geschrieben. Das Land liegt im Rheintal zwischen Schweiz und Österreich.', { cf: [['ch', 'Schweiz: kaum zu unterscheiden außer am Kennzeichen.']] });

// ---------- Niederlande ----------
m('nl', 'kennzeichen', 'e', 's', 'Gelbes Kennzeichen „NL“', 'Vorn und hinten gelb mit EU-Band „NL“ und Bindestrichen (z. B. AB-123-C).', { mn: 'Gelb vorn und hinten: Niederlande oder Luxemburg.', v: plate(Y, K, 'eu', 'NL', 'AB-123-C'), cf: [['lu', 'Luxemburg: auch gelb, Band „L“, kürzere Nummer.'], ['gb', 'Großbritannien: nur hinten gelb.']] });
m('nl', 'markierungen', 'e', 's', 'Weiße Haifischzähne und gestrichelte Ränder', 'Weiße Linien. Schmale Straßen haben oft keine Mittellinie, dafür gestrichelte Randlinien. Vorfahrt wird mit weißen Dreiecken („Haifischzähnen“) markiert.', { v: mark(W, 'keine', W, 'gestrichelt') });
m('nl', 'strassen', 'e', 's', 'Rote Radwege', 'Radwege sind mit rotem Asphalt belegt, getrennt von der Fahrbahn. Viele Straßen aus Klinker.', { mn: 'Roter Radweg = Niederlande.' });
m('nl', 'landschaft', 'e', 's', 'Flach, Kanäle, Deiche', 'Völlig flach, Wassergräben neben den Feldern, Deiche, Windmühlen, Reihen von Pappeln.');
m('nl', 'architektur', 'e', 's', 'Backsteinhäuser mit großen Fenstern', 'Dunkler Backstein, große Fenster ohne Vorhänge, Reihenhäuser.');
m('nl', 'masten', 'f', 'm', 'Kaum Strommasten', 'Stromleitungen liegen fast überall unter der Erde.', { cf: [['be', 'Belgien: Betonmasten sind dagegen sichtbar.']] });
m('nl', 'sprache', 'e', 's', '„ij“, „straat“, „weg“', 'Niederländisch: „ij“ als Buchstabenpaar, viele Doppelvokale (aa, ee, oo). Häufig: „straat“, „weg“, „laan“, „dorp“.', { cf: [['be', 'Belgien (Flandern) spricht auch Niederländisch.']] });
m('nl', 'wegweiser', 'f', 's', 'Blaue Wegweiser', 'Wegweiser auf allen Straßen sind blau mit weißer Schrift; Radwegweiser weiß mit roter Schrift.');

// ---------- Belgien ----------
m('be', 'kennzeichen', 'e', 's', 'Rote Schrift auf Weiß', 'Weiß mit roter Schrift und rotem Rand, EU-Band „B“. Format 1-ABC-123.', { mn: 'Belgien schreibt rot.', v: plate(W, '#c4161c', 'eu', 'B', '1-ABC-123') });
m('be', 'markierungen', 'e', 's', 'Weiße Linien', 'Weiße Mittel- und Randlinien.', { v: WHITE_LINES });
m('be', 'strassen', 'f', 'm', 'Betonplatten-Straßen', 'Viele Landstraßen sind aus grauen Betonplatten mit Querfugen, oft in schlechtem Zustand.');
m('be', 'architektur', 'f', 'm', 'Jedes Haus anders', 'Backsteinhäuser in sehr unterschiedlichen Stilen direkt nebeneinander, oft schmal und mit Garagentor.');
m('be', 'sprache', 'e', 's', 'Niederländisch im Norden, Französisch im Süden', 'Flandern spricht Niederländisch, Wallonien Französisch, ganz im Osten Deutsch. Brüssel ist zweisprachig beschriftet.');

// ---------- Luxemburg ----------
m('lu', 'kennzeichen', 'e', 's', 'Gelbes Kennzeichen „L“', 'Gelb mit EU-Band „L“, kurze Nummer aus zwei Buchstaben und vier Ziffern.', { v: plate(Y, K, 'eu', 'L', 'AB 1234'), cf: [['nl', 'Niederlande: auch gelb, Band „NL“, mit Bindestrichen.']] });
m('lu', 'markierungen', 'e', 's', 'Weiße Linien', 'Weiße Mittel- und Randlinien.', { v: WHITE_LINES });
m('lu', 'sprache', 'e', 's', 'Französische Schilder, luxemburgische Ortsnamen', 'Straßenschilder meist Französisch („rue“, „route“), Ortsschilder zusätzlich auf Luxemburgisch.');

// ---------- Frankreich ----------
m('fr', 'kennzeichen', 'e', 's', 'Blaue Bänder links und rechts', 'Weiß, links EU-Band „F“, rechts ein blaues Band mit Regionslogo und Département-Nummer. Format AB-123-CD.', { mn: 'Zwei blaue Ränder: Frankreich oder Italien.', v: EU('F', 'AB-123-CD'), cf: [['it', 'Italien: rechts auch blau, aber Format AB 123CD ohne Bindestriche.']] });
m('fr', 'markierungen', 'f', 'm', 'Weiß, Randlinien gestrichelt', 'Alle Linien weiß. Auf Landstraßen sind die Randlinien oft lang gestrichelt.', { v: mark(W, 'gestrichelt', W, 'gestrichelt') });
m('fr', 'wegweiser', 'f', 's', 'Grüne und weiße Wegweiser', 'Fernziele grün mit weißer Schrift, lokale Ziele weiß mit schwarzer Schrift, Autobahn blau. Straßennummern: N = rot, D = gelb.');
m('fr', 'sprache', 'e', 's', 'Französisch: „rue“, „route“, „é è ê ç“', 'Viele Akzente, „rue“, „route“, „place“, „boulangerie“, „tabac“.', { cf: [['be', 'Belgien (Wallonien): auch Französisch.']] });
m('fr', 'schilder', 'f', 'm', 'Ortsschild weiß mit rotem Rand', 'Ortseingangsschilder sind weiß mit rotem Rand und schwarzer Schrift.');

// ---------- Monaco ----------
m('mc', 'kennzeichen', 'f', 'm', 'Kurzes weißes Kennzeichen mit Wappen', 'Monegassische Kennzeichen sind weiß mit blauer Schrift und kurzer Nummer. Viele Autos tragen aber französische Kennzeichen.', { v: plate(W, BLU, null, null, 'A123') });
m('mc', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien, sehr städtisch.', { v: WHITE_LINES });
m('mc', 'sprache', 'e', 's', 'Französisch, Stadtstaat am Meer', 'Alles Französisch. Hochhäuser direkt an steilen Hängen über dem Mittelmeer.', { cf: [['fr', 'Frankreich: Côte d’Azur sieht fast gleich aus.']] });

// ---------- Italien ----------
m('it', 'kennzeichen', 'e', 's', 'Blaue Bänder links und rechts', 'Weiß, links EU-Band „I“, rechts blaues Band mit Jahreszahl und Provinzkürzel. Format AB 123CD.', { v: EU('I', 'AB 123CD'), cf: [['fr', 'Frankreich: Bindestriche zwischen den Gruppen.']] });
m('it', 'markierungen', 'e', 's', 'Weiße Linien', 'Mittel- und Randlinien weiß, Ränder durchgezogen.', { v: WHITE_LINES });
m('it', 'wegweiser', 'e', 's', 'Blaue Wegweiser, Autobahn grün', 'Normale Straßen blau, Autostrada grün, innerorts weiß.', { cf: [['ch', 'Schweiz: gleiche Farben.']] });
m('it', 'sprache', 'e', 's', 'Italienisch: „Via“, „Piazza“', 'Straßen heißen „Via“, Plätze „Piazza“. Wörter enden oft auf Vokal.', { cf: [['sm', 'San Marino: auch Italienisch.'], ['ch', 'Tessin (Schweiz): Italienisch, aber Schweizer Kennzeichen.']] });
m('it', 'architektur', 'e', 's', 'Ziegeldächer und Putz in Ocker', 'Terrakotta-Dächer, Häuser in Ocker, Gelb und Rosa, Fensterläden. In der Toskana Zypressenalleen.');

// ---------- San Marino ----------
m('sm', 'kennzeichen', 'f', 'm', 'Kennzeichen mit Wappen, „RSM“', 'Weiß mit blauer Schrift und dem Wappen San Marinos.', { v: plate(W, BLU, null, null, 'A1234') });
m('sm', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien wie in Italien.', { v: WHITE_LINES });
m('sm', 'sprache', 'e', 's', 'Italienisch, Berg mit Festung', 'Italienisch; der Monte Titano mit Festungstürmen prägt die Landschaft.', { cf: [['it', 'Italien: italienische Kennzeichen.']] });

// ---------- Vatikanstadt ----------
m('va', 'sonstiges', 'e', 's', 'Nur Fußaufnahmen', 'Street View gibt es nur zu Fuß bzw. per Trekker (Petersplatz, Museen, Gärten).');
m('va', 'kennzeichen', 'p', 'm', 'Kennzeichen „SCV“', 'Vatikanische Autos tragen „SCV“ in roter Schrift.', { v: plate(W, RED, null, null, 'SCV 123') });

// ---------- Spanien ----------
m('es', 'kennzeichen', 'e', 's', 'Vier Ziffern, drei Buchstaben', 'Weiß mit EU-Band „E“. Format 1234 ABC; Vokale kommen nicht vor.', { v: EU('E', '1234 BCD') });
m('es', 'markierungen', 'e', 's', 'Weiße Linien', 'Weiße Mittel- und Randlinien. Gelbe Linien nur am Bordstein für Parkverbote.', { v: WHITE_LINES });
m('es', 'sprache', 'e', 's', '„ñ“ und „Calle“', 'Spanisch mit ñ, „Calle“, „Avenida“, „Carretera“. In Katalonien, Galicien und im Baskenland zweisprachige Schilder.', { cf: [['pt', 'Portugal: „Rua“, ã und õ.']] });
m('es', 'landschaft', 'e', 'm', 'Trocken, Olivenhaine, rötlicher Boden', 'Im Inneren trockene Hochebenen, Olivenhaine im Süden, grüner Norden (Galicien, Asturien).');
m('es', 'wegweiser', 'f', 'm', 'Blaue Autovía, weiße Nebenstraßen', 'Autobahnen und Autovías blau, Nationalstraßen oft weiß mit schwarzer Schrift.');

// ---------- Andorra ----------
m('ad', 'kennzeichen', 'p', 'u', 'Kennzeichen mit Wappen', 'Andorranische Kennzeichen tragen das Landeswappen; spanische und französische Autos sind häufig.');
m('ad', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien, Straßen in engen Tälern.', { v: WHITE_LINES });
m('ad', 'sprache', 'e', 's', 'Katalanisch in den Pyrenäen', 'Amtssprache Katalanisch („carrer“, „l·l“). Steile Täler, Skiorte, Duty-free-Läden.', { cf: [['es', 'Katalonien in Spanien: ebenfalls Katalanisch.']] });

// ---------- Portugal ----------
m('pt', 'kennzeichen', 'e', 's', 'Gelbes Band rechts', 'Weiß mit EU-Band „P“ links und einem gelben Band rechts (Jahr und Monat). Format AA-12-BB.', { mn: 'Gelber Streifen rechts = Portugal.', v: EU('P', 'AA-12-BB') });
m('pt', 'markierungen', 'e', 's', 'Weiße Linien', 'Weiße Mittel- und Randlinien.', { v: WHITE_LINES });
m('pt', 'sprache', 'e', 's', '„Rua“, „ã“ und „õ“', 'Portugiesisch: „Rua“, „Avenida“, Endungen auf -ção, Tilde auf ã und õ.', { cf: [['es', 'Spanien: „Calle“, ñ.'], ['br', 'Brasilien: ebenfalls Portugiesisch.']] });
m('pt', 'vegetation', 'f', 'm', 'Eukalyptus', 'Viel Eukalyptus und Kiefern im Norden und in der Mitte, Korkeichen im Süden.');
m('pt', 'strassen', 'f', 'm', 'Pflastermosaik', 'Gehwege aus kleinen weißen und schwarzen Pflastersteinen (calçada portuguesa).');

// ---------- Gibraltar ----------
m('gi', 'kennzeichen', 'p', 'u', 'Kennzeichen mit „G“', 'Gibraltarische Kennzeichen beginnen mit „G“; spanische Autos sind häufig.');
m('gi', 'markierungen', 'e', 'm', 'Weiße Linien, Rechtsverkehr', 'Weiße Linien. Anders als in Großbritannien wird rechts gefahren.', { v: WHITE_LINES });
m('gi', 'sprache', 'e', 's', 'Englisch am Felsen', 'Englische Schilder, britische Telefonzellen und der große Kalkfelsen.', { cf: [['gb', 'Großbritannien: Linksverkehr.']] });

// ---------- Malta ----------
m('mt', 'kennzeichen', 'e', 'm', 'EU-Kennzeichen „M“', 'Weiß mit EU-Band „M“, drei Buchstaben und drei Ziffern.', { v: EU('M', 'ABC 123') });
m('mt', 'markierungen', 'e', 'm', 'Weiße Linien, Linksverkehr', 'Weiße Linien, gefahren wird links.', { v: WHITE_LINES });
m('mt', 'sprache', 'e', 's', '„ħ“, „ġ“, „ż“: Maltesisch', 'Maltesisch nutzt ħ, ġ, ċ und ż; „Triq“ heißt Straße. Daneben Englisch.', { mn: 'Triq = Straße = Malta.' });
m('mt', 'architektur', 'e', 's', 'Kalkstein und bunte Holzbalkone', 'Fast alles aus hellem, gelblichem Kalkstein, mit bunten geschlossenen Holzbalkonen.');

// ---------- Griechenland ----------
m('gr', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „GR“', 'Weiß mit EU-Band „GR“, drei Buchstaben und vier Ziffern. Nur griechische Buchstaben, die wie lateinische aussehen (A, B, E, H, K, M, N, P, T, X …).', { v: EU('GR', 'ABE-1234') });
m('gr', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien, Ränder oft durchgezogen.', { v: WHITE_LINES });
m('gr', 'schilder', 'e', 's', 'Gelbe Warnschilder', 'Warndreiecke mit gelbem Grund und rotem Rand.', { v: sign('dreieck', Y, RED) });
m('gr', 'sprache', 'e', 's', 'Griechisches Alphabet', 'Schilder in griechischer Schrift, Wegweiser meist mit lateinischer Umschrift darunter.');
m('gr', 'wegweiser', 'f', 'm', 'Blaue Wegweiser zweizeilig', 'Blaue Wegweiser, griechisch und darunter in Latein; Autobahnen grün.');
m('gr', 'vegetation', 'e', 's', 'Olivenbäume und Macchia', 'Trocken, Olivenhaine, Zypressen, karge Hügel; kleine Kapellen am Straßenrand.');

// ---------- Albanien ----------
m('al', 'kennzeichen', 'e', 'm', 'EU-ähnliches Kennzeichen „AL“', 'Weiß mit blauem Band „AL“ links, Format AA 123 BB.', { v: EU('AL', 'AA 123 BB') });
m('al', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien, oft verblasst.', { v: WHITE_LINES });
m('al', 'sprache', 'e', 's', '„ë“ und „ç“: Albanisch', 'Albanisch nutzt viel ë und ç. Häufig: „Rruga“ (Straße), „Bashkia“ (Gemeinde).', { mn: 'Rruga mit Doppel-R = Albanien.' });
m('al', 'sonstiges', 'f', 's', 'Bunker und alte Mercedes', 'Kleine Betonbunker in der Landschaft und auffallend viele ältere Mercedes-Benz.');

// ---------- Nordmazedonien ----------
m('mk', 'kennzeichen', 'f', 'm', 'Blaues Band „NMK“', 'Weiß mit blauem Band „NMK“, beginnt mit dem Städtekürzel (z. B. SK für Skopje).', { v: EU('NMK', 'SK 1234 AB') });
m('mk', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('mk', 'sprache', 'f', 's', 'Kyrillisch mit „ѓ“, „ќ“, „ѕ“', 'Mazedonisch hat die Buchstaben ѓ, ќ und ѕ, die es im Serbischen und Bulgarischen nicht gibt. Viele Schilder zweisprachig in Latein.', { cf: [['bg', 'Bulgarisch: viele ъ, kein ѓ/ќ.'], ['rs', 'Serbisch: ђ und ћ.']] });

// ---------- Bulgarien ----------
m('bg', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „BG“', 'Weiß mit EU-Band „BG“, beginnt mit dem Regionskürzel (z. B. CA/C für Sofia).', { v: EU('BG', 'CA 1234 AB') });
m('bg', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('bg', 'sprache', 'f', 's', 'Kyrillisch mit vielen „ъ“', 'Bulgarisch nutzt ъ sehr oft mitten im Wort, kennt aber kein ы und э.', { mn: 'ъ mitten im Wort = Bulgarien.', cf: [['ru', 'Russisch: ы und э.'], ['mk', 'Mazedonisch: ѓ und ќ.']] });

// ---------- Rumänien ----------
m('ro', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „RO“ mit Kreiskürzel', 'Weiß mit EU-Band „RO“. Format: Kreis (z. B. B, CJ), zwei Ziffern, drei Buchstaben.', { v: EU('RO', 'CJ 12 ABC') });
m('ro', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('ro', 'sprache', 'e', 's', '„ș“, „ț“, „ă“: Rumänisch', 'Rumänisch mit ș, ț, ă, â, î. Häufig: „Strada“, „Primăria“ (Rathaus).');
m('ro', 'masten', 'f', 'm', 'Betonmasten mit Löchern', 'Betonmasten mit Löchern, oft mit Straßenlampe daran.');

// ---------- Serbien ----------
m('rs', 'kennzeichen', 'f', 'm', 'Blaues Band „SRB“ mit Wappen', 'Weiß mit blauem Band „SRB“, Städtekürzel, Wappen, dann Nummer.', { v: EU('SRB', 'BG 123-AB') });
m('rs', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('rs', 'sprache', 'f', 's', 'Kyrillisch mit „ђ“ und „ћ“', 'Serbisch wird kyrillisch und lateinisch geschrieben. ђ, ћ, љ, њ, џ, ј sind typisch.', { cf: [['mk', 'Mazedonisch: ѓ und ќ statt ђ und ћ.'], ['me', 'Montenegro: meist Latein.']] });

// ---------- Montenegro ----------
m('me', 'kennzeichen', 'f', 'm', 'Blaues Band „MNE“', 'Weiß mit blauem Band „MNE“, Städtekürzel und Wappen.', { v: EU('MNE', 'PG AB123') });
m('me', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('me', 'sprache', 'f', 'm', 'Latein mit č, ć, š, ž', 'Montenegrinisch meist in Lateinschrift, teils kyrillisch. Steile Küste und Berge.');

// ---------- Bosnien und Herzegowina ----------
m('ba', 'kennzeichen', 'p', 'u', 'Blaues Band „BIH“', 'Weiß mit blauem Band „BIH“; nur Buchstaben, die kyrillisch und lateinisch gleich aussehen.');
m('ba', 'sprache', 'f', 'm', 'Latein und Kyrillisch gemischt', 'Bosnisch, Kroatisch und Serbisch; Schilder je nach Landesteil in Latein oder Kyrillisch.');
m('ba', 'sonstiges', 'p', 'u', 'Abdeckung unsicher', 'Ob und wo es offizielle Abdeckung gibt, ist hier nicht sicher geprüft.');

// ---------- Kroatien ----------
m('hr', 'kennzeichen', 'e', 's', 'Schachbrett-Wappen auf dem Kennzeichen', 'Weiß mit EU-Band „HR“. Zwischen Städtekürzel und Nummer steht das rot-weiße Schachbrett-Wappen.', { mn: 'Schachbrett = Kroatien.', v: EU('HR', 'ZG 123-AB') });
m('hr', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('hr', 'sprache', 'e', 's', 'Kroatisch: č, ć, đ', 'Kroatisch in Lateinschrift. „ulica“, „trg“ (Platz). Häufig Karstlandschaft an der Küste.', { cf: [['si', 'Slowenisch: kein ć und đ.']] });

// ---------- Slowenien ----------
m('si', 'kennzeichen', 'f', 'u', 'EU-Kennzeichen „SLO“ mit Stadtwappen', 'Weiß mit EU-Band „SLO“, Städtekürzel (z. B. LJ) und kleinem Wappen.', { v: EU('SLO', 'LJ AB-123') });
m('si', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('si', 'sprache', 'f', 's', 'Slowenisch: nur č, š, ž', 'Slowenisch hat č, š und ž, aber kein ć und đ. „ulica“, „cesta“.', { cf: [['hr', 'Kroatisch: auch ć und đ.']] });

// ---------- Großbritannien ----------
m('gb', 'kennzeichen', 'e', 's', 'Vorn weiß, hinten gelb', 'Vorn weiß, hinten gelb, Format AB12 CDE. Das Länderband ist freiwillig.', { mn: 'Gelber Rücken = Großbritannien (und Kanalinseln/Isle of Man).', v: plate(W, K, null, null, 'AB12 CDE', { rearBg: Y }), cf: [['nl', 'Niederlande: vorn und hinten gelb.'], ['ie', 'Irland: weiß, Format mit Jahreszahl.']] });
m('gb', 'markierungen', 'e', 's', 'Weiße Mitte, gelbe Parkverbotslinien', 'Mittellinien weiß, am Rand oft eine oder zwei gelbe Linien (Parkverbot). Linksverkehr.', { v: mark(W, 'gestrichelt', '#f2c200', 'doppelt') });
m('gb', 'chevrons', 'e', 's', 'Schwarz-weiße Chevrons', 'Kurventafeln mit weißen Pfeilen auf Schwarz oder schwarzen auf Weiß.', { v: chev(K, W) });
m('gb', 'wegweiser', 'f', 's', 'Grün mit gelben Nummern', 'Hauptrouten grün mit gelben Straßennummern, Nebenstraßen weiß mit schwarzem Rand, Autobahn blau.');
m('gb', 'sprache', 'e', 's', 'Englisch, in Wales zweisprachig', 'Englisch. In Wales stehen walisische Namen mit vielen „ll“ und „w“, in Schottland teils Gälisch.');
m('gb', 'strassen', 'e', 's', 'Hecken und Steinmauern', 'Schmale Landstraßen zwischen hohen Hecken oder Trockenmauern.');

// ---------- Irland ----------
m('ie', 'kennzeichen', 'e', 's', 'Jahr, Grafschaft, Nummer', 'Weiß mit EU-Band „IRL“. Format Jahr – Grafschaft – Nummer (z. B. 191-D-12345). Darüber steht der Grafschaftsname auf Irisch.', { v: EU('IRL', '191-D-1234') });
m('ie', 'markierungen', 'e', 's', 'Gelbe Randlinien', 'Mittellinie weiß, die Randlinien auf Landstraßen sind gelb, oft gestrichelt.', { mn: 'Gelber Rand = Irland.', v: mark(W, 'gestrichelt', '#f2c200', 'gestrichelt'), cf: [['gb', 'Großbritannien: weiße Randlinien.']] });
m('ie', 'schilder', 'e', 's', 'Gelbe Warn-Rauten', 'Warnschilder sind gelbe Rauten mit schwarzem Rand wie in Amerika.', { v: sign('raute', Y, K), cf: [['gb', 'Großbritannien: rote Dreiecke.']] });
m('ie', 'wegweiser', 'e', 's', 'Zweisprachig, Irisch kursiv', 'Wegweiser zeigen Irisch (kursiv) über Englisch. Geschwindigkeit in km/h.', { cf: [['gb', 'Nordirland: nur Englisch, Meilen.']] });
m('ie', 'sprache', 'e', 's', 'Englisch und Irisch', 'Irisch mit Akzenten (á, é, í, ó, ú), z. B. „Baile Átha Cliath“. Linksverkehr.');

// ---------- Isle of Man ----------
m('im', 'kennzeichen', 'f', 'm', 'Britisches Format mit „MN“ oder „MAN“', 'Vorn weiß, hinten gelb wie in Großbritannien, aber mit „MN“ oder „MAN“ in der Nummer.', { v: plate(W, K, null, null, 'MAN 123', { rearBg: Y }) });
m('im', 'markierungen', 'e', 'm', 'Weiße Linien, Linksverkehr', 'Weiße Mittellinien, Linksverkehr.', { v: WHITE_LINES });
m('im', 'sprache', 'f', 'm', 'Manx-Namen auf Schildern', 'Englisch, Ortsnamen auch auf Manx.');

// ---------- Jersey ----------
m('je', 'kennzeichen', 'f', 'm', '„J“ plus Nummer', 'Kennzeichen beginnen mit „J“ und einer Zahl, hinten gelb.', { v: plate(W, K, null, null, 'J 12345', { rearBg: Y }) });
m('je', 'markierungen', 'e', 'm', 'Weiß und gelb, Linksverkehr', 'Britische Markierungen, Linksverkehr.', { v: mark(W, 'gestrichelt', '#f2c200', 'durchgezogen') });
m('je', 'sprache', 'f', 's', 'Französische Straßennamen', 'Englisch, aber viele Straßen heißen „Rue de …“ oder „La …“.', { cf: [['gb', 'Großbritannien: englische Straßennamen.']] });

// ---------- Dänemark ----------
m('dk', 'kennzeichen', 'e', 's', 'Roter Rand', 'Weiß mit rotem Rand und EU-Band „DK“, Format AB 12 345.', { mn: 'Roter Rahmen wie die Flagge.', v: EU('DK', 'AB 12 345') });
m('dk', 'markierungen', 'e', 's', 'Weiße Linien', 'Weiße Mittel- und Randlinien.', { v: WHITE_LINES, cf: [['no', 'Norwegen: gelbe Mittellinie.']] });
m('dk', 'sprache', 'e', 's', 'Dänisch: „vej“, æ, ø, å', 'Straßen heißen „vej“ oder „gade“.', { cf: [['no', 'Norwegisch: „vei“ oder „veg“.'], ['se', 'Schwedisch: ä und ö statt æ und ø.']] });
m('dk', 'landschaft', 'e', 's', 'Flach, Felder, Backstein', 'Flaches Ackerland, Backsteinhöfe in Rot und Gelb, Windräder.');

// ---------- Norwegen ----------
m('no', 'kennzeichen', 'e', 'm', 'Weiß, zwei Buchstaben, fünf Ziffern', 'Weiß mit Flagge und „N“ links (kein EU-Band), Format AB 12345.', { v: plate(W, K, '#ba0c2f', 'N', 'AB 12345') });
m('no', 'markierungen', 'e', 's', 'Gelbe Mittellinie', 'Mittellinie gelb, Ränder weiß.', { mn: 'Gelb in der Mitte: Norwegen oder Finnland.', v: mark('#f2c200', 'gestrichelt', W, 'durchgezogen'), cf: [['fi', 'Finnland: auch gelbe Mittellinie.'], ['se', 'Schweden: weiß.']] });
m('no', 'poller', 'f', 'm', 'Schwarzer Poller mit gelbem Reflektor', 'Schwarze Leitpfosten mit gelbem Reflektor.', { v: bol('#1c1c1c', '#f2c200', { shape: 'eckig' }) });
m('no', 'schilder', 'e', 's', 'Gelbe Warnschilder', 'Warndreiecke gelb mit rotem Rand.', { v: sign('dreieck', Y, RED) });
m('no', 'sprache', 'e', 's', 'Norwegisch: „vei“/„veg“, æ, ø', 'Straßen heißen „vei“, „veg“ oder „gate“.', { cf: [['dk', 'Dänisch: „vej“.']] });
m('no', 'landschaft', 'e', 's', 'Fjorde und Holzhäuser', 'Steile Fjorde, Holzhäuser in Rot, Weiß und Gelb.');

// ---------- Schweden ----------
m('se', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „S“', 'Weiß mit EU-Band „S“, drei Buchstaben und drei Zeichen (ABC 123 oder ABC 12D).', { v: EU('S', 'ABC 12D') });
m('se', 'markierungen', 'e', 's', 'Weiße Linien', 'Alle Linien weiß.', { v: WHITE_LINES, cf: [['no', 'Norwegen: gelbe Mitte.'], ['fi', 'Finnland: gelbe Mitte.']] });
m('se', 'schilder', 'e', 's', 'Gelbe Warnschilder', 'Warndreiecke gelb mit rotem Rand.', { v: sign('dreieck', Y, RED) });
m('se', 'sprache', 'e', 's', 'Schwedisch: „väg“, „gatan“, å, ä, ö', 'Schwedisch mit å, ä, ö. Häufig: „gatan“, „vägen“.', { cf: [['fi', 'Finnland: an der Küste auch Schwedisch, sonst Finnisch.']] });
m('se', 'architektur', 'e', 's', 'Falunrote Holzhäuser', 'Rote Holzhäuser mit weißen Ecken.');
m('se', 'poller', 'f', 'u', 'Schwarzer Poller', 'Schwarze Leitpfosten mit weißem Reflektor; Details hier nicht sicher geprüft.');

// ---------- Finnland ----------
m('fi', 'kennzeichen', 'e', 's', 'EU-Kennzeichen „FIN“', 'Weiß mit EU-Band „FIN“, Format ABC-123.', { v: EU('FIN', 'ABC-123') });
m('fi', 'markierungen', 'e', 's', 'Gelbe Mittellinie', 'Mittellinie gelb, Ränder weiß.', { v: mark('#f2c200', 'gestrichelt', W, 'durchgezogen'), cf: [['no', 'Norwegen: auch gelbe Mitte.']] });
m('fi', 'schilder', 'e', 's', 'Gelbe Warnschilder', 'Warndreiecke gelb mit rotem Rand.', { v: sign('dreieck', Y, RED) });
m('fi', 'sprache', 'e', 's', 'Doppelbuchstaben: „aa“, „ää“, „kk“', 'Finnisch hat viele Doppelvokale und -konsonanten, „katu“ (Straße), „tie“ (Weg).', { mn: 'Viele ä und Doppelbuchstaben = Finnland.', cf: [['ee', 'Estnisch: ähnlich, aber mit õ.']] });
m('fi', 'landschaft', 'e', 's', 'Birken, Kiefern, Seen', 'Flach, Wälder aus Birken und Kiefern, viele Seen.');

// ---------- Island ----------
m('is', 'sprache', 'e', 's', '„þ“ und „ð“: Isländisch', 'Isländisch nutzt þ und ð.', { cf: [['fo', 'Färöisch: ð, aber kein þ.']] });
m('is', 'kennzeichen', 'f', 'u', 'Weiß mit blauer Schrift', 'Weißes Schild mit blauen Zeichen und kleiner Flagge.', { v: plate(W, BLU, null, null, 'AB 123') });
m('is', 'markierungen', 'e', 'u', 'Weiße und gelbe Linien', 'Mittellinien teils gelb, teils weiß; Ränder weiß. Hier nicht sicher geprüft.');
m('is', 'schilder', 'e', 's', 'Gelbe Warnschilder', 'Warndreiecke gelb mit rotem Rand.', { v: sign('dreieck', Y, RED) });
m('is', 'landschaft', 'e', 's', 'Baumlos, Lava, Moos', 'Kaum Bäume, schwarzes Lavagestein, grünes Moos, Schotterstraßen.');

// ---------- Färöer ----------
m('fo', 'sprache', 'e', 's', 'Färöisch: „ð“ ohne „þ“', 'Färöisch hat ð, ø und æ, aber kein þ.', { cf: [['is', 'Isländisch: þ.']] });
m('fo', 'kennzeichen', 'p', 'u', 'Kennzeichen mit Flagge', 'Färöische Kennzeichen tragen die Flagge links.');
m('fo', 'markierungen', 'e', 'u', 'Weiße Linien', 'Weiße Linien, viele einspurige Straßen und Tunnel.');
m('fo', 'landschaft', 'e', 's', 'Steile grüne Hänge, keine Bäume', 'Grün, steil, baumlos, Schafe, Meer überall.');
m('fo', 'google-car', 'p', 's', 'Sheep View', 'Ein Teil der Bilder stammt von Kameras auf Schafen (2016) und Booten.');

// ---------- Estland ----------
m('ee', 'kennzeichen', 'e', 'm', 'EU-Kennzeichen „EST“', 'Weiß mit EU-Band „EST“, drei Ziffern und drei Buchstaben.', { v: EU('EST', '123 ABC') });
m('ee', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('ee', 'sprache', 'e', 's', '„õ“: Estnisch', 'Estnisch hat õ, ä, ö, ü. „tänav“ (Straße), „maantee“ (Landstraße).', { cf: [['fi', 'Finnisch: kein õ.']] });

// ---------- Lettland ----------
m('lv', 'kennzeichen', 'e', 'm', 'EU-Kennzeichen „LV“', 'Weiß mit EU-Band „LV“, zwei Buchstaben, Bindestrich, Zahlen.', { v: EU('LV', 'AB-1234') });
m('lv', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('lv', 'sprache', 'e', 's', 'Striche über Vokalen: ā, ē, ī, ū', 'Lettisch nutzt Längestriche (ā, ē, ī, ū) und ģ, ķ, ļ, ņ. „iela“ (Straße).', { mn: 'iela = Lettland.', cf: [['lt', 'Litauisch: ė, į, ų, „gatvė“.']] });

// ---------- Litauen ----------
m('lt', 'kennzeichen', 'e', 'm', 'EU-Kennzeichen „LT“', 'Weiß mit EU-Band „LT“, drei Buchstaben und drei Ziffern.', { v: EU('LT', 'ABC 123') });
m('lt', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('lt', 'sprache', 'e', 's', '„ė“, „į“, „ų“: Litauisch', 'Litauisch hat ė, į, ų, ą, ę. „gatvė“ (Straße).', { cf: [['lv', 'Lettisch: „iela“.'], ['pl', 'Polnisch: ł.']] });

// ---------- Russland ----------
m('ru', 'kennzeichen', 'e', 's', 'Region in Kasten rechts', 'Weiß, ohne Band links. Rechts ein Kasten mit Regionsnummer und kleiner Flagge „RUS“.', { mn: 'Die Region steht rechts.', v: plate(W, K, null, null, 'A123BC 77') });
m('ru', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien, oft verblasst.', { v: WHITE_LINES });
m('ru', 'sprache', 'e', 's', 'Kyrillisch mit „ы“ und „э“', 'Russisch nutzt ы und э, die im Ukrainischen und Bulgarischen fehlen.', { cf: [['ua', 'Ukrainisch: і, ї, є.'], ['bg', 'Bulgarisch: viele ъ.']] });
m('ru', 'landschaft', 'e', 'm', 'Endlos flach, Birken', 'Weite flache Landschaft mit Birkenwäldern, Holzhäuser mit bunten Fensterrahmen.');

// ---------- Ukraine ----------
m('ua', 'kennzeichen', 'e', 's', 'Blau-gelbes Band „UA“', 'Weiß mit blau-gelbem Flaggenband und „UA“ links.', { v: plate(W, K, '#0057b7', 'UA', 'AA 1234 BB') });
m('ua', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WHITE_LINES });
m('ua', 'sprache', 'e', 's', 'Kyrillisch mit „і“, „ї“, „є“', 'Ukrainisch nutzt і, ї, є, ґ, kein ы und э.', { mn: 'Zwei Punkte auf dem i = Ukraine.', cf: [['ru', 'Russisch: ы und э.']] });
