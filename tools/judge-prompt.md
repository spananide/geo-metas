You are choosing photos for a GeoGuessr learning site. Every meta below is a visual clue for guessing a country (German text). For each meta there is a contact sheet (8 numbered street-level candidate photos from Mapillary; a yellow rectangle marks an object the detector found) and the single photo files.

For EACH meta:
1. Open the sheet image and look at all candidates.
2. Choose up to 2 photos where a learner can clearly SEE the clue described in title/text. Best first. The clue must be the real thing the text describes (right colour, shape, type of object), large and sharp enough to recognise, not hidden behind a windshield reflection or a car hood. For landscape, vegetation and architecture metas a typical scene that shows it plainly is fine. If no photo really fits, choose none. A wrong photo is much worse than no photo.
3. For each chosen photo, open its single file and give the clue's bounding box in that photo as normalized [x0, y0, x1, y1] (0..1, origin top-left, x to the right). Tight around the clue object (the sign, the post, the pole top with crossarm, the shop sign, the marking). For a whole-scene clue, cover the part of the photo that shows it.

Write the answer with your file tool to {{OUT}} as one JSON object, nothing else in the file:
{ "<meta id>": [ { "n": 3, "box": [0.41, 0.22, 0.55, 0.48], "why": "5 words" } ], "<meta id with no fitting photo>": [] }
Include every meta id from the list. Then reply "done".

Metas:
