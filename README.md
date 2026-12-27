# Paint by Walking (מה לא שייך)

A walking game for the phone browser, in Hebrew and English. The neighbourhood map is grey. Each round picks three real things nearby (a bench, a drinking fountain, a bin, an artwork). Walk to one, open the camera, and find it: the street turns into a painting and only that thing stays real. Tap it, it joins the painting, and that part of the map fills with colour.

משחק הליכה לדפדפן בטלפון, בעברית ובאנגלית. מפת השכונה אפורה, וכל חפץ אמיתי שמוצאים צובע חלק ממנה.

## Files

- `index.html`: the map, rounds, walking distance
- `camera.html`: the painting styles, recognition, and free play
- `lang.js`: language choice and translation helper
- `model/`, `vendor/`: recognition models and libraries

No build step. To run it locally: `python3 -m http.server`, then open `http://localhost:8000`. Camera and location need `localhost` or HTTPS.

## Privacy

Camera pictures are processed on the phone and never uploaded. Progress and paintings are stored in the browser only. OpenStreetMap's tile servers and the Overpass API receive the general area, so they can return the map and the things on it.

## Credits

- Map and places: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, through the [Overpass API](https://overpass-api.de)
- [Leaflet](https://leafletjs.com) (BSD-2-Clause), [TensorFlow.js](https://www.tensorflow.org/js) (Apache-2.0)
- `model/model.json`: DeepLab v3 / MobileNet v2 trained on ADE20K, from the TensorFlow model zoo, converted
- `model/whole.json`: MagicTouch interactive segmenter from Google MediaPipe, converted
