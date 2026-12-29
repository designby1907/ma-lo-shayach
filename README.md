![](icons/share.png)

# Paint by Walking

Play: https://designby1907.github.io/paint-by-walking/

A walking game for the phone browser, in Hebrew and English. The neighbourhood map is grey. Each round picks real things nearby (an artwork, a fountain, a special building, a tree, a bench). Walk to one, open the camera, and find it: the street turns into a painting and only that thing stays real. Tap it, it joins the painting, and that part of the map fills with colour.

Four ways to play: **Sporty**, a hunt near home, one area at a time, chosen from where you are and where you are heading (what hides in it is only told as a hint), **Tourist**, a route between five sights, and **On the way**, where you choose a destination and hunt along the walk. **Right here** needs no map: open the camera and find five things around you. New players see a short example first.

משחק הליכה לדפדפן בטלפון, בעברית ובאנגלית. מפת השכונה אפורה, וכל חפץ אמיתי שמוצאים צובע חלק ממנה.

**Places people discover** (`camera.html#found`): point at something worth finding, and its painting becomes the clue for whoever looks for it. The map shows only an area; hints shrink it step by step. Places are kept in the browser and can be saved to a file and loaded on another phone. A place in a file may come without a location; it gets one from a tap on the map or from the original photo, which is matched by how it looks and never leaves the device.

**Photographs of mapped places** come from Wikimedia Commons, through Wikidata or a picture tag on the map, and are painted on the phone. They are used only when the licence is free and the sources agree on the location; the author and licence are shown with the clue.

## Files

- `index.html`, `map.js`: the menu, the map, rounds, walking distance
- `mapstyle.js`: how the map is drawn, empty and painted
- `hero.js`: the menu picture
- `party.js`: encouragement, styles earned by walking, and the collage at the end of a walk
- `camera.html`: the painting styles, recognition, the example (`#learn`) and Right here (`#here`)
- `lang.js`: languages and the light/dark setting. To add a language, add its block here
- `style.css`, `icons/`: shared look, logo and app icons
- `model/`, `vendor/`: recognition models, libraries and fonts

No build step, but run `python3 tools/stamp.py` before pushing. Opening the site with `#test` puts everything close together, on that phone only, until it is switched off in the menu. To run it locally: `python3 -m http.server`, then open `http://localhost:8000`. Camera and location need `localhost` or HTTPS.

## Privacy

Camera pictures are processed on the phone and never uploaded. Progress and paintings are stored in the browser only. The OpenFreeMap tile server and the Overpass API receive the general area, so they can return the map and the things on it.

## Credits

- Map: [OpenFreeMap](https://openfreemap.org), © [OpenMapTiles](https://www.openmaptiles.org/), data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Places: © OpenStreetMap contributors, through the [Overpass API](https://overpass-api.de)
- [Leaflet](https://leafletjs.com) (BSD-2-Clause), [MapLibre GL JS](https://maplibre.org) (BSD-3-Clause), [TensorFlow.js](https://www.tensorflow.org/js) (Apache-2.0)
- Fonts: Fredoka and Assistant (SIL Open Font License)
- `model/model.json`: DeepLab v3 / MobileNet v2 trained on ADE20K, from the TensorFlow model zoo, converted
- `model/whole.json`: MagicTouch interactive segmenter from Google MediaPipe, converted
