/**
 * ===========================================================================
 *    DELETE THIS ENTIRE FILE WHEN BUILDING YOUR OWN SCENE
 * ===========================================================================
 *
 * This file contains:
 * - Demo API key (for testing without your own key)
 * - Demo scene visuals (floor, frame, features board, buttons, live status board)
 *
 * None of this is needed for video/chat to work.
 * Just delete this file and use your own API key in index.ts
 *
 * ===========================================================================
 */

import {
  engine,
  Transform,
  MeshRenderer,
  MeshCollider,
  Material,
  TextShape,
  pointerEventsSystem,
  InputAction,
  PlayerIdentityData,
  TextAlignMode,
  executeTask
} from '@dcl/sdk/ecs'
import { Color4, Vector3, Quaternion } from '@dcl/sdk/math'
import { openExternalUrl } from '~system/RestrictedActions'
import { getSceneBounds, getParcelRects, isPlayerInBounds, getPlayerPosition } from '@thestatic-tv/dcl-sdk'
import * as index from './index'

// ===========================================================================
// DEMO KEY - Delete getDemoKey and just use your key directly in index.ts
// ===========================================================================

// Base64 decoder (no external dependencies)
const decodeB64 = (s: string): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  let r = ''
  for (let i = 0; i < s.length; i += 4) {
    const a = chars.indexOf(s[i]), b = chars.indexOf(s[i + 1])
    const c = chars.indexOf(s[i + 2]), d = chars.indexOf(s[i + 3])
    r += String.fromCharCode((a << 2) | (b >> 4))
    if (c !== -1) r += String.fromCharCode(((b & 15) << 4) | (c >> 2))
    if (d !== -1) r += String.fromCharCode(((c & 3) << 6) | d)
  }
  return r
}

// Demo key configuration (obfuscated) - STANDARD tier
const demoConfig = {
  id: 'standard-demo-key',
  data: 'FxcNHTtTQwdOVFZUCxtdUUtEF1daUAREUx9WAVlXSQlUQENGAg=='
}

// Decode the demo key
const decodeDemoKey = (): string => {
  const decoded = decodeB64(demoConfig.data)
  let result = ''
  for (let i = 0; i < decoded.length; i++) {
    result += String.fromCharCode(decoded.charCodeAt(i) ^ demoConfig.id.charCodeAt(i % demoConfig.id.length))
  }
  return result
}

/**
 * Get API key - returns your key if provided, otherwise uses demo key.
 * Demo keys only work in preview mode at coordinates 0,0.
 */
export const getDemoKey = (userKey: string): string => {
  if (userKey && !userKey.includes('your_key') && !userKey.includes('YOUR_')) {
    return userKey
  }
  return decodeDemoKey()
}

// ===========================================================================
// DEMO VISUALS - All of this is just for the demo scene
// ===========================================================================
const COLORS = {
  cyan: Color4.create(0, 0.9, 0.9, 1),
  cyanGlow: Color4.create(0, 0.4, 0.4, 1),
  darkPanel: Color4.create(0.08, 0.08, 0.1, 1),
  green: Color4.create(0, 1, 0.5, 1),
  greenGlow: Color4.create(0, 0.5, 0.25, 1),
  magenta: Color4.create(1, 0, 0.8, 1),
  red: Color4.create(1, 0.2, 0.2, 1),
  redGlow: Color4.create(0.5, 0.1, 0.1, 1),
  yellow: Color4.create(1, 0.85, 0, 1),
  white: Color4.create(1, 1, 1, 1)
}

// Floor
const floor = engine.addEntity()
Transform.create(floor, { position: Vector3.create(8, 0, 8), scale: Vector3.create(16, 0.1, 16) })
MeshRenderer.setBox(floor)
MeshCollider.setBox(floor)
Material.setPbrMaterial(floor, { albedoColor: COLORS.darkPanel })

// Video screen frame (decorative)
const videoFrame = engine.addEntity()
Transform.create(videoFrame, { position: Vector3.create(8, 3, 15), scale: Vector3.create(7.5, 4.3, 0.15) })
MeshRenderer.setBox(videoFrame)
Material.setPbrMaterial(videoFrame, { albedoColor: COLORS.cyan, emissiveColor: COLORS.cyanGlow, emissiveIntensity: 2 })

// Video label background
const videoLabelBack = engine.addEntity()
Transform.create(videoLabelBack, { position: Vector3.create(8, 0.7, 14.85), scale: Vector3.create(6, 0.6, 0.1) })
MeshRenderer.setBox(videoLabelBack)
Material.setPbrMaterial(videoLabelBack, { albedoColor: COLORS.darkPanel })

// Video label (export to index for updating)
const videoLabelEntity = engine.addEntity()
Transform.create(videoLabelEntity, { position: Vector3.create(8, 0.7, 14.7), rotation: Quaternion.fromEulerDegrees(0, 0, 0) })
TextShape.create(videoLabelEntity, { text: 'Click VIDEOS to browse channels', fontSize: 1.5, textColor: COLORS.cyan, width: 10 })
index.setVideoLabel(videoLabelEntity)

// Info Panel (south edge, opposite video screen): the features board, the Pro template's, in two columns: what works
// in the scene on the left, what thestatic.tv gives the scene's owner on the web on the right
const infoPanelBack = engine.addEntity()
Transform.create(infoPanelBack, { position: Vector3.create(8, 3, 1), scale: Vector3.create(8.4, 3.9, 0.15) })
MeshRenderer.setBox(infoPanelBack)
Material.setPbrMaterial(infoPanelBack, { albedoColor: COLORS.darkPanel })

const infoPanelFrame = engine.addEntity()
Transform.create(infoPanelFrame, { position: Vector3.create(8, 3, 0.9), scale: Vector3.create(8.6, 4.1, 0.05) })
MeshRenderer.setBox(infoPanelFrame)
Material.setPbrMaterial(infoPanelFrame, { albedoColor: COLORS.cyan, emissiveColor: COLORS.cyanGlow, emissiveIntensity: 2 })

const titleText = engine.addEntity()
Transform.create(titleText, { position: Vector3.create(8, 4.55, 1.2), rotation: Quaternion.fromEulerDegrees(0, 180, 0) })
TextShape.create(titleText, { text: 'STANDARD FEATURES', fontSize: 2.5, textColor: COLORS.cyan, width: 20 })

// One text per row, anchored at its left edge, so the rows line up. The board faces into the scene (its text rotated
// 180), so a row runs toward -x and the visitor's left column is the one at the larger x.
const BOARD_ROWS = { leftX: 11.5, rightX: 7.5, headerY: 4.0, topY: 3.6, step: 0.29, font: 1.35, z: 1.2 }

function boardText(x: number, y: number, text: string, fontSize: number, color: Color4) {
  const row = engine.addEntity()
  Transform.create(row, { position: Vector3.create(x, y, BOARD_ROWS.z), rotation: Quaternion.fromEulerDegrees(0, 180, 0) })
  TextShape.create(row, { text, fontSize, textColor: color, textAlign: TextAlignMode.TAM_MIDDLE_LEFT })
}

function boardColumn(x: number, header: string, color: Color4, rows: string[]) {
  boardText(x, BOARD_ROWS.headerY, header, 1.7, color)
  rows.forEach((row, i) => boardText(x, BOARD_ROWS.topY - i * BOARD_ROWS.step, row, BOARD_ROWS.font, COLORS.white))
}

boardColumn(BOARD_ROWS.leftX, 'IN YOUR SCENE', COLORS.cyan, [
  'Channel Guide - Live streams & videos',
  'Real-time Chat - Talk to viewers',
  'Static Radio - Free music stations',
  'Watch Metrics - Track watch time'
])
// The web side: the dashboard's scene card, for every key
boardColumn(BOARD_ROWS.rightX, 'ON THESTATIC.TV', COLORS.magenta, [
  'Visitor Stats - Visits, time, returns',
  'In Scene Now - Who is here, live',
  'Daily Activity - Day by day'
])

const tryText = engine.addEntity()
Transform.create(tryText, { position: Vector3.create(8, 2.2, 1.2), rotation: Quaternion.fromEulerDegrees(0, 180, 0) })
TextShape.create(tryText, { text: 'Click VIDEOS, CHAT or RADIO to try!', fontSize: 1.4, textColor: COLORS.white, width: 20 })

// Buttons
const dashboardButton = engine.addEntity()
Transform.create(dashboardButton, { position: Vector3.create(6, 1.5, 1.1), scale: Vector3.create(3, 0.7, 0.1) })
MeshRenderer.setBox(dashboardButton)
MeshCollider.setBox(dashboardButton)
Material.setPbrMaterial(dashboardButton, { albedoColor: COLORS.green, emissiveColor: COLORS.greenGlow, emissiveIntensity: 1 })
const dashboardButtonText = engine.addEntity()
Transform.create(dashboardButtonText, { position: Vector3.create(6, 1.5, 1.25), rotation: Quaternion.fromEulerDegrees(0, 180, 0) })
TextShape.create(dashboardButtonText, { text: 'GET API KEY', fontSize: 1.5, textColor: COLORS.darkPanel, width: 10 })
pointerEventsSystem.onPointerDown(
  { entity: dashboardButton, opts: { button: InputAction.IA_POINTER, hoverText: 'Get your API key' } },
  () => { openExternalUrl({ url: 'https://thestatic.tv/dashboard' }) }
)

const githubButton = engine.addEntity()
Transform.create(githubButton, { position: Vector3.create(10, 1.5, 1.1), scale: Vector3.create(3, 0.7, 0.1) })
MeshRenderer.setBox(githubButton)
MeshCollider.setBox(githubButton)
Material.setPbrMaterial(githubButton, { albedoColor: COLORS.cyan, emissiveColor: COLORS.cyanGlow, emissiveIntensity: 1 })
const githubButtonText = engine.addEntity()
Transform.create(githubButtonText, { position: Vector3.create(10, 1.5, 1.25), rotation: Quaternion.fromEulerDegrees(0, 180, 0) })
TextShape.create(githubButtonText, { text: 'VIEW CODE', fontSize: 1.5, textColor: COLORS.darkPanel, width: 10 })
pointerEventsSystem.onPointerDown(
  { entity: githubButton, opts: { button: InputAction.IA_POINTER, hoverText: 'View source code' } },
  () => { openExternalUrl({ url: 'https://github.com/thestatic-tv/thestatic-dcl-standard' }) }
)

// Status Board (west wall): the session, where you stand and who else is here, the Pro template's live rows.
// IN SCENE vs SESSION: the session starts as soon as the scene loads, so it can be ACTIVE while you stand outside the
// parcels (nearby). thestatic.tv counts the visit only once you step inside (the first heartbeat that says in scene).
// Its text faces into the scene (rotated 270), so a row runs toward +z and the visitor's left is the smaller z.
const statusBoardBack = engine.addEntity()
Transform.create(statusBoardBack, { position: Vector3.create(2, 2.6, 8), scale: Vector3.create(0.15, 3.4, 6) })
MeshRenderer.setBox(statusBoardBack)
Material.setPbrMaterial(statusBoardBack, { albedoColor: COLORS.darkPanel })

const statusBoardFrame = engine.addEntity()
Transform.create(statusBoardFrame, { position: Vector3.create(1.9, 2.6, 8), scale: Vector3.create(0.05, 3.6, 6.2) })
MeshRenderer.setBox(statusBoardFrame)
Material.setPbrMaterial(statusBoardFrame, { albedoColor: COLORS.cyan, emissiveColor: COLORS.cyanGlow, emissiveIntensity: 2 })

function statusText(z: number, y: number, text: string, fontSize: number, color: Color4) {
  const entity = engine.addEntity()
  Transform.create(entity, { position: Vector3.create(2.2, y, z), rotation: Quaternion.fromEulerDegrees(0, 270, 0) })
  TextShape.create(entity, { text, fontSize, textColor: color, width: 6 })
  return entity
}

function statusOrbAt(y: number) {
  const entity = engine.addEntity()
  Transform.create(entity, { position: Vector3.create(2.15, y, 5.6), scale: Vector3.create(0.25, 0.25, 0.25) })
  MeshRenderer.setSphere(entity)
  Material.setPbrMaterial(entity, { albedoColor: COLORS.yellow, emissiveColor: COLORS.yellow, emissiveIntensity: 3 })
  return entity
}

statusText(8, 3.85, 'LIVE STATUS', 1.8, COLORS.cyan)

// Session: green while active, red when not, and how long it has run
const statusOrb = statusOrbAt(3.2)
const sessionValue = statusText(7.3, 3.2, 'SESSION: CONNECTING...', 1.4, COLORS.yellow)
const timeValue = statusText(9.7, 3.2, 'TIME: 00:00', 1.4, COLORS.white)

// Location: green in the scene's parcels, red outside, and your position in the scene's own coordinates (x, z; one
// parcel is 0 to 16)
const locationOrb = statusOrbAt(2.6)
const locationValue = statusText(7.3, 2.6, 'LOCATION: --', 1.4, COLORS.yellow)
const positionValue = statusText(9.7, 2.6, 'POS: (--, --)', 1.4, COLORS.cyan)

// Players: everyone the scene can see, inside its parcels or nearby
const playersValue = statusText(8, 2.0, 'PLAYERS: --', 1.3, COLORS.white)

statusText(8, 1.4, 'A visit counts once you step inside', 1.1, Color4.Gray())

// The scene's parcels, read once (the SDK's own in-scene check, the one its session uses)
let sceneBounds: Awaited<ReturnType<typeof getSceneBounds>> = null
executeTask(async () => {
  sceneBounds = await getSceneBounds()
})

// A position inside the scene's parcels, with the SDK's half-meter margin at the edges
function inParcels(p: { x: number; z: number }): boolean {
  return getParcelRects().some(
    (r) => p.x >= r.minX - 0.5 && p.x <= r.maxX + 0.5 && p.z >= r.minZ - 0.5 && p.z <= r.maxZ + 0.5
  )
}

function setOrb(orb: ReturnType<typeof statusOrbAt>, on: boolean) {
  Material.setPbrMaterial(orb, {
    albedoColor: on ? COLORS.green : COLORS.red,
    emissiveColor: on ? COLORS.greenGlow : COLORS.redGlow,
    emissiveIntensity: 4
  })
}

// Update system for status
let sessionTime = 0
let lastUpdate = 0
engine.addSystem((dt: number) => {
  if (!index.staticTV) return
  if (index.staticTV.session?.isSessionActive()) sessionTime += dt
  lastUpdate += dt
  if (lastUpdate < 0.5) return
  lastUpdate = 0

  const isActive = index.staticTV.session?.isSessionActive() ?? false
  TextShape.getMutable(sessionValue).text = isActive ? 'SESSION: ACTIVE' : 'SESSION: INACTIVE'
  TextShape.getMutable(sessionValue).textColor = isActive ? COLORS.green : COLORS.red
  setOrb(statusOrb, isActive)
  const mins = Math.floor(sessionTime / 60)
  const secs = Math.floor(sessionTime % 60)
  TextShape.getMutable(timeValue).text = `TIME: ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

  const inScene = sceneBounds !== null && isPlayerInBounds(sceneBounds)
  TextShape.getMutable(locationValue).text = inScene ? 'LOCATION: IN SCENE' : 'LOCATION: OUTSIDE'
  TextShape.getMutable(locationValue).textColor = inScene ? COLORS.green : COLORS.red
  setOrb(locationOrb, inScene)
  const pos = getPlayerPosition()
  if (pos) TextShape.getMutable(positionValue).text = `POS: (${pos.x.toFixed(0)}, ${pos.z.toFixed(0)})`

  // You are counted by the same check as LOCATION
  let playersIn = inScene ? 1 : 0
  let playersNearby = inScene ? 0 : 1
  for (const [entity, , transform] of engine.getEntitiesWith(PlayerIdentityData, Transform)) {
    if (entity === engine.PlayerEntity) continue
    if (inParcels(transform.position)) playersIn++
    else playersNearby++
  }
  TextShape.getMutable(playersValue).text = `PLAYERS: ${playersIn} IN SCENE, ${playersNearby} NEARBY`
})

