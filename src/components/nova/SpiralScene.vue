<template>
  <div ref="container" class="nova-scene" :class="{ 'is-focused': selectedIndex >= 0 }">
    <!-- 卡片由 CSS2DRenderer 定位；DOM 不参与拾取（射线检测），避免移动导致的 hover 闪屏 -->
    <div ref="cardHost" class="nova-scene-cards" :class="{ 'has-hover': hoveredIndex >= 0 }">
      <div
        v-for="(c, i) in categories"
        :key="c.id"
        class="nova-cat-card nova-scene-card"
        :class="{ 'is-hover': hoveredIndex === i, 'is-selected': selectedIndex === i }"
      >
        <!-- inner 承担逐帧的近大远小缩放与倾斜 -->
        <div class="nova-cat-inner">
          <div class="nova-cat-visual">
            <div class="nova-cat-icon"><component :is="c.icon" :size="22" /></div>
            <h3>{{ c.name }}</h3>
            <p>{{ c.count }} 篇</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 聚焦后退出：也可点击空白处或按 Esc -->
    <button
      v-if="selectedIndex >= 0"
      type="button"
      class="nova-scene-back"
      @pointerdown.stop
      @click.stop="clearFocus"
    >
      <ChevronLeft :size="13" />
      返回总览
    </button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Component } from 'vue'
import { ChevronLeft } from 'lucide-vue-next'
import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

export interface CategoryItem {
  id: number
  name: string
  count: number
  icon: Component
}

const props = defineProps<{ categories: CategoryItem[] }>()
const emit = defineEmits<{
  hover: [category: CategoryItem | null]
  select: [category: CategoryItem | null]
}>()

// —— 可调参数 ——
const FUNNEL_R_BOTTOM = 100 // 漏斗底部半径（收得最紧）
const FUNNEL_R_TOP = 275    // 漏斗顶部半径（散得最开）
const FUNNEL_HEIGHT = 300   // 漏斗总高度
const FUNNEL_TURNS = 1.5    // 螺旋圈数
const FUNNEL_START = Math.PI * 0.15 // 螺旋起始角
const FUNNEL_TILT = Math.PI / 6     // 整条龙卷风向左上倾斜 30°
const CAMERA_Y = 120        // 相机高度（俯视轨道，形成前低后高）
const CAMERA_Z = 620        // 相机初始距离
const CAMERA_Z_FOCUS = 540  // 聚焦分类时相机推进到的位置
const AUTO_ROTATE = 0.0011  // 无人交互时的自动旋转速度
const CAM_Y_MIN = 30
const CAM_Y_MAX = 260
const CAM_Z_MIN = 470
const CAM_Z_MAX = 820

const container = ref<HTMLDivElement>()
const cardHost = ref<HTMLDivElement>()
const hoveredIndex = ref(-1)
const selectedIndex = ref(-1)

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let labelRenderer: CSS2DRenderer
let group: THREE.Group
let tiltGroup: THREE.Group | null = null
const cardObjects: CSS2DObject[] = []
const hitMeshes: THREE.Mesh[] = []
let starPoints: THREE.Points | null = null
let starMat: THREE.PointsMaterial | null = null
let trackDot: THREE.Mesh | null = null
let trackDotMat: THREE.MeshBasicMaterial | null = null
let frameId = 0

// 交互状态
let dragging = false
let lastX = 0
let lastY = 0
let moved = 0
let targetAngle = 0
let currentAngle = 0
let targetCamZ = CAMERA_Z
let currentCamZ = CAMERA_Z
let targetCamY = CAMERA_Y
let currentCamY = CAMERA_Y
let yawVelocity = 0
let lastInteract = 0
let lastHoverEmit = -2
let refDist = 1 // 正前方卡片到相机的距离，作为缩放基准
// 每张卡片的朝向角（度）：按其在轨道上的位置侧转，悬停时缓动回正
const turnValues: number[] = []

// 每帧复用的临时对象
const tmpWorld = new THREE.Vector3()
const tmpLook = new THREE.Vector3()
const lookCurrent = new THREE.Vector3(0, 0, 0)
const lookTarget = new THREE.Vector3(0, 0, 0)

// 射线拾取
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2(-10, -10)
let pointerActive = false

// 卡片配色：参考图那种蜜桃 → 薰衣草的渐变玻璃
const cardTints: [string, string][] = [
  ['#ffd9c2', '#cbb6f4'],
  ['#ffcfd9', '#b9b0f0'],
  ['#ffe3b8', '#d8b9ea'],
  ['#dcc9f7', '#aec8f5'],
  ['#ffd8c9', '#c2b7f4'],
]

// 卡片沿漏斗壁分布：底部小卡收得紧、顶部大卡散得开
const CARD_T_START = 0.14
const CARD_T_END = 0.88
const SIZE_FACTORS = [0.72, 0.8, 0.88, 0.98, 1.08]

/** 轨道曲线：直接复用螺线参数，卡片天然落在轨道上 */
class SnailCurve extends THREE.Curve<THREE.Vector3> {
  radialScale: number
  yShift: number
  sStart: number
  sEnd: number
  constructor(radialScale = 1, yShift = 0, sStart = 0, sEnd = 1) {
    super()
    this.radialScale = radialScale
    this.yShift = yShift
    this.sStart = sStart
    this.sEnd = sEnd
  }
  override getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    const s = this.sStart + (this.sEnd - this.sStart) * t
    const p = spiralPoint(s)
    return target.set(p.x * this.radialScale, p.y + this.yShift, p.z * this.radialScale)
  }
}

let trackCurve: SnailCurve | null = null
let auxCurve: SnailCurve | null = null

/** 龙卷风式圆锥螺旋：半径由下往上指数张开，同时持续升高 */
function spiralPoint(t: number): THREE.Vector3 {
  const theta = FUNNEL_START + t * FUNNEL_TURNS * Math.PI * 2
  const r = FUNNEL_R_BOTTOM * Math.pow(FUNNEL_R_TOP / FUNNEL_R_BOTTOM, t)
  const y = (t - 0.5) * FUNNEL_HEIGHT
  return new THREE.Vector3(r * Math.cos(theta), y, r * Math.sin(theta))
}

/** 卡片在螺旋上的位置：从漏斗底部到顶部均匀取样 */
function cardT(i: number): number {
  const n = props.categories.length
  return n > 1 ? CARD_T_START + ((CARD_T_END - CARD_T_START) * i) / (n - 1) : 0.5
}

function cardPosition(i: number): THREE.Vector3 {
  return spiralPoint(cardT(i))
}

/** 用顶点 alpha 让轨道两端渐隐；不能把颜色压黑，否则半透明黑会叠出灰黑带 */
function fadeTube(
  curve: THREE.Curve<THREE.Vector3>,
  radius: number,
  tubular: number,
  color: number,
  opacity: number,
): THREE.Mesh {
  const radial = 8
  const geo = new THREE.TubeGeometry(curve, tubular, radius, radial, false)
  const count = geo.attributes.position.count
  const colors = new Float32Array(count * 4)
  const c = new THREE.Color(color)
  for (let v = 0; v < count; v++) {
    const seg = Math.floor(v / (radial + 1))
    const t = seg / tubular
    const fade = Math.min(1, Math.min(t, 1 - t) / 0.16)
    colors[v * 4] = c.r
    colors[v * 4 + 1] = c.g
    colors[v * 4 + 2] = c.b
    colors[v * 4 + 3] = fade
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 4))
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
}

function buildTrack(): THREE.Object3D[] {
  const items: THREE.Object3D[] = []
  if (!trackCurve || !auxCurve) return items

  // 柔光 + 亮芯：同一条开放螺线，两端渐隐
  items.push(fadeTube(trackCurve, 20, 260, 0xc084fc, 0.13))
  items.push(fadeTube(trackCurve, 3, 260, 0xfff3e2, 0.9))
  // 外侧再叠一条更淡的平行螺线，强化"多圈"的层次
  items.push(fadeTube(auxCurve, 1.6, 260, 0xffe9f7, 0.26))

  // 卡片所在位置的节点光点
  props.categories.forEach((_, i) => {
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xe9d5ff,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    node.position.copy(cardPosition(i))
    items.push(node)
  })

  return items
}

/** 沿开放轨道漂移的流光，强调轨道在转 */
function buildTrackDot(): THREE.Mesh {
  trackDotMat = new THREE.MeshBasicMaterial({
    color: 0xfff1d6,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  return new THREE.Mesh(new THREE.SphereGeometry(4.6, 18, 18), trackDotMat)
}

function buildParticles(): THREE.Points {
  const count = 180
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const purple = new THREE.Color(0xd8b4fe)
  const yellow = new THREE.Color(0xfde68a)
  const white = new THREE.Color(0xffffff)
  for (let i = 0; i < count; i++) {
    const r = 160 + Math.random() * 240
    const a = Math.random() * Math.PI * 2
    positions[i * 3] = r * Math.cos(a)
    positions[i * 3 + 1] = (Math.random() - 0.5) * 560
    positions[i * 3 + 2] = r * Math.sin(a)
    const roll = Math.random()
    const c = roll > 0.8 ? yellow : roll > 0.55 ? white : purple
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  starMat = new THREE.PointsMaterial({
    size: 3.8,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    depthWrite: false,
  })
  starPoints = new THREE.Points(geo, starMat)
  return starPoints
}

function init() {
  const el = container.value!
  const w = el.clientWidth
  const h = el.clientHeight

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(50, w / h, 1, 2000)
  camera.position.set(0, CAMERA_Y, CAMERA_Z)
  camera.lookAt(0, 0, 0)
  refDist = camera.position.length()

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(w, h)
  renderer.domElement.style.position = 'absolute'
  renderer.domElement.style.inset = '0'
  renderer.domElement.style.zIndex = '1'
  el.appendChild(renderer.domElement)

  labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(w, h)
  labelRenderer.domElement.style.position = 'absolute'
  labelRenderer.domElement.style.inset = '0'
  labelRenderer.domElement.style.zIndex = '2'
  labelRenderer.domElement.style.pointerEvents = 'none'
  el.appendChild(labelRenderer.domElement)

  if (cardHost.value) labelRenderer.domElement.appendChild(cardHost.value)

  // 龙卷风：整体绕 Z 轴倾斜 30°，内部 group 继续绕漏斗轴自转
  tiltGroup = new THREE.Group()
  tiltGroup.rotation.z = FUNNEL_TILT
  scene.add(tiltGroup)

  group = new THREE.Group()
  tiltGroup.add(group)

  const cardEls = cardHost.value
    ? (Array.from(cardHost.value.children) as HTMLElement[])
    : []

  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })

  props.categories.forEach((_, i) => {
    const pos = cardPosition(i)

    // CSS2D 卡片：位置就是轨道上的节点
    const cardEl = cardEls[i]
    if (cardEl) {
      const [tintA, tintB] = cardTints[i % cardTints.length]
      cardEl.style.setProperty('--card-a', tintA)
      cardEl.style.setProperty('--card-b', tintB)
      const obj = new CSS2DObject(cardEl)
      obj.position.copy(pos)
      group.add(obj)
      cardObjects.push(obj)
    }

    // 隐形 3D 碰撞盒，随卡片缩放同步缩放
    const hit = new THREE.Mesh(new THREE.BoxGeometry(170, 230, 60), hitMat)
    hit.position.copy(pos)
    hit.userData.index = i
    group.add(hit)
    hitMeshes.push(hit)
  })

  // 龙卷风螺线：曲线比卡片范围更长，首尾多绕一小段，漏斗形态才看得出来
  trackCurve = new SnailCurve(1, 0, -0.08, 1.1)
  auxCurve = new SnailCurve(1.1, 14, -0.05, 1.06)

  buildTrack().forEach((o) => group.add(o))
  trackDot = buildTrackDot()
  group.add(trackDot)
  group.add(buildParticles())
}

/** 用射线检测当前指针下的分类卡 */
function pickIndex(): number {
  if (!pointerActive) return -1
  raycaster.setFromCamera(pointer, camera)
  const hits = raycaster.intersectObjects(hitMeshes, false)
  return hits.length ? (hits[0].object.userData.index as number) : -1
}

function setHover(idx: number) {
  if (hoveredIndex.value !== idx) hoveredIndex.value = idx
  if (lastHoverEmit !== idx) {
    lastHoverEmit = idx
    emit('hover', idx >= 0 ? props.categories[idx] ?? null : null)
  }
  if (container.value) container.value.style.cursor = idx >= 0 ? 'pointer' : dragging ? 'grabbing' : 'grab'
}

/** 点击卡片：把该卡转到正前方，镜头平滑推进并看向它 */
function focusCard(i: number) {
  if (selectedIndex.value === i) {
    clearFocus()
    return
  }
  selectedIndex.value = i
  const card = cardObjects[i]
  if (!card) return

  // 卡片世界角度 = 本地角度 - group.rotation.y，因此让 rotation.y 收敛到本地角度即可
  const localAngle = Math.atan2(card.position.x, card.position.z)
  let delta = localAngle - currentAngle
  delta = Math.atan2(Math.sin(delta), Math.cos(delta))
  targetAngle = currentAngle + delta
  targetCamZ = CAMERA_Z_FOCUS
  yawVelocity = 0
  lastInteract = performance.now()
  emit('select', props.categories[i])
}

/** 退出聚焦：镜头回到总览 */
function clearFocus() {
  if (selectedIndex.value < 0) return
  selectedIndex.value = -1
  targetCamZ = CAMERA_Z
  emit('select', null)
}

function animate() {
  frameId = requestAnimationFrame(animate)
  const now = performance.now()
  const focused = selectedIndex.value >= 0

  if (!dragging) {
    yawVelocity *= 0.92
    targetAngle += yawVelocity
    // 聚焦某个分类时暂停自动旋转，保持镜头稳定
    if (!focused && now - lastInteract > 1500) targetAngle += AUTO_ROTATE
  } else {
    yawVelocity = 0
  }

  if (dragging) {
    currentAngle = targetAngle
  } else {
    currentAngle += (targetAngle - currentAngle) * 0.09
  }
  currentCamZ += (targetCamZ - currentCamZ) * 0.06
  currentCamY += (targetCamY - currentCamY) * 0.06

  // 聚焦时镜头持续看向被选中的卡片，转场过程中也能稳稳居中
  if (focused) {
    const focusedCard = cardObjects[selectedIndex.value]
    if (focusedCard) {
      focusedCard.getWorldPosition(tmpLook)
      lookTarget.copy(tmpLook)
    }
  } else {
    lookTarget.set(0, 0, 0)
  }
  lookCurrent.lerp(lookTarget, 0.08)

  group.rotation.y = currentAngle
  camera.position.set(0, currentCamY, currentCamZ)
  camera.lookAt(lookCurrent)

  // 射线拾取（轨道在转，目标会移动，每帧检测保证不闪）
  if (!dragging) setHover(pickIndex())

  // 逐帧近大远小：距离越远缩得越小、也越淡
  cardObjects.forEach((obj, i) => {
    const el = obj.element as HTMLElement
    obj.getWorldPosition(tmpWorld)
    const dist = tmpWorld.distanceTo(camera.position)
    const depthScale = THREE.MathUtils.clamp(refDist / dist, 0.5, 1.2)
    // 越靠漏斗顶部尺寸系数越大，强化"由小到大"的龙卷风感
    const scale = depthScale * (SIZE_FACTORS[i % SIZE_FACTORS.length] ?? 1)
    const worldAngle = Math.atan2(tmpWorld.x, tmpWorld.z)
    const tilt = Math.sin(worldAngle) * 8

    // 朝向：按在轨道上的位置左右侧转；悬停 / 选中的卡片缓动回正面对镜头
    const turnedToViewer = i === hoveredIndex.value || i === selectedIndex.value
    const turnTarget = turnedToViewer ? 0 : -Math.sin(worldAngle) * 28
    const turn = (turnValues[i] ?? 0) + (turnTarget - (turnValues[i] ?? 0)) * 0.09
    turnValues[i] = turn

    el.style.setProperty('--d-scale', scale.toFixed(3))
    el.style.setProperty('--d-turn', `${turn.toFixed(2)}deg`)
    el.style.setProperty('--d-tilt', `${tilt.toFixed(2)}deg`)
    el.style.opacity = String(THREE.MathUtils.clamp(0.4 + 0.66 * scale, 0.58, 1))
    if (hitMeshes[i]) hitMeshes[i].scale.setScalar(scale)

    const boost = i === selectedIndex.value ? 4200 : i === hoveredIndex.value ? 2600 : 0
    el.style.zIndex = String(10000 - Math.round(dist) + boost)
  })

  // 轨道流光：沿开放曲线来回漂移，靠近两端时淡出
  if (trackDot && trackCurve) {
    const raw = (now * 0.000035) % 2
    const t = raw < 1 ? raw : 2 - raw
    trackCurve.getPoint(t, tmpWorld)
    trackDot.position.copy(tmpWorld)
    if (trackDotMat) trackDotMat.opacity = 0.85 * Math.min(1, Math.min(t, 1 - t) / 0.12)
  }

  // 星光：独立缓慢旋转漂移 + 呼吸闪烁
  if (starPoints) {
    starPoints.rotation.y += 0.0016
    starPoints.rotation.x = Math.sin(now * 0.0002) * 0.05
  }
  if (starMat) starMat.opacity = 0.72 + Math.sin(now * 0.0022) * 0.18

  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
}

function onResize() {
  const el = container.value
  if (!el) return
  const w = el.clientWidth
  const h = el.clientHeight
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
  labelRenderer.setSize(w, h)
}

function updatePointer(e: PointerEvent) {
  const rect = container.value!.getBoundingClientRect()
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  pointerActive = true
}

function onPointerDown(e: PointerEvent) {
  dragging = true
  moved = 0
  lastX = e.clientX
  lastY = e.clientY
  yawVelocity = 0
  lastInteract = performance.now()
  updatePointer(e)
  container.value?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  updatePointer(e)
  if (!dragging) return
  const dx = e.clientX - lastX
  const dy = e.clientY - lastY
  lastX = e.clientX
  lastY = e.clientY
  moved += Math.abs(dx) + Math.abs(dy)
  // 与鼠标同向：向右拖动，场景也向右转
  targetAngle += dx * 0.006
  targetCamY = Math.max(CAM_Y_MIN, Math.min(CAM_Y_MAX, targetCamY + dy * 0.5))
  yawVelocity = dx * 0.006
  lastInteract = performance.now()
}

function onPointerUp(e: PointerEvent) {
  const wasDrag = dragging
  dragging = false
  container.value?.releasePointerCapture?.(e.pointerId)
  lastInteract = performance.now()
  // 位移很小视为点击：命中卡片则聚焦，命中空白则退出聚焦
  if (wasDrag && moved < 6) {
    updatePointer(e)
    const idx = pickIndex()
    if (idx >= 0) focusCard(idx)
    else clearFocus()
  }
}

function onPointerLeave() {
  pointerActive = false
  if (!dragging) setHover(-1)
}

function onWheel(e: WheelEvent) {
  targetCamZ = Math.max(CAM_Z_MIN, Math.min(CAM_Z_MAX, targetCamZ + e.deltaY * 0.35))
  lastInteract = performance.now()
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') clearFocus()
}

let resizeObs: ResizeObserver | null = null

onMounted(() => {
  init()
  animate()
  const el = container.value!
  el.addEventListener('pointerdown', onPointerDown)
  el.addEventListener('pointermove', onPointerMove)
  el.addEventListener('pointerup', onPointerUp)
  el.addEventListener('pointerleave', onPointerLeave)
  el.addEventListener('wheel', onWheel, { passive: true })
  window.addEventListener('keydown', onKeyDown)
  resizeObs = new ResizeObserver(onResize)
  resizeObs.observe(el)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  const el = container.value
  if (el) {
    el.removeEventListener('pointerdown', onPointerDown)
    el.removeEventListener('pointermove', onPointerMove)
    el.removeEventListener('pointerup', onPointerUp)
    el.removeEventListener('pointerleave', onPointerLeave)
    el.removeEventListener('wheel', onWheel)
  }
  window.removeEventListener('keydown', onKeyDown)
  resizeObs?.disconnect()
  scene?.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
    if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((m) => m.dispose())
  })
  renderer?.dispose()
  if (renderer?.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement)
  if (labelRenderer?.domElement.parentNode)
    labelRenderer.domElement.parentNode.removeChild(labelRenderer.domElement)
})
</script>

<style scoped>
.nova-scene {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.nova-scene:active {
  cursor: grabbing;
}
.nova-scene-cards {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* outer 的 transform 由 CSS2DRenderer 每帧写入，不能动；
   inner 做逐帧的近大远小 + 倾斜，visual 做悬停/选中的 CSS 过渡 */
.nova-scene .nova-scene-card {
  width: 150px;
  padding: 0;
  background: transparent;
  border: 0;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  pointer-events: none;
  transition: none;
}
.nova-scene .nova-cat-inner {
  transform-origin: 50% 50%;
  /* perspective 让 rotateY 有真实的透视缩短，而不是像贴图被压扁 */
  transform: perspective(1200px) rotateY(var(--d-turn, 0deg)) rotate(var(--d-tilt, 0deg))
    scale(var(--d-scale, 1));
  will-change: transform;
  transition: none;
}

.nova-scene .nova-cat-visual {
  width: 150px;
  min-height: 200px;
  padding: 20px 14px;
  border-radius: 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  text-align: center;
  background: linear-gradient(155deg, var(--card-a, #ffd9c2) 0%, var(--card-b, #cbb6f4) 100%);
  border: 1px solid rgba(255, 255, 255, 0.78);
  box-shadow:
    0 18px 40px rgba(140, 110, 190, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
  transform: translateY(0) scale(1);
  transition:
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.38s ease,
    border-color 0.35s ease;
}
.nova-scene .nova-cat-visual .nova-cat-icon {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  margin-bottom: 2px;
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.8);
  color: #7a5ba8;
}
.nova-scene .nova-cat-visual h3 {
  font-size: 16px;
  color: #4a3d6b;
  letter-spacing: 0.02em;
}
.nova-scene .nova-cat-visual p {
  font-size: 11px;
  color: #7d6a9e;
  margin: 0;
}

/* 有卡片悬停时，其余卡片轻微后退，突出前后层次 */
.nova-scene-cards.has-hover .nova-scene-card:not(.is-hover) .nova-cat-visual {
  transform: scale(0.96);
  box-shadow: 0 10px 24px rgba(140, 110, 190, 0.18);
}

/* 悬停：卡片向前浮出 */
.nova-scene-card.is-hover .nova-cat-visual {
  transform: translateY(-12px) scale(1.08);
  border-color: rgba(255, 255, 255, 0.98);
  box-shadow:
    0 30px 62px rgba(146, 104, 189, 0.42),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

/* 选中：镜头聚焦，卡片再放大并加光环 */
.nova-scene-card.is-selected .nova-cat-visual {
  transform: translateY(-8px) scale(1.12);
  border-color: rgba(255, 255, 255, 1);
  box-shadow:
    0 34px 74px rgba(140, 96, 190, 0.48),
    0 0 0 1px rgba(255, 255, 255, 0.9),
    0 0 0 8px rgba(255, 255, 255, 0.22);
}

.nova-scene-back {
  position: absolute;
  top: 6px;
  left: 6px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(216, 180, 254, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #6b4fa8;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(150, 120, 200, 0.18);
  transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.nova-scene-back:hover {
  background: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(150, 120, 200, 0.26);
}
</style>
