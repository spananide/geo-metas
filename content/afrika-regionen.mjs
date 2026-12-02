// Welle 4: Afrika und Regionen großer Länder. m(land, kategorie, schwierigkeit e/f/p, verlässlichkeit s/m/u, titel, text, extras)
const WL = mark(W, 'gestrichelt', W, 'durchgezogen');
const WY = mark(W, 'gestrichelt', '#f2c200', 'durchgezogen');
const LEFT = 'Gefahren wird links.';

// ---------- Südafrika ----------
m('za', 'kennzeichen', 'e', 'm', 'Je Provinz anders', 'Muster und Endung je Provinz: GP (Gauteng), CA (Westkap), ZN (KwaZulu-Natal).', { v: plate(W, K, null, null, 'CA 123-456') });
m('za', 'markierungen', 'e', 's', 'Gelbe Randlinien', LEFT + ' Mittellinien weiß, Randlinien gelb; der Seitenstreifen dient zum Ausweichen.', { mn: 'Gelber Rand + Linksverkehr = Südliches Afrika.', v: WY, cf: [['ie', 'Irland: auch gelber Rand, aber grün und europäisch.']] });
m('za', 'sprache', 'e', 's', 'Englisch und Afrikaans', 'Viele Afrikaans-Wörter wie „straat“, „weg“, „winkel“; insgesamt elf Amtssprachen.');
m('za', 'landschaft', 'e', 'm', 'Trockenes Hochland, Townships', 'Weites trockenes Grasland (Highveld), Wellblech-Siedlungen, Hochsicherheitsmauern um Häuser.');

// ---------- Botswana ----------
m('bw', 'markierungen', 'e', 'm', 'Gelbe Randlinien, Linksverkehr', LEFT + ' Wie in Südafrika.', { v: WY, cf: [['za', 'Südafrika: mehr Hügel, andere Kennzeichen.']] });
m('bw', 'kennzeichen', 'f', 'u', 'Gelbe Kennzeichen', 'Gelbes Kennzeichen; nicht sicher geprüft.');
m('bw', 'sprache', 'e', 's', 'Englisch und Tswana', 'Englische Schilder.');
m('bw', 'landschaft', 'e', 's', 'Flach, Dornbusch, Kalahari', 'Sehr flach, trocken, Dornbüsche, sandiger Boden, Rinder und Esel.');

// ---------- Lesotho ----------
m('ls', 'landschaft', 'e', 's', 'Hochgebirge, Rundhütten', 'Ganz Lesotho liegt hoch, baumlose Berge, runde Steinhütten mit Strohdach.', { mn: 'Berge + Rundhütten + Linksverkehr = Lesotho.' });
m('ls', 'markierungen', 'e', 'm', 'Gelbe Randlinien, Linksverkehr', LEFT, { v: WY });
m('ls', 'sprache', 'e', 's', 'Sesotho und Englisch', 'Sesotho, Menschen in Wolldecken.');
m('ls', 'kennzeichen', 'p', 'u', 'Eigene Kennzeichen', 'Eigene Kennzeichen; Details nicht sicher geprüft.');

// ---------- Eswatini ----------
m('sz', 'landschaft', 'e', 'm', 'Grüne Hügel, Zuckerrohr', 'Hügelig und grüner als Südafrika, Zuckerrohr und Forste.');
m('sz', 'markierungen', 'e', 'm', 'Gelbe Randlinien, Linksverkehr', LEFT, { v: WY });
m('sz', 'sprache', 'e', 's', 'Swazi und Englisch', 'Englische Schilder.');
m('sz', 'kennzeichen', 'p', 'u', 'Eigene Kennzeichen', 'Eigene Kennzeichen; Details nicht sicher geprüft.');

// ---------- Kenia ----------
m('ke', 'google-car', 'e', 's', 'Schnorchel am Google-Auto', 'Auf vielen Bildern ist ein Schnorchel (Luftansaugrohr) am Auto zu sehen.', { mn: 'Schnorchel = Kenia.' });
m('ke', 'kennzeichen', 'e', 'm', 'Vorn weiß, hinten gelb, „K“', 'Wie in Großbritannien: vorn weiß, hinten gelb, beginnt mit K (KAB 123A).', { v: plate(W, K, null, null, 'KAB 123A', { rearBg: Y }), cf: [['ug', 'Uganda: beginnt mit U.']] });
m('ke', 'markierungen', 'e', 'm', 'Linksverkehr', LEFT + ' Weiße Linien, Ränder oft gelb.', { v: WY });
m('ke', 'sprache', 'e', 's', 'Swahili und Englisch', 'Englische Schilder, Werbung auf Swahili.');
m('ke', 'landschaft', 'e', 'm', 'Rote Erde', 'Rote Erde, Akazien, Matatus (Minibusse).');

// ---------- Uganda ----------
m('ug', 'kennzeichen', 'e', 'm', 'Vorn weiß, hinten gelb, „U“', 'Beginnt mit U (UAB 123C).', { v: plate(W, K, null, null, 'UAB 123C', { rearBg: Y }), cf: [['ke', 'Kenia: beginnt mit K.']] });
m('ug', 'markierungen', 'e', 'm', 'Linksverkehr', LEFT + ' Viele unbefestigte rote Straßen.', { v: WL });
m('ug', 'sprache', 'e', 's', 'Englisch', 'Englische Schilder, Luganda in Werbung.');
m('ug', 'fahrzeuge', 'e', 's', 'Boda-Bodas', 'Sehr viele Motorrad-Taxis (Boda-Boda), rote Erde, Bananenstauden.');

// ---------- Ruanda ----------
m('rw', 'markierungen', 'e', 's', 'Rechtsverkehr, anders als die Nachbarn', 'Ruanda fährt rechts, Kenia, Uganda und Tansania links.', { mn: 'Ostafrika rechts = Ruanda.', v: WL });
m('rw', 'kennzeichen', 'f', 'm', 'Beginnt mit „RA“', 'Kennzeichen beginnen mit R (RAB 123A).', { v: plate(W, K, null, null, 'RAB 123A') });
m('rw', 'sprache', 'e', 's', 'Kinyarwanda, Englisch, Französisch', 'Kinyarwanda, Englisch und Französisch.');
m('rw', 'landschaft', 'e', 's', 'Tausend Hügel', 'Sehr hügelig, grün, Terrassenfelder, sehr sauber.');

// ---------- Ghana ----------
m('gh', 'kennzeichen', 'f', 'm', 'Weiß mit Flagge und „GH“', 'Weißes Kennzeichen mit Regionskürzel (z. B. GR für Greater Accra) und kleiner Flagge.', { v: plate(W, K, null, null, 'GR 1234-20') });
m('gh', 'markierungen', 'e', 'm', 'Rechtsverkehr, weiße Linien', 'Rechtsverkehr, weiße Mittellinien, Ränder oft gelb.', { v: WY });
m('gh', 'sprache', 'e', 's', 'Englisch', 'Englische Schilder, viele Kirchenwerbung und Sprüche auf Läden.');
m('gh', 'landschaft', 'e', 'm', 'Rote Erde, Palmen', 'Rote Erde, Palmen, im Norden Savanne.');

// ---------- Senegal ----------
m('sn', 'sprache', 'e', 's', 'Französisch', 'Französische Schilder; Wolof in Werbung.', { cf: [['tn', 'Tunesien: Französisch mit Arabisch.']] });
m('sn', 'landschaft', 'e', 's', 'Sand und Baobabs', 'Flach, sandig, Baobab-Bäume.');
m('sn', 'markierungen', 'e', 'm', 'Weiße Linien', 'Rechtsverkehr, weiße Linien.', { v: WL });
m('sn', 'kennzeichen', 'p', 'u', 'Weiß mit „SN“', 'Weißes Kennzeichen; nicht sicher geprüft.');

// ---------- Nigeria ----------
m('ng', 'kennzeichen', 'f', 'm', 'Weiß mit grüner Schrift und Bundesstaat', 'Weiß mit grüner Schrift, oben der Bundesstaat, unten ein Slogan.');
m('ng', 'sprache', 'e', 's', 'Englisch', 'Englisch; sehr belebte Städte (Lagos).');
m('ng', 'markierungen', 'e', 'u', 'Rechtsverkehr', 'Rechtsverkehr, Markierungen oft verblasst.');

// ---------- Tunesien ----------
m('tn', 'kennzeichen', 'e', 's', 'Schwarz mit arabischem „تونس“', 'Schwarz mit weißer Schrift, in der Mitte das Wort für Tunesien.', { v: plate(K, W, null, null, '123 تونس 4567') });
m('tn', 'sprache', 'e', 's', 'Arabisch und Französisch', 'Schilder zweisprachig Arabisch und Französisch.');
m('tn', 'architektur', 'e', 's', 'Weiß mit blauen Türen', 'Weiße Häuser mit blauen Fenstern und Türen, Olivenhaine.');
m('tn', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WL });

// ---------- Réunion ----------
m('re', 'kennzeichen', 'e', 's', 'Französisches Kennzeichen mit 974', 'Französisches EU-Kennzeichen, rechts das Département 974.', { v: plate(W, K, 'eu', 'F', 'AB-123-CD') });
m('re', 'markierungen', 'e', 'm', 'Französische Markierung', 'Weiße Linien wie in Frankreich, aber tropisch.', { v: WL });
m('re', 'sprache', 'e', 's', 'Französisch in den Tropen', 'Französische Schilder, Vulkan, Zuckerrohr, steile Berge.', { cf: [['fr', 'Frankreich: kein tropisches Grün.']] });

// ---------- Madagaskar ----------
m('mg', 'sprache', 'f', 'm', 'Madagassisch', 'Madagassisch mit langen Wörtern, viele Ortsnamen auf -tra, -vo.');
m('mg', 'sonstiges', 'p', 'u', 'Abdeckung unsicher', 'Ob und wo es Abdeckung gibt, ist hier nicht sicher geprüft.');

// ---------- São Tomé und Príncipe ----------
m('st', 'sprache', 'f', 'm', 'Portugiesisch', 'Portugiesisch, tropische Insel mit Regenwald.');
m('st', 'sonstiges', 'p', 'u', 'Abdeckung unsicher', 'Ob und wo es Abdeckung gibt, ist hier nicht sicher geprüft.');

// ---------- Ägypten ----------
m('eg', 'sonstiges', 'e', 's', 'Nur Sehenswürdigkeiten', 'Street View nur zu Fuß an Sehenswürdigkeiten wie den Pyramiden von Gizeh.');
m('eg', 'sprache', 'e', 's', 'Arabisch', 'Arabische Schrift.');

// ================= Regionen =================
// USA
m('us', 'kennzeichen', 'f', 's', 'Kalifornien: rote Schreibschrift', 'Weißes Kennzeichen, oben „California“ in roter Schreibschrift, Nummer dunkelblau.', { region: 'Kalifornien', v: plate(W, '#1b2a6b', null, null, '8ABC123', { shape: 'us' }) });
m('us', 'markierungen', 'f', 's', 'Kalifornien: Botts’ Dots', 'Statt gemalter Linien oft kleine runde Bodenknöpfe (Botts’ Dots).', { region: 'Kalifornien' });
m('us', 'wegweiser', 'f', 's', 'Texas: „Farm to Market“', 'Viele Landstraßen sind „Farm to Market Road“ mit eigenem Schild.', { region: 'Texas' });
m('us', 'kennzeichen', 'f', 'm', 'New York: gelb-orange', 'Gelb-orange mit blauer Schrift.', { region: 'New York', v: plate('#f3b23a', '#1b2a6b', null, null, 'ABC-1234', { shape: 'us' }) });
m('us', 'kennzeichen', 'f', 'm', 'Florida: Orange in der Mitte', 'Weiß mit einer Orange zwischen den Zeichen.', { region: 'Florida' });
m('us', 'landschaft', 'e', 's', 'Südwesten: Wüste und Kakteen', 'Arizona und New Mexico: Wüste, Saguaro-Kakteen (Arizona), rote Felsen.', { region: 'Südwesten' });
m('us', 'landschaft', 'e', 's', 'Mittlerer Westen: Mais und Raster', 'Flache Mais- und Sojafelder, schnurgerade Straßen im Meilenraster.', { region: 'Mittlerer Westen' });
m('us', 'landschaft', 'e', 's', 'Hawaii: Vulkaninseln', 'Tropisch, schwarze Lava, Regenbogen-Kennzeichen.', { region: 'Hawaii' });
// Kanada
m('ca', 'kennzeichen', 'f', 'm', 'Ontario: „Yours to Discover“', 'Weiß mit blauer Schrift und Krone.', { region: 'Ontario' });
m('ca', 'kennzeichen', 'f', 'm', 'British Columbia: „Beautiful British Columbia“', 'Weiß mit blauer Schrift und Sonne.', { region: 'British Columbia' });
m('ca', 'landschaft', 'e', 's', 'Prärie: flach und endlos', 'Saskatchewan, Manitoba, Alberta-Osten: völlig flach, Weizen, Getreidesilos.', { region: 'Prärie' });
// Mexiko
m('mx', 'landschaft', 'e', 's', 'Baja California: Wüste mit Kakteen', 'Trocken, Säulenkakteen, Meer nah.', { region: 'Baja California' });
m('mx', 'landschaft', 'e', 'm', 'Yucatán: flach und buschig', 'Völlig flach, dichter niedriger Wald, Kalkstein.', { region: 'Yucatán' });
// Brasilien
m('br', 'landschaft', 'f', 'm', 'Nordosten: trockener Sertão', 'Trockener Busch (Caatinga), sehr heiß.', { region: 'Nordosten' });
m('br', 'vegetation', 'f', 'm', 'Süden: Araukarien', 'Araukarien (Schirmtannen), europäisch geprägte Orte, kühler.', { region: 'Süden' });
m('br', 'landschaft', 'e', 'm', 'Amazonas: Regenwald und Flüsse', 'Dichter Regenwald, breite Flüsse, rote Pisten.', { region: 'Amazonas' });
// Australien
m('au', 'masten', 'f', 's', 'South Australia: Stobie-Masten', 'Masten aus zwei Stahlträgern mit Beton dazwischen.', { region: 'South Australia', mn: 'Stahl-Beton-Mast = South Australia.' });
m('au', 'landschaft', 'e', 's', 'Western Australia: rote Erde', 'Sehr rote Erde, weite Busch- und Wüstenlandschaft.', { region: 'Western Australia' });
m('au', 'landschaft', 'e', 'm', 'Tasmanien: grün und kühl', 'Grün, hügelig, kühles Klima, Wald.', { region: 'Tasmanien' });
// Russland
m('ru', 'fahrzeuge', 'f', 's', 'Ferner Osten: Rechtslenker', 'Viele importierte japanische Autos mit Lenkrad rechts, obwohl rechts gefahren wird.', { region: 'Ferner Osten' });
m('ru', 'landschaft', 'e', 'm', 'Sibirien: Taiga', 'Endlose Nadel- und Birkenwälder, Holzhäuser.', { region: 'Sibirien' });
// Argentinien
m('ar', 'landschaft', 'e', 's', 'Patagonien: windige Steppe', 'Flach, trocken, Gras und Büsche, sehr wenig Bäume.', { region: 'Patagonien' });
m('ar', 'landschaft', 'f', 'm', 'Nordwesten: bunte Berge', 'Jujuy und Salta: Anden, bunte Felsen, Kakteen.', { region: 'Nordwesten' });
