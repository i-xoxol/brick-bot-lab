# Brick Bot Lab

<a href="https://i-xoxol.github.io/brick-bot-lab/"><img align="right" width="246" alt="Bolt waves, folds his arms, and takes off as a jet" src="gallery/transform.gif"></a>

**[Play in your browser](https://i-xoxol.github.io/brick-bot-lab/)** · [Watch the 20-second movie](https://i-xoxol.github.io/brick-bot-lab/Brick-Bot.mp4) · [Download the animated model](https://i-xoxol.github.io/brick-bot-lab/Brick-Bot.glb)

Bolt began as a small, hand-built brick robot. The challenge was to make the same 55 pieces work in two shapes. Watch the red brow become a nose cone, the arms tuck alongside the cockpit, and the feet swing up into a pair of tail fins.

Drag to turn Bolt around. Pinch or scroll to zoom. Try **Pose** to move one joint at a time, then open **Build** and pull the bricks apart. Equip the twin blasters, hold **Fire!**, or see what **Surprise** does.

The app runs on phones, tablets, and computers with WebGL 2. On iPad, open the demo in Safari and choose **Share → Add to Home Screen**. Let the first load finish while online.

<br clear="right">

| Robot workshop | Jet controls |
| --- | --- |
| ![Bolt in the 3D workshop with six moves](gallery/robot.png) | ![Jet mode with the blasters packed underneath](gallery/jet.png) |
| **Moon Bunny Rescue** | **Waffles and the Big Race** |
| ![Bolt flies through glowing rings toward the Moon](gallery/flight.png) | ![Eli, Waffles and friends line up with blue wheels](gallery/race.png) |

## Two adventures

**Moon Bunny Rescue** starts when Eli spots a rabbit waving from the Moon. Pogo's buggy has lost a wheel. Should Eli fix it, or give Pogo a ride? That decision changes the next problem, the choices on screen, and the ending.

**Waffles and the Big Race** starts with a missing duck and a pair of muddy footprints. Find Waffles, then decide how everyone can join in. In one ending, even a snail has a shot at winning.

Each adventure takes about four to five minutes, plus time to decide. Three decisions lead to eight routes per story. The first choice returns as a detail near the end. The next two determine which of four endings plays.

## How it works

| Area | Implementation |
| --- | --- |
| [Model](src/robot.js) | Custom [Three.js geometry](src/bricks.js) uses an 8 mm stud pitch. The build follows photographs of the physical toy. Hidden connections and additional joints are approximations. |
| [Motion](src/motion.js) | A shared rig drives free play, transformation, and the [exporter](build.js). The binary glTF contains 16 animation clips. The two optional [blasters](src/blasters.js) are separate interactive accessories. |
| [Scenes](src/stage.js) | The [director](src/director.js) schedules camera changes, character movement, dialogue, and choices. [Figures](src/people.js) have articulated limbs, turned heads and face prints. |
| [Story graph](src/chapters.js) | [Moon](src/moon.js) and [race](src/school.js) scripts describe the speaker, scene, action and caption for each cue. [Route tests](tests/paths.js) walk every combination of choices. |
| [Sound](src/speech.js) | 149 prerecorded synthetic voice clips, [foley](sound-originals/foley.mp3) and Web Audio effects. The build places opening lines first so a story can begin while later dialogue loads. |
| [Offline play](src/sw.js) | A versioned service worker caches the game and narration. The movie and model are separate downloads. [Screen wake requests](src/awake.js) follow story playback where the device permits them. |

## Run locally

Use Node.js 22 or 24 and npm. The checked-in [docs](docs) directory is the GitHub Pages site. For a quick preview of that build, run `node server.js` and visit [localhost](http://127.0.0.1:8786/).

```sh
git clone https://github.com/i-xoxol/brick-bot-lab.git
cd brick-bot-lab
npm ci
npm run build
npm test
npm start
```

The preview server listens on loopback by default. Set `HOST` and `PORT` to change the binding. Use HTTPS for installation and offline caching on another device.

## Work on the project

- After changing the physical model, run `npm run bake` to regenerate the vertex shading, then `npm run build` to rebuild the site, icons, splash screens and GLB.
- Run `node --input-type=module -e "import {allCues} from './src/tales.js'; console.table(allCues())"` to list the captions and IDs. Match edited cues to [voices](voices) by ID. Use mono 24 kHz MP3 at 64 kbps constant bitrate. Inserting a line shifts later IDs within that story.
- `npm run test:geometry` samples over 10,000 robot poses and 10,000 story frames for intersections. These checks cover sampled motion and can miss contacts between samples.
- With Chrome installed, run `npx playwright-core install webkit` and `npm run test:browser` to check decoded speech, story routes, the wake lock lifecycle, the demo QR and offline reload. Set `CHROME_PATH` for a custom Chrome executable.
- `npm run movie` renders the optional MP4 using Chrome with H.264 and AAC WebCodecs support. Run `node tests/portfolio.js` after the movie and browser tests to refresh the gallery.

## Resources and privacy

<a href="https://i-xoxol.github.io/brick-bot-lab/"><img align="right" width="114" alt="Scan to play Brick Bot Lab" src="gallery/play.png"></a>

The public edition uses fictional names and a fictional school. All geometry, art, animation, scripts and playback assets needed to run the game are included. The voices were generated with Gemini text-to-speech during production. Playing or building requires no API key. The app includes no analytics or sign-in.

See [third-party notices](THIRD-PARTY.txt) for library and font credits. This is an independent project inspired by a handmade toy.
