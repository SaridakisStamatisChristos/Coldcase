# Coldcase

**Every link is a murder that really happened. Work out who did it.**

Coldcase makes murder mysteries. For each one it lives through a whole evening first: twelve people move through ten places, one of them is killed, and the clues are read off what actually took place. Before you see the case, a solver proves that the evidence leaves exactly one possible killer.

![The Circus Fortuna at night, and the inside of its big top](docs/coldcase.png)

## How it plays

- **Search** ten hand-drawn rooms in one of five settings: a marsh village, a snowed-in night train, an island hotel, a theatre or a circus on its last night.
- **Question** eleven suspects. Some lie to hide a private secret, some forget things, one may confess to protect somebody, and one is a killer.
- **Put evidence to people.** Catch someone with a secret and they will tell you what they really saw.
- **Use the timeline.** It lines up every story against every sighting, and marks when the murder and the theft of the weapon can have happened.
- **Pin the board.** Drag cards about and tie them together with red string.
- **Accuse** someone, with the place and the weapon. Then watch the evening replayed as it really happened, and save it as a video.

There is one shared case each day and no limit on new ones. A link such as `#2.train.quiet-heron-412` always opens the same case, so you can race a friend. Everything runs in the browser: no server, account or tracking. Progress is kept on your own device.

## Run it

Needs Node 20.19 or newer.

```sh
npm ci
npm run dev          # http://localhost:5173
npm run build        # static site in dist/
npm run build:single # one self-contained file, dist-single/coldcase.html
```

To put it online with GitHub Pages: set **Settings > Pages > Source** to **GitHub Actions**, then run **Publish site** from the Actions tab.

## Tests

```sh
npm run check           # types, unit tests, build
npm run test:e2e        # plays whole cases in a real browser, desktop and phone sizes
npm run sweep -- 2500   # make and check 2500 cases in each setting
```

For the browser tests, first run `npx playwright install chromium`, or set `CHROMIUM_PATH` to a Chrome you already have.

[docs/DESIGN.md](docs/DESIGN.md) explains how a case is made, why it is fair, what was measured and what was not. **It gives nothing away about any particular case.**

## License

MIT. Bundled parts keep their own: [mediabunny](https://mediabunny.dev) (MPL-2.0) writes the video files; the typefaces Grenze Gotisch, Alegreya Sans and Reenie Beanie are under the SIL Open Font License.
