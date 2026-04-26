import './style.css'
import * as THREE from 'three'

document.querySelector('#app').innerHTML = `
  <main class="layout">
    <section class="panel copy">
      <p class="eyebrow">Демонстрація для дитини</p>
      <h1>Що таке перспектива?</h1>
      <p class="lead">
        На полі стоїть будиночок. Посувай повзунок і дивись: коли камера
        від'їжджає назад, будиночок здається меншим. Але каміння, дерева й
        стовпчики теж змінюються разом із ним, тому видно, що це ми віддаляємось,
        а не предмет стискається.
      </p>

      <div class="controls" aria-label="Керування камерою">
        <label for="distance" class="control-label">Відстань до будиночка</label>
        <input id="distance" type="range" min="8" max="1000" step="1" value="14" />
        <div class="distance-row">
          <span>Близько</span>
          <strong id="distance-value">14 м</strong>
          <span>Далеко</span>
        </div>
      </div>

      <ul class="tips">
        <li>Будиночок не змінює свій справжній розмір.</li>
        <li>Ми змінюємо лише положення камери.</li>
        <li>Навколишні предмети допомагають це помітити.</li>
      </ul>
    </section>

    <section class="panel stage-panel" id="stage-panel">
      <div class="stage-copy">
        <p>Уяви, що ми сидимо в літаючому апараті й дивимось на світ крізь ілюмінатор.</p>
        <button id="fullscreen-toggle" class="fullscreen-toggle" type="button">
          На весь екран
        </button>
      </div>
      <div class="cockpit" aria-hidden="true">
        <div class="fullscreen-console fullscreen-console-top">
          <div class="console-cluster">
            <span class="console-label">Навігація</span>
            <span class="console-screen">PERSPECTIVE</span>
          </div>
          <div class="console-lights">
            <span class="console-light is-green"></span>
            <span class="console-light is-amber"></span>
            <span class="console-light is-red"></span>
          </div>
        </div>
        <div class="fullscreen-console fullscreen-console-left">
          <span class="console-dial"></span>
          <span class="console-dial"></span>
          <span class="console-slider"></span>
        </div>
        <div class="fullscreen-console fullscreen-console-right">
          <span class="console-slider"></span>
          <span class="console-dial"></span>
          <span class="console-dial"></span>
        </div>
        <div class="fullscreen-console fullscreen-console-bottom">
          <div class="console-throttle"></div>
          <div class="console-buttons">
            <span class="console-button is-blue"></span>
            <span class="console-button is-red"></span>
            <span class="console-button is-yellow"></span>
            <span class="console-button is-green"></span>
          </div>
          <div class="console-readout">Огляд місцевості</div>
        </div>
        <div class="cockpit-rivets"></div>
        <div class="porthole-shell">
          <div class="porthole-glass">
            <canvas id="scene" aria-label="Three.js сцена з перспективою"></canvas>
            <button id="porthole-exit" class="porthole-exit" type="button">
              Вийти
            </button>
            <div class="porthole-hint">
              <span>F - повний екран</span>
              <span>← → або ↑ ↓ - змінити відстань</span>
            </div>
            <div class="porthole-reflection"></div>
            <div class="porthole-vignette"></div>
          </div>
        </div>
        <div class="cockpit-panel">
          <span>Лівий ілюмінатор</span>
          <span>Висота польоту: умовна</span>
          <span>Режим: спостереження</span>
        </div>
      </div>
    </section>
  </main>
`

const canvas = document.querySelector('#scene')
const distanceSlider = document.querySelector('#distance')
const distanceValue = document.querySelector('#distance-value')
const fullscreenToggle = document.querySelector('#fullscreen-toggle')
const portholeExit = document.querySelector('#porthole-exit')
const stagePanel = document.querySelector('#stage-panel')
const minDistance = Number(distanceSlider.min)
const maxDistance = Number(distanceSlider.max)

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
scene.background = new THREE.Color('#dbeeff')
scene.fog = new THREE.Fog('#dbeeff', 180, 1400)

const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 3000)
const lookTarget = new THREE.Vector3(0, 2.3, 0)
let currentDistance = Number(distanceSlider.value)
let targetDistance = currentDistance
let cameraVelocity = 0

const CAMERA_RESPONSE = 0.08
const CAMERA_MAX_SPEED = (maxDistance - minDistance) * CAMERA_RESPONSE
const CAMERA_ACCELERATION = 0.18
const CAMERA_SETTLE_EPSILON = 0.01

function clampDistance(distance) {
  return Math.min(maxDistance, Math.max(minDistance, distance))
}

function setTargetDistance(distance) {
  targetDistance = clampDistance(distance)
  distanceSlider.value = String(targetDistance)
  updateDistanceLabel()
}

function updateDistanceLabel() {
  if (targetDistance >= 1000) {
    distanceValue.textContent = '1 км'
    return
  }

  distanceValue.textContent = `${Math.round(targetDistance)} м`
}

function placeCamera(distance) {
  camera.position.set(distance * 0.18, 3.4 + distance * 0.06, distance)
  camera.lookAt(lookTarget)
}

updateDistanceLabel()
placeCamera(currentDistance)

const ambientLight = new THREE.HemisphereLight('#fff9ef', '#7aa66d', 1.8)
scene.add(ambientLight)

const sunLight = new THREE.DirectionalLight('#fff4d6', 2.4)
sunLight.position.set(8, 14, 10)
sunLight.castShadow = true
sunLight.shadow.mapSize.set(2048, 2048)
sunLight.shadow.camera.near = 0.5
sunLight.shadow.camera.far = 50
sunLight.shadow.camera.left = -18
sunLight.shadow.camera.right = 18
sunLight.shadow.camera.top = 18
sunLight.shadow.camera.bottom = -18
scene.add(sunLight)

const field = new THREE.Mesh(
  new THREE.PlaneGeometry(2800, 2800),
  new THREE.MeshStandardMaterial({ color: '#88b96d' }),
)
field.rotation.x = -Math.PI / 2
field.receiveShadow = true
scene.add(field)

const path = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 1800),
  new THREE.MeshStandardMaterial({ color: '#c7b28a' }),
)
path.rotation.x = -Math.PI / 2
path.position.set(0, 0.01, 420)
scene.add(path)

const house = new THREE.Group()

const houseBody = new THREE.Mesh(
  new THREE.BoxGeometry(3.2, 2.6, 3.2),
  new THREE.MeshStandardMaterial({ color: '#d86f54' }),
)
houseBody.position.y = 1.3
houseBody.castShadow = true
houseBody.receiveShadow = true
house.add(houseBody)

const roof = new THREE.Mesh(
  new THREE.ConeGeometry(2.6, 2, 4),
  new THREE.MeshStandardMaterial({ color: '#6c3f2d' }),
)
roof.rotation.y = Math.PI / 4
roof.position.y = 3.55
roof.castShadow = true
house.add(roof)

const door = new THREE.Mesh(
  new THREE.BoxGeometry(0.75, 1.4, 0.12),
  new THREE.MeshStandardMaterial({ color: '#4f3527' }),
)
door.position.set(0, 0.72, 1.66)
house.add(door)

const windowGeometry = new THREE.BoxGeometry(0.55, 0.55, 0.1)
const windowMaterial = new THREE.MeshStandardMaterial({ color: '#f7eb93', emissive: '#e3c347' })
;[-0.95, 0.95].forEach((x) => {
  const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial)
  windowMesh.position.set(x, 1.6, 1.66)
  house.add(windowMesh)
})

scene.add(house)

function makeGirl(x, z) {
  const girl = new THREE.Group()

  const dress = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.65, 12),
    new THREE.MeshStandardMaterial({ color: '#ef6f9c' }),
  )
  dress.position.y = 0.45
  dress.castShadow = true
  girl.add(dress)

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 16),
    new THREE.MeshStandardMaterial({ color: '#f1c49a' }),
  )
  head.position.y = 0.88
  head.castShadow = true
  girl.add(head)

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 16, 16, 0, Math.PI * 2, 0, Math.PI / 1.8),
    new THREE.MeshStandardMaterial({ color: '#5b3928' }),
  )
  hair.position.y = 0.94
  hair.castShadow = true
  girl.add(hair)

  const legGeometry = new THREE.CylinderGeometry(0.035, 0.035, 0.38, 10)
  const legMaterial = new THREE.MeshStandardMaterial({ color: '#3a4a62' })
  ;[-0.08, 0.08].forEach((offsetX) => {
    const leg = new THREE.Mesh(legGeometry, legMaterial)
    leg.position.set(offsetX, 0.16, 0)
    leg.castShadow = true
    girl.add(leg)
  })

  girl.position.set(x, 0, z)
  scene.add(girl)
}

function makeDog(x, z) {
  const dog = new THREE.Group()

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.28, 0.24),
    new THREE.MeshStandardMaterial({ color: '#c49354' }),
  )
  body.position.y = 0.2
  body.castShadow = true
  dog.add(body)

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.2, 0.18),
    new THREE.MeshStandardMaterial({ color: '#bf8750' }),
  )
  head.position.set(0.32, 0.28, 0)
  head.castShadow = true
  dog.add(head)

  const earGeometry = new THREE.BoxGeometry(0.05, 0.12, 0.04)
  const earMaterial = new THREE.MeshStandardMaterial({ color: '#6b442c' })
  ;[-0.05, 0.05].forEach((offsetZ) => {
    const ear = new THREE.Mesh(earGeometry, earMaterial)
    ear.position.set(0.33, 0.38, offsetZ)
    ear.castShadow = true
    dog.add(ear)
  })

  const legGeometry = new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8)
  ;[-0.16, 0.16].forEach((offsetX) => {
    ;[-0.07, 0.07].forEach((offsetZ) => {
      const leg = new THREE.Mesh(legGeometry, earMaterial)
      leg.position.set(offsetX, 0.08, offsetZ)
      leg.castShadow = true
      dog.add(leg)
    })
  })

  const tail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.03, 0.22, 8),
    earMaterial,
  )
  tail.rotation.z = -0.9
  tail.position.set(-0.28, 0.3, 0)
  tail.castShadow = true
  dog.add(tail)

  dog.position.set(x, 0, z)
  dog.rotation.y = 0.35
  scene.add(dog)
}

makeGirl(-1.1, 3.4)
makeDog(1.35, 3.1)

function makeHouse(x, z, scale = 1, wallColor = '#d9a066') {
  const sideHouse = new THREE.Group()

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(3.2 * scale, 2.6 * scale, 3.2 * scale),
    new THREE.MeshStandardMaterial({ color: wallColor }),
  )
  body.position.y = 1.3 * scale
  body.castShadow = true
  body.receiveShadow = true
  sideHouse.add(body)

  const sideRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.6 * scale, 2 * scale, 4),
    new THREE.MeshStandardMaterial({ color: '#6c3f2d' }),
  )
  sideRoof.rotation.y = Math.PI / 4
  sideRoof.position.y = 3.55 * scale
  sideRoof.castShadow = true
  sideHouse.add(sideRoof)

  const sideDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.75 * scale, 1.4 * scale, 0.12 * scale),
    new THREE.MeshStandardMaterial({ color: '#4f3527' }),
  )
  sideDoor.position.set(0, 0.72 * scale, 1.66 * scale)
  sideHouse.add(sideDoor)

  ;[-0.95, 0.95].forEach((offsetX) => {
    const sideWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.55 * scale, 0.55 * scale, 0.1 * scale),
      windowMaterial,
    )
    sideWindow.position.set(offsetX * scale, 1.6 * scale, 1.66 * scale)
    sideHouse.add(sideWindow)
  })

  sideHouse.position.set(x, 0, z)
  scene.add(sideHouse)
}

function makeTree(x, z, scale = 1) {
  const tree = new THREE.Group()

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.2 * scale, 1.4 * scale, 12),
    new THREE.MeshStandardMaterial({ color: '#7a4d2f' }),
  )
  trunk.position.y = 0.7 * scale
  trunk.castShadow = true
  tree.add(trunk)

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(0.9 * scale, 2.1 * scale, 16),
    new THREE.MeshStandardMaterial({ color: '#3f8b4f' }),
  )
  leaves.position.y = 2.05 * scale
  leaves.castShadow = true
  tree.add(leaves)

  tree.position.set(x, 0, z)
  scene.add(tree)
}

;[
  [-8, -4, 1.2],
  [-11, 6, 0.9],
  [8.5, -6, 1.1],
  [11, 5, 1],
  [-5.5, 10, 0.85],
  [5.5, 11, 0.95],
].forEach(([x, z, scale]) => makeTree(x, z, scale))

;[
  [-24, 28, 1.4],
  [24, 32, 1.35],
  [-42, 80, 1.8],
  [38, 88, 1.7],
  [-70, 150, 2.2],
  [74, 168, 2.1],
  [-110, 260, 2.8],
  [112, 278, 2.7],
  [-180, 420, 3.6],
  [190, 455, 3.4],
  [-280, 650, 4.3],
  [300, 705, 4.1],
  [-420, 930, 5],
  [460, 980, 4.8],
].forEach(([x, z, scale]) => makeTree(x, z, scale))

;[
  [-36, 56, 0.95, '#d3b27a'],
  [34, 64, 0.9, '#c98f72'],
  [-62, 130, 1.15, '#e2b07d'],
  [68, 146, 1.1, '#d89c8f'],
  [-118, 240, 1.35, '#c9a36b'],
  [126, 268, 1.3, '#b9806f'],
  [-210, 400, 1.7, '#d6a768'],
  [220, 438, 1.6, '#c38d78'],
  [-340, 640, 2, '#c89e6f'],
  [360, 690, 1.95, '#d2ad84'],
].forEach(([x, z, scale, color]) => makeHouse(x, z, scale, color))

const fenceMaterial = new THREE.MeshStandardMaterial({ color: '#d8d1bb' })
for (let index = -4; index <= 4; index += 1) {
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.22), fenceMaterial)
  leftPost.position.set(-2.8, 0.45, 8 + index * 2.1)
  leftPost.castShadow = true
  scene.add(leftPost)

  const rightPost = leftPost.clone()
  rightPost.position.x = 2.8
  scene.add(rightPost)
}

const stoneMaterial = new THREE.MeshStandardMaterial({ color: '#a0a5ad', roughness: 1 })
;[
  [-3.6, 2.8],
  [-4.2, 5.1],
  [3.4, 2.4],
  [4.4, 5.3],
  [-6.6, 7.8],
  [6.8, 8.2],
].forEach(([x, z]) => {
  const stone = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), stoneMaterial)
  stone.scale.set(1.2, 0.7, 1)
  stone.position.set(x, 0.24, z)
  stone.castShadow = true
  stone.receiveShadow = true
  scene.add(stone)
})

const skyBand = new THREE.Mesh(
  new THREE.SphereGeometry(2400, 32, 32),
  new THREE.MeshBasicMaterial({ color: '#edf7ff', side: THREE.BackSide }),
)
scene.add(skyBand)

function resizeRenderer() {
  const { clientWidth, clientHeight } = canvas
  renderer.setSize(clientWidth, clientHeight, false)
  camera.aspect = clientWidth / clientHeight
  camera.updateProjectionMatrix()
}

function updateFullscreenUi() {
  const isFullscreen = document.fullscreenElement === stagePanel
  document.body.classList.toggle('is-porthole-fullscreen', isFullscreen)
  fullscreenToggle.textContent = isFullscreen ? 'Вийти з повного екрана' : 'На весь екран'
  fullscreenToggle.setAttribute('aria-pressed', String(isFullscreen))
  portholeExit.hidden = !isFullscreen
  resizeRenderer()
}

distanceSlider.addEventListener('input', (event) => {
  setTargetDistance(Number(event.target.value))
})

fullscreenToggle.addEventListener('click', async () => {
  if (document.fullscreenElement === stagePanel) {
    await document.exitFullscreen()
    return
  }

  await stagePanel.requestFullscreen()
})

portholeExit.addEventListener('click', async () => {
  if (document.fullscreenElement === stagePanel) {
    await document.exitFullscreen()
  }
})

document.addEventListener('keydown', async (event) => {
  const target = event.target
  if (target instanceof HTMLElement) {
    const tagName = target.tagName
    if (target.isContentEditable || tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'BUTTON') {
      return
    }
  }

  const distanceStep = event.shiftKey ? 50 : 10
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault()
    setTargetDistance(targetDistance - distanceStep)
    return
  }

  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault()
    setTargetDistance(targetDistance + distanceStep)
    return
  }

  if (event.key.toLowerCase() !== 'f' || event.repeat) {
    return
  }

  event.preventDefault()

  if (document.fullscreenElement === stagePanel) {
    await document.exitFullscreen()
    return
  }

  await stagePanel.requestFullscreen()
})

window.addEventListener('resize', resizeRenderer)
document.addEventListener('fullscreenchange', updateFullscreenUi)
resizeRenderer()
updateFullscreenUi()

function animate() {
  const remainingDistance = targetDistance - currentDistance
  const desiredVelocity = THREE.MathUtils.clamp(
    remainingDistance * CAMERA_RESPONSE,
    -CAMERA_MAX_SPEED,
    CAMERA_MAX_SPEED,
  )

  if (Math.abs(remainingDistance) < CAMERA_SETTLE_EPSILON && Math.abs(cameraVelocity) < CAMERA_SETTLE_EPSILON) {
    currentDistance = targetDistance
    cameraVelocity = 0
  } else {
    const velocityDelta = THREE.MathUtils.clamp(
      desiredVelocity - cameraVelocity,
      -CAMERA_ACCELERATION,
      CAMERA_ACCELERATION,
    )

    cameraVelocity += velocityDelta

    if (Math.abs(remainingDistance) <= Math.abs(cameraVelocity)) {
      currentDistance = targetDistance
      cameraVelocity = 0
    } else {
      currentDistance += cameraVelocity
    }
  }

  placeCamera(currentDistance)

  renderer.render(scene, camera)
  window.requestAnimationFrame(animate)
}

animate()
