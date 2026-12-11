# TheStatic.tv DCL SDK - STANDARD Tier Template

STANDARD tier template with video screen, Guide UI, and Chat for your Decentraland scene.

## What This Example Shows

- **Video Screen** - Stream video with automatic fallback
- **Guide UI** - Browse channels and select videos (the VIDEOS button)
- **Chat UI** - Real-time messaging with other viewers
- **Static Radio** - Free radio stations (the RADIO button)
- **Visitor Tracking** - Session analytics included
- **Live status** - the status board on the west wall shows the session, the time, IN SCENE or OUTSIDE with your position, and the players in and near the scene (the SDK's `getSceneBounds` and `isPlayerInBounds`)
- **Features board** - two columns, what the tier gives you in the scene and on thestatic.tv
- **On thestatic.tv** - your dashboard's visitor stats for the scene: who is in it now, visits, time and returns, day by day

## SDK Tiers

| Tier | Price | Features |
|------|-------|----------|
| **FREE** | $0 | Session tracking only |
| **STANDARD** | $10/mo | Video + Guide + Chat - THIS TEMPLATE |
| **PRO** | $15/mo | + Admin Panel (with DCL Live Streaming), Scene Panel on thestatic.tv |

## Quick Start

```bash
npm install
npm start
```

The scene works in a local preview right away with a Standard demo key (in `DELETE_THIS_DEMO.ts`). A deployed scene needs its own key, which you get at [thestatic.tv/dashboard](https://thestatic.tv/dashboard): the demo key is refused outside a preview.

## Use Your Own Key

1. Get a key at [thestatic.tv/dashboard](https://thestatic.tv/dashboard) (the DCL Scenes tab) and upgrade it to Standard (new keys start free)
2. Open `src/index.ts` and replace `dcls_YOUR_API_KEY_HERE` with your key
3. Register the scene's parcel (or its World name) on the dashboard: chat, watch time and likes are signed requests that thestatic.tv checks against the scene deployed there
4. Delete `DELETE_THIS_DEMO.ts` (it's just for the demo) and its imports at the top of `src/index.ts`, and pass your key to `StaticTVClient` directly

## Video Screen Setup

You control video playback - SDK tells you what to play via callbacks:

```typescript
// 1. Create your screen entity
const videoScreen = engine.addEntity()
Transform.create(videoScreen, {
  position: Vector3.create(8, 3, 14.9),
  scale: Vector3.create(7.2, 4.05, 0.01)  // 16:9 aspect, thin box
})
MeshRenderer.setBox(videoScreen)

// 2. Your playback functions
function playVideoOnScreen(url: string) {
  VideoPlayer.createOrReplace(videoScreen, { src: url, playing: true })
  Material.setPbrMaterial(videoScreen, {
    texture: Material.Texture.Video({ videoPlayerEntity: videoScreen })
  })
}

// 3. Initialize SDK with callbacks
staticTV = new StaticTVClient({
  apiKey: 'dcls_YOUR_API_KEY_HERE',
  onVideoPlay: (url) => playVideoOnScreen(url),
  onVideoStop: () => stopVideoOnScreen(),
  guideUI: { onVideoSelect: handleVideoSelect },
  chatUI: { position: 'right' }
})
```

## Static Radio

Standard and Pro scenes get a **RADIO** button with Static Radio's free stations. Nothing plays on
arrival: a visitor picks a station. A station picked stops the video, and a video started pauses
the radio until it ends. The radio plays on the deployed scene registered to your key; a local
preview shows the panel and says so.

```typescript
staticTV = new StaticTVClient({
  apiKey: 'dcls_YOUR_API_KEY_HERE',
  // radio: { autoplay: true, station: 'chill' },  // start a station on arrival
  // radio: false,                                 // no radio at all (a scene with its own)
  ...
})
```

Your own toolbar buttons start at `staticTV.firstSceneSlot`, so none lands on RADIO.

## Project Structure

```
thestatic-dcl-standard/
├── src/
│   ├── index.ts              # Your scene (THIS IS WHAT YOU NEED)
│   └── DELETE_THIS_DEMO.ts   # Demo key and visuals - DELETE when using your own key
├── scene.json                # Scene metadata
└── package.json              # Dependencies
```

## Commands

| Command | Description |
|---------|-------------|
| `npm start` | Run locally in preview mode |
| `npm run build` | Build for production |
| `npm run deploy` | Deploy to Decentraland |
| `npm run deploy:test` | Deploy to a Decentraland World (needs a World name you own in `scene.json`; none is set) |

## Tier Comparison

| Feature | Free | Standard (This) | Pro |
|---------|------|-----------------|-----|
| Session Tracking | Yes | Yes | Yes |
| Video Screen | No | Yes | Yes |
| Guide UI | No | Yes | Yes |
| Chat UI | No | Yes | Yes |
| Static Radio | No | Yes | Yes |
| Admin Panel | No | No | Yes |
| DCL Live Streaming (in the Admin Panel) | No | No | Yes |
| Visitor stats on your thestatic.tv dashboard | Yes | Yes | Yes |
| Scene Panel on thestatic.tv (the Admin Panel in your browser, visitor analytics) | No | No | Yes |

## Other Templates

| Template | Tier | Features |
|----------|------|----------|
| **[Free](https://github.com/thestatic-tv/thestatic-dcl-free)** | FREE | Session tracking only |
| **[Pro](https://github.com/thestatic-tv/thestatic-dcl-pro)** | PRO | + Admin Panel (with DCL Live Streaming), Scene Panel on thestatic.tv |

## Resources

- [Get API Key](https://thestatic.tv/dashboard)
- [SDK on npm](https://www.npmjs.com/package/@thestatic-tv/dcl-sdk)
- [thestatic.tv](https://thestatic.tv)
