# CLAUDE.md: TheStatic.tv STANDARD tier template

Notes for an AI assistant (or you) working in a clone of this template. The README is the full walkthrough.

## What this is

A starter Decentraland scene (SDK 7) connected to [thestatic.tv](https://thestatic.tv) through the [`@thestatic-tv/dcl-sdk`](https://www.npmjs.com/package/@thestatic-tv/dcl-sdk) package on its STANDARD tier: a video screen fed by thestatic.tv's channels, the Guide UI (the on-screen VIDEOS button), the Chat UI (CHAT), Static Radio's free stations (RADIO), watch time and visitor analytics, and on thestatic.tv the dashboard's visitor stats for the scene.

## Files

- `src/index.ts`: the scene. It builds the screen, plays what the SDK hands it and draws the SDK's UI.
- `src/DELETE_THIS_DEMO.ts`: a demo key and the demo visuals (floor, frame, the features board, buttons, the live status board: the session, IN SCENE or OUTSIDE with your position, the players in and near the scene). When you use your own key, delete it and its imports at the top of `index.ts`, and pass your key to `StaticTVClient` directly.
- `scene.json`: parcels, spawn point, title. `package.json`: the SDK and Decentraland's tools.
- Code style: the Prettier settings in `package.json` (no semicolons, single quotes, 120 columns).

## How the SDK is wired

```typescript
staticTV = new StaticTVClient({
  apiKey: 'dcls_YOUR_API_KEY_HERE',  // the template wraps it in getDemoKey() until you delete the demo file
  onVideoPlay: (url) => playVideoOnScreen(url),
  onVideoStop: () => stopVideoOnScreen(),
  guideUI: { onVideoSelect: handleVideoSelect },
  chatUI: { position: 'right' }
})
```

- The scene owns the screen: the SDK says what to play through `onVideoPlay` and `onVideoStop`. With the key alone, a guide pick plays nowhere.
- The guide and chat exist only once the session's answer names the tier, so `main()` starts them in `staticTV.onFeaturesReady()`.
- `ReactEcsRenderer.setUiRenderer` draws `staticTV.guideUI`, `staticTV.chatUI`, `staticTV.radioComponent()` and `staticTV.noticeComponent()`; without it none of them appear.
- Static Radio is on for a Standard or Pro key: nothing plays until a visitor picks a station, a pick stops the video and a video pauses the radio. `radio: { autoplay: true, station: 'chill' }` starts one on arrival; `radio: false` turns it off. It plays only on the deployed scene registered to the key.
- Your own toolbar buttons start at `staticTV.firstSceneSlot`, so none lands on RADIO.

## Run it

```bash
npm install
npm start              # local preview; the demo key works until you add yours
npm run build          # build the scene
npm run deploy         # deploy to Decentraland
```

## Your key

1. Get a key at [thestatic.tv/dashboard](https://thestatic.tv/dashboard) (the DCL Scenes tab). Every key starts with `dcls_`; its tier is set on the key, not by the prefix, and Standard is a paid tier.
2. Put it in `src/index.ts` in place of `dcls_YOUR_API_KEY_HERE`.
3. Register the scene's parcel (or its World name) on the dashboard. Chat, watch time and likes are signed requests that thestatic.tv checks against the scene deployed where you registered it; without the registration none of them work.

## Deploy

- `npm run deploy` publishes to the parcels in `scene.json` (`0,0` here). Set them to land you own or may deploy to first.
- `npm run deploy:test` deploys to Decentraland Worlds instead, and needs a World name you own in `scene.json` (`"worldConfiguration": { "name": "yourname.dcl.eth" }`). The template sets none.

## SDK docs

The SDK's README is its documentation: on its npm page, https://www.npmjs.com/package/@thestatic-tv/dcl-sdk, and after `npm install` at `node_modules/@thestatic-tv/dcl-sdk/README.md` (its types in `dist/index.d.ts` beside it). Tiers and pricing: [thestatic.tv/info](https://thestatic.tv/info).

## Other tiers

| Template | Has |
|---|---|
| [Free](https://github.com/thestatic-tv/thestatic-dcl-free) | Visitor tracking only |
| [Pro](https://github.com/thestatic-tv/thestatic-dcl-pro) | Everything here, plus the in-scene Admin Panel (with Decentraland's Live Streaming, DCL STREAM) and the Scene Panel on thestatic.tv |
