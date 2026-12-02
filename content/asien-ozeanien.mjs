// Welle 3: Asien, Naher Osten, Ozeanien. m(land, kategorie, schwierigkeit e/f/p, verlässlichkeit s/m/u, titel, text, extras)
const WL = mark(W, 'gestrichelt', W, 'durchgezogen');
const YW = mark('#f2c200', 'gestrichelt', W, 'durchgezogen');
const YDW = mark('#f2c200', 'doppelt', W, 'durchgezogen');
const DIAMOND = sign('raute', Y, K);
const LEFT = 'Gefahren wird links.';

// ---------- Japan ----------
m('jp', 'kennzeichen', 'e', 's', 'Klein, weiß mit grüner Schrift oder gelb', 'Privatwagen: weiß mit grüner Schrift. Kleinstwagen (Kei-Cars): gelb mit schwarzer Schrift. Oben Ortsname in japanischer Schrift.', { mn: 'Grüne Schrift auf Weiß = Japan.', v: plate(W, '#1f7a3a', null, null, '12-34', { shape: 'kurz' }) });
m('jp', 'markierungen', 'e', 's', 'Weiße Mitte, gelb heißt Überholverbot', 'Mittellinien weiß; gelbe Mittellinie = Überholverbot. ' + LEFT, { v: WL });
m('jp', 'schilder', 'e', 's', 'Gelbe Warnrauten, Stopp als rotes Dreieck', 'Warnschilder sind gelbe Rauten. Stoppschilder sind auf der Spitze stehende rote Dreiecke mit „止まれ“.', { mn: 'Rotes Dreieck nach unten = Japan.', v: sign('dreieck', RED, W, '止まれ') });
m('jp', 'masten', 'e', 's', 'Betonmasten mit gelb-schwarzen Manschetten', 'Viele Leitungen, Betonmasten mit gelb-schwarz gestreiftem Schutz unten.');
m('jp', 'sprache', 'e', 's', 'Kanji, Hiragana, Katakana', 'Gemischte Schrift aus Kanji und runden Silbenzeichen (Hiragana), eckigen Katakana.', { cf: [['tw', 'Taiwan: nur chinesische Zeichen, keine Silbenzeichen.'], ['kr', 'Südkorea: Hangul mit Kreisen.']] });

// ---------- Südkorea ----------
m('kr', 'kennzeichen', 'f', 'm', 'Weiß mit Hangul-Zeichen in der Mitte', 'Weißes, langes Kennzeichen, Ziffern mit einem Hangul-Zeichen dazwischen (z. B. 12가 3456).', { v: plate(W, K, null, null, '12가 3456') });
m('kr', 'markierungen', 'e', 's', 'Gelbe Mitte, weiße Ränder', 'Doppelte gelbe Mittellinien sind häufig.', { v: YDW, cf: [['jp', 'Japan: weiße Mitte, Linksverkehr.']] });
m('kr', 'sprache', 'e', 's', 'Hangul: Kreise und Striche', 'Koreanische Schrift mit vielen Kreisen (ㅇ) in Silbenblöcken.', { mn: 'Kreise in den Zeichen = Korea.' });
m('kr', 'kamera', 'f', 'm', 'Oft ältere Aufnahmen', 'Die Abdeckung ist eingeschränkt und oft älter.');

// ---------- Taiwan ----------
m('tw', 'kennzeichen', 'f', 'm', 'Weiß, Format ABC-1234', 'Weiß mit schwarzer Schrift, Format ABC-1234, klein „TAIWAN“.', { v: plate(W, K, null, null, 'ABC-1234') });
m('tw', 'markierungen', 'e', 'm', 'Gelbe Mitte', 'Mittellinien meist gelb, viele Markierungen für Roller.', { v: YDW });
m('tw', 'sprache', 'e', 's', 'Traditionelle chinesische Zeichen', 'Nur chinesische Schriftzeichen, traditionelle Form; oft mit lateinischer Umschrift.', { cf: [['jp', 'Japan: zusätzlich Silbenschrift.'], ['hk', 'Hongkong: Linksverkehr, Englisch auf Schildern.']] });
m('tw', 'fahrzeuge', 'e', 's', 'Sehr viele Roller', 'Roller in Massen, eigene Wartezonen an Ampeln.');

// ---------- Hongkong ----------
m('hk', 'kennzeichen', 'e', 's', 'Vorn weiß, hinten gelb', 'Wie in Großbritannien: vorn weiß, hinten gelb, kurze Nummern (AB 1234).', { v: plate(W, K, null, null, 'AB 1234', { rearBg: Y }), cf: [['gb', 'Vereinigtes Königreich: andere Schrift auf Schildern.']] });
m('hk', 'markierungen', 'e', 'm', 'Linksverkehr, gelbe Parkverbotslinien', LEFT + ' Mittellinien weiß, am Rand oft gelbe Linien.', { v: mark(W, 'gestrichelt', '#f2c200', 'doppelt') });
m('hk', 'sprache', 'e', 's', 'Chinesisch und Englisch', 'Zweisprachige Schilder, traditionelle Zeichen. Sehr dicht, Hochhäuser.');

// ---------- Macau ----------
m('mo', 'kennzeichen', 'f', 'm', 'Schwarzes Kennzeichen', 'Schwarz mit weißer Schrift, Format AB-12-34.', { v: plate(K, W, null, null, 'MA-12-34') });
m('mo', 'markierungen', 'e', 'm', 'Linksverkehr', LEFT + ' Weiße Linien.', { v: WL });
m('mo', 'sprache', 'e', 's', 'Chinesisch und Portugiesisch', 'Schilder auf Chinesisch und Portugiesisch („Rua“, „Avenida“), portugiesisches Pflaster.', { cf: [['hk', 'Hongkong: Englisch statt Portugiesisch.']] });

// ---------- Thailand ----------
m('th', 'kennzeichen', 'e', 's', 'Weiß mit Landesschrift und Provinz', 'Weiß, schwarze Thai-Zeichen und Ziffern, darunter der Provinzname.', { v: plate(W, K, null, null, 'กข 1234', { shape: 'kurz' }) });
m('th', 'markierungen', 'e', 'm', 'Gelbe Mitte, weiße Ränder', LEFT + ' Mittellinien meist gelb.', { v: YW });
m('th', 'sprache', 'e', 's', 'Schrift mit Kringeln und Haken', 'Thai-Schrift mit kleinen Kringeln am Anfang der Zeichen und Zeichen über der Zeile.', { cf: [['la', 'Laotisch: runder, weniger Kringel.'], ['kh', 'Khmer: breiter, viele Zeichen unter der Zeile.']] });
m('th', 'masten', 'f', 'm', 'Betonmasten mit vielen Kabeln', 'Betonmasten, oft mit dicken Kabelbündeln.');

// ---------- Kambodscha ----------
m('kh', 'sprache', 'e', 's', 'Viele Zeichenteile unter der Zeile', 'Khmer mit vielen Zeichenteilen unter der Grundlinie.', { cf: [['th', 'Thai: Kringel, Linksverkehr.']] });
m('kh', 'markierungen', 'e', 'u', 'Kaum Markierungen', 'Viele Straßen ohne Markierung; Rechtsverkehr.');
m('kh', 'kennzeichen', 'p', 'u', 'Kennzeichen mit Landesnamen', 'Weiß oder blau mit Provinzname in Khmer und „CAMBODIA“.');
m('kh', 'landschaft', 'e', 's', 'Flach, Reis und Zuckerpalmen', 'Flache Reisfelder mit einzelnen Zuckerpalmen, Stelzenhäuser, roter Boden.');

// ---------- Laos ----------
m('la', 'sprache', 'e', 's', 'Runde Schrift, ähnlich Thai', 'Laotisch ähnelt Thai, wirkt aber runder und schlichter.', { cf: [['th', 'Thai: Linksverkehr.']] });
m('la', 'markierungen', 'e', 'u', 'Wenig Markierung', 'Rechtsverkehr, oft unmarkierte Straßen.');
m('la', 'kennzeichen', 'p', 'u', 'Gelbe Kennzeichen', 'Privatwagen haben meist gelbe Kennzeichen; nicht sicher geprüft.');
m('la', 'landschaft', 'e', 'm', 'Bergig und grün', 'Bergiges, dicht bewachsenes Land, Holzhäuser.');

// ---------- Malaysia ----------
m('my', 'kennzeichen', 'e', 's', 'Schwarzes Kennzeichen', 'Schwarz mit weißer Schrift, Anfangsbuchstabe zeigt den Bundesstaat (W = Kuala Lumpur).', { v: plate(K, W, null, null, 'WXY 1234'), cf: [['sg', 'Singapur: auch schwarz, beginnt mit S.'], ['id', 'Indonesien: schwarz oder weiß.']] });
m('my', 'markierungen', 'e', 'u', 'Weiße Mitte, gelbe Ränder', LEFT + ' Mittellinien weiß, Randlinien oft gelb; nicht sicher geprüft.', { v: mark(W, 'gestrichelt', '#f2c200', 'durchgezogen') });
m('my', 'sprache', 'e', 's', '„Jalan“ ausgeschrieben', 'Malaiisch in Lateinschrift: „Jalan“ (Straße), „Kampung“ (Dorf).', { cf: [['id', 'Indonesisch: sehr ähnlich, „Jl.“.']] });
m('my', 'vegetation', 'e', 's', 'Ölpalmen', 'Riesige Ölpalmen-Plantagen.');

// ---------- Singapur ----------
m('sg', 'kennzeichen', 'e', 'm', 'Schwarz, beginnt mit S', 'Schwarz mit weißer Schrift, Nummern beginnen mit S (z. B. SBA 1234 A).', { v: plate(K, W, null, null, 'SBA 1234A') });
m('sg', 'markierungen', 'e', 'm', 'Linksverkehr, sehr sauber', LEFT + ' Weiße Linien, gepflegte Grünstreifen.', { v: WL });
m('sg', 'sprache', 'e', 's', 'Englisch als Hauptsprache', 'Schilder auf Englisch, Hochhaussiedlungen (HDB).');

// ---------- Indonesien ----------
m('id', 'kennzeichen', 'e', 's', 'Schwarz oder weiß, Regionsbuchstabe', 'Alt schwarz mit weißer Schrift, seit 2022 weiß mit schwarzer Schrift. Beginnt mit Regionskürzel (B = Jakarta).', { v: plate(K, W, null, null, 'B 1234 ABC') });
m('id', 'markierungen', 'e', 'm', 'Weiße Linien, Linksverkehr', LEFT + ' Weiße Linien.', { v: WL });
m('id', 'sprache', 'e', 's', '„Jl.“ als Straßenkürzel', 'Indonesisch in Lateinschrift, Straßen „Jl.“ (Jalan), „Desa“ (Dorf).', { cf: [['my', 'Malaysia: „Jalan“ ausgeschrieben, schwarze Kennzeichen.']] });
m('id', 'fahrzeuge', 'e', 's', 'Sehr viele Mopeds', 'Mopeds überall, Moscheen, Reisterrassen.');

// ---------- Philippinen ----------
m('ph', 'kennzeichen', 'f', 'm', 'Weiß mit „PILIPINAS“', 'Weiß mit schwarzer oder grüner Schrift und „PILIPINAS“.', { v: plate(W, K, null, null, 'ABC 1234') });
m('ph', 'markierungen', 'e', 'u', 'Weiße und gelbe Linien', 'Rechtsverkehr; Mittellinien weiß, gelb bei Überholverbot; nicht sicher geprüft.');
m('ph', 'fahrzeuge', 'e', 's', 'Jeepneys und Tricycles', 'Bunte Jeepneys und Motorräder mit Beiwagen.');
m('ph', 'sprache', 'e', 's', 'Englisch und Filipino', 'Schilder meist Englisch, Werbung Filipino; Basketballkörbe überall.');

// ---------- Indien ----------
m('in', 'kennzeichen', 'e', 's', 'Weiß privat, gelb gewerblich', 'Privat weiß mit schwarzer Schrift, Taxis gelb. Beginnt mit Bundesstaat (DL, MH, KA).', { v: plate(W, K, null, null, 'MH 12 AB 1234') });
m('in', 'markierungen', 'e', 'u', 'Wenig Markierung, Linksverkehr', LEFT + ' Markierungen oft weiß oder fehlend.');
m('in', 'sprache', 'e', 's', 'Devanagari und viele Schriften', 'Hindi in Devanagari mit durchgehender Oberlinie, dazu regionale Schriften und Englisch.', { cf: [['bd', 'Bangladesch: Bengalisch.'], ['lk', 'Sri Lanka: Singhalesisch, runde Zeichen.']] });
m('in', 'fahrzeuge', 'e', 's', 'Autorikschas', 'Gelb-grüne oder schwarz-gelbe Autorikschas, Kühe auf der Straße.');

// ---------- Bangladesch ----------
m('bd', 'sprache', 'e', 's', 'Schrift mit Oberlinie, nicht Devanagari', 'Bengalisch mit durchgehender Oberlinie, ähnlich Devanagari.', { cf: [['in', 'Indien: Devanagari und Englisch.']] });
m('bd', 'markierungen', 'e', 'u', 'Linksverkehr', LEFT + ' Wenig Markierung.');
m('bd', 'kennzeichen', 'p', 'u', 'Schrift mit Oberlinie, nicht Devanagari', 'Kennzeichen in bengalischer Schrift.');
m('bd', 'fahrzeuge', 'e', 's', 'Fahrradrikschas', 'Sehr viele Fahrrad- und Autorikschas, dichtes Gedränge.');

// ---------- Sri Lanka ----------
m('lk', 'sprache', 'e', 's', 'Runde Kringelschrift', 'Singhalesisch besteht aus runden, schleifenartigen Zeichen; daneben Tamil und Englisch.', { mn: 'Kringelschrift = Sri Lanka.' });
m('lk', 'kennzeichen', 'f', 'u', 'Vorn weiß, hinten gelb', 'Vorn weiß, hinten gelb; nicht sicher geprüft.', { v: plate(W, K, null, null, 'CAB-1234', { rearBg: Y }) });
m('lk', 'markierungen', 'e', 'm', 'Linksverkehr', LEFT + ' Weiße Linien.', { v: WL });
m('lk', 'fahrzeuge', 'e', 's', 'Tuk-Tuks', 'Viele Tuk-Tuks, Palmen, tropisches Grün.');

// ---------- Bhutan ----------
m('bt', 'architektur', 'e', 's', 'Bemalte Fensterrahmen', 'Traditionelle Häuser mit bunt bemalten Holzfenstern und flachen Dächern.');
m('bt', 'sprache', 'e', 's', 'Dzongkha in tibetischer Schrift', 'Tibetische Schrift mit Punkten zwischen den Silben, dazu Englisch.');
m('bt', 'markierungen', 'e', 'm', 'Linksverkehr in den Bergen', LEFT + ' Schmale Bergstraßen.');
m('bt', 'kennzeichen', 'p', 'u', 'Rote Kennzeichen', 'Privatwagen mit roten Kennzeichen; nicht sicher geprüft.');

// ---------- Mongolei ----------
m('mn', 'sprache', 'e', 's', 'Kyrillisch mit „ө“ und „ү“', 'Mongolisch kyrillisch mit ө und ү.', { cf: [['kz', 'Kasachisch: zusätzlich ә, қ, ғ.'], ['ru', 'Russisch: kein ө, ү.']] });
m('mn', 'landschaft', 'e', 's', 'Steppe und Jurten', 'Weite, baumlose Steppe, weiße Jurten (Ger).');
m('mn', 'markierungen', 'e', 'u', 'Weiße Linien, viele Pisten', 'Weiße Linien auf Asphalt; viel Abdeckung auf Schotterpisten.');
m('mn', 'kennzeichen', 'p', 'u', 'Weißes Kennzeichen', 'Weißes Kennzeichen; Details nicht sicher geprüft.');

// ---------- Kasachstan ----------
m('kz', 'sprache', 'f', 's', 'Kyrillisch mit „ә“, „қ“, „ғ“', 'Kasachisch hat ә, ғ, қ, ң, ө, ұ, ү, һ, і; daneben Russisch.', { cf: [['kg', 'Kirgisisch: nur ң, ө, ү.']] });
m('kz', 'kennzeichen', 'f', 'u', 'Weiß mit Flagge und „KZ“', 'Weißes Kennzeichen mit kleiner Flagge und „KZ“ links.');
m('kz', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WL });
m('kz', 'landschaft', 'e', 's', 'Endlose Steppe', 'Flache, trockene Steppe.');

// ---------- Kirgisistan ----------
m('kg', 'sprache', 'f', 's', 'Kyrillisch mit „ң“, „ө“, „ү“', 'Kirgisisch kyrillisch mit ң, ө, ү, daneben Russisch.', { cf: [['kz', 'Kasachisch: zusätzlich ә, қ, ғ.']] });
m('kg', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WL });
m('kg', 'kennzeichen', 'p', 'u', 'Weiß mit Flagge und „KG“', 'Weißes Kennzeichen mit Flagge links; nicht sicher geprüft.');
m('kg', 'landschaft', 'e', 's', 'Hohe Berge', 'Hochgebirge, Bergwiesen, Pferde und Jurten.');

// ---------- Israel ----------
m('il', 'kennzeichen', 'e', 's', 'Gelbes Kennzeichen „IL“', 'Gelb mit schwarzer Schrift und blauem Band „IL“ links.', { mn: 'Gelb mit Band im Nahen Osten = Israel.', v: plate(Y, K, '#0038b8', 'IL', '123-45-678') });
m('il', 'sprache', 'e', 's', 'Hebräisch, oft mit Arabisch und Englisch', 'Hebräische Quadratschrift; Schilder dreisprachig.', { cf: [['ps', 'Palästina: Arabisch.']] });
m('il', 'strassen', 'f', 'm', 'Bunte Bordsteine', 'Rot-weiß oder blau-weiß bemalte Bordsteine regeln das Parken.');
m('il', 'markierungen', 'e', 'u', 'Weiße Mitte, gelbe Ränder', 'Mittellinien weiß, Randlinien oft gelb; nicht sicher geprüft.', { v: mark(W, 'gestrichelt', '#f2c200', 'durchgezogen') });

// ---------- Palästina ----------
m('ps', 'kennzeichen', 'f', 'u', 'Weiß mit grüner Schrift', 'Palästinensische Kennzeichen sind weiß mit grüner Schrift und „P“; israelische gelbe sind auch häufig.');
m('ps', 'sprache', 'e', 's', 'Arabisch', 'Arabische Schrift, Häuser aus hellem Stein, Olivenbäume.');
m('ps', 'markierungen', 'e', 'u', 'Weiße Linien', 'Weiße Linien; nicht sicher geprüft.');

// ---------- Jordanien ----------
m('jo', 'kennzeichen', 'f', 'm', 'Weiß mit Landesnamen, zweisprachig', 'Weiß mit Ziffern und „JORDAN“ auf Englisch und Arabisch.', { v: plate(W, K, null, null, '12-34567') });
m('jo', 'sprache', 'e', 's', 'Arabisch und Englisch', 'Zweisprachige Schilder.');
m('jo', 'architektur', 'e', 's', 'Kalkstein-Würfelhäuser', 'Helle, würfelförmige Häuser aus Kalkstein, Wüste.');
m('jo', 'markierungen', 'e', 'u', 'Weiße Linien', 'Weiße Linien; nicht sicher geprüft.');

// ---------- VAE ----------
m('ae', 'kennzeichen', 'f', 'm', 'Jedes Teilgebiet mit eigenen Kennzeichen', 'Jedes Emirat hat eigene Kennzeichen; Dubai weiß mit Buchstabe und Nummer.');
m('ae', 'sprache', 'e', 's', 'Arabisch und Englisch', 'Zweisprachige Schilder; Wüste, moderne Hochhäuser, breite Autobahnen.');
m('ae', 'markierungen', 'e', 'u', 'Weiße Mitte, gelber Rand links', 'Auf Schnellstraßen ist der linke Rand gelb; nicht sicher geprüft.', { v: mark(W, 'gestrichelt', '#f2c200', 'durchgezogen') });

// ---------- Katar ----------
m('qa', 'kennzeichen', 'f', 'u', 'Weiß mit weinrotem Teil', 'Kennzeichen mit weinrotem Abschnitt und „QATAR“; nicht sicher geprüft.', { v: plate(W, K, '#8a1538', 'QA', '123456') });
m('qa', 'sprache', 'e', 's', 'Arabisch und Englisch', 'Zweisprachige Schilder, flache Wüste, Doha mit Hochhäusern.');
m('qa', 'markierungen', 'e', 'u', 'Weiße Linien', 'Weiße Linien; nicht sicher geprüft.');

// ---------- Türkei ----------
m('tr', 'kennzeichen', 'e', 's', 'EU-ähnlich mit „TR“', 'Weiß mit blauem Band „TR“, beginnt mit der Provinznummer (34 = Istanbul).', { v: plate(W, K, '#003399', 'TR', '34 ABC 123') });
m('tr', 'sprache', 'e', 's', 'Punktloses „ı“, „ğ“, „ş“', 'Türkisch mit punktlosem ı, ğ und ş. „Caddesi“, „Sokak“.');
m('tr', 'markierungen', 'e', 'm', 'Weiße Linien', 'Weiße Linien.', { v: WL });

// ---------- Libanon ----------
m('lb', 'sprache', 'f', 'm', 'Arabisch und Französisch', 'Schilder Arabisch mit französischer Umschrift.');
m('lb', 'sonstiges', 'p', 'u', 'Abdeckung unsicher', 'Ob und wo es offizielle Abdeckung gibt, ist hier nicht sicher geprüft.');

// ---------- Oman ----------
m('om', 'sprache', 'e', 's', 'Arabisch und Englisch', 'Zweisprachige Schilder, Wüste und karge Berge.');
m('om', 'sonstiges', 'p', 'u', 'Abdeckung unsicher', 'Ob und wo es offizielle Abdeckung gibt, ist hier nicht sicher geprüft.');

// ---------- Vietnam ----------
m('vn', 'sprache', 'e', 's', 'Mehrere Akzente auf einem Buchstaben', 'Lateinschrift mit sehr vielen Tonzeichen (ơ, ư, đ, ạ, ế …).', { mn: 'Zwei Akzente auf einem Buchstaben = Vietnam.' });
m('vn', 'fahrzeuge', 'e', 's', 'Mopeds überall', 'Mopeds in großen Mengen.');
m('vn', 'sonstiges', 'p', 'u', 'Abdeckung unsicher', 'Ob und wo es offizielle Abdeckung gibt, ist hier nicht sicher geprüft.');

// ---------- Australien ----------
m('au', 'kennzeichen', 'e', 's', 'Je Bundesstaat anders', 'Format wie in Europa lang, Farbe und Slogan je Staat (NSW gelb oder weiß, Victoria weiß mit blau).', { v: plate(W, BLU, null, null, 'ABC 123') });
m('au', 'markierungen', 'e', 's', 'Weiße Mittellinien', LEFT + ' Alle Linien weiß.', { v: WL, cf: [['nz', 'Neuseeland: ebenfalls weiß.'], ['us', 'Vereinigte Staaten: gelbe Mitte.']] });
m('au', 'schilder', 'e', 's', 'Gelbe Warnrauten', 'Warnschilder gelbe Rauten, Tempo in km/h im roten Kreis.', { v: DIAMOND });
m('au', 'poller', 'f', 'm', 'Weißer Pfosten mit rotem Reflektor', 'Weiße Leitpfosten mit schwarzem Kopf und rotem Reflektor auf der linken Straßenseite.', { v: bol('#f4f4f4', RED, { cap: K, shape: 'eckig' }) });
m('au', 'landschaft', 'e', 's', 'Rote Erde und Eukalyptus', 'Rote Erde im Outback, Eukalyptusbäume, sehr weite Landschaft.');

// ---------- Neuseeland ----------
m('nz', 'kennzeichen', 'e', 'm', 'Weiß mit schwarzer Schrift', 'Weiß, Format ABC123.', { v: plate(W, K, null, null, 'ABC123') });
m('nz', 'markierungen', 'e', 's', 'Weiße Linien', LEFT + ' Weiße Linien.', { v: WL });
m('nz', 'schilder', 'e', 's', 'Gelbe Warnrauten', 'Warnschilder gelbe Rauten.', { v: DIAMOND });
m('nz', 'poller', 'f', 'u', 'Weißer Pfosten mit rotem Band', 'Weiße Leitpfosten mit rotem Band oder Reflektor; nicht sicher geprüft.');
m('nz', 'landschaft', 'e', 's', 'Grüne Hügel, Schafe, Farne', 'Sehr grüne, hügelige Weiden mit Schafen und Baumfarnen.');
m('nz', 'sprache', 'e', 's', 'Englisch und Māori', 'Englisch, viele Māori-Ortsnamen (Wh-, -ngā, Kai-).');

// ---------- Amerikanisch-Samoa ----------
m('as', 'architektur', 'e', 's', 'Offene Fale-Häuser', 'Traditionelle offene Rundhäuser (Fale), bunte Kirchen.');
m('as', 'sprache', 'e', 's', 'Samoanisch und Englisch', 'Samoanisch mit vielen Vokalen und ʻ, US-Schilder.');
m('as', 'kennzeichen', 'f', 'm', 'US-Format', 'Kennzeichen im US-Format mit „American Samoa“.', { v: plate(W, K, null, null, '1234', { shape: 'us' }) });
m('as', 'markierungen', 'e', 'u', 'Gelbe Mitte', 'Gelbe Mittellinien wie in den USA; nicht sicher geprüft.', { v: YW });

// ---------- Guam ----------
m('gu', 'kennzeichen', 'f', 'm', 'US-Format', 'Kennzeichen im US-Format.', { v: plate(W, K, null, null, 'ABC 123', { shape: 'us' }) });
m('gu', 'markierungen', 'e', 'm', 'Gelbe Mitte, weiße Ränder', 'US-Markierungen.', { v: YW });
m('gu', 'sprache', 'e', 's', 'Englisch und Chamorro', 'US-Schilder, tropisch, Militärstützpunkte.', { cf: [['mp', 'Nördliche Marianen: sehr ähnlich.']] });

// ---------- Nördliche Marianen ----------
m('mp', 'kennzeichen', 'f', 'm', 'US-Format', 'Kennzeichen im US-Format.', { v: plate(W, K, null, null, 'ABC 123', { shape: 'us' }) });
m('mp', 'markierungen', 'e', 'm', 'Gelbe Mitte, weiße Ränder', 'US-Markierungen.', { v: YW });
m('mp', 'sprache', 'e', 's', 'Englisch und Chamorro', 'US-Schilder, kleine tropische Inseln (Saipan).', { cf: [['gu', 'Guam: sehr ähnlich, größer.']] });

// ---------- Weihnachtsinsel ----------
m('cx', 'markierungen', 'f', 'm', 'Linksverkehr, australische Schilder', LEFT + ' Australische Schilder und Markierungen.', { v: WL });
m('cx', 'kennzeichen', 'p', 'u', 'Eigene Kennzeichen', 'Eigene Inselkennzeichen; nicht sicher geprüft.');
m('cx', 'sprache', 'f', 's', 'Englisch, chinesische und malaiische Schrift', 'Englisch, dazu chinesische Tempel und Moscheen. Regenwald.');

// ---------- Kokosinseln ----------
m('cc', 'markierungen', 'p', 'u', 'Linksverkehr, kaum Markierung', LEFT + ' Sehr schmale Straßen.');
m('cc', 'kennzeichen', 'p', 'u', 'Wenige Autos', 'Kaum Autos, eigene Kennzeichen; nicht sicher geprüft.');
m('cc', 'sprache', 'f', 'm', 'Englisch und Malaiisch', 'Englisch, Kokos-Malaiisch; flaches Atoll mit Kokospalmen.');
m('au', 'sprache', 'e', 's', 'Englisch, viele Ortsnamen aus Aborigine-Sprachen', 'Englisch; viele Orte tragen Namen aus Aborigine-Sprachen (Wagga Wagga, Woolloomooloo, Toowoomba).', { cf: [['nz', 'Neuseeland: Māori-Namen mit „Wh“ und „ng“.']] });
