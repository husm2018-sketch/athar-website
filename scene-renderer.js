import * as THREE from "./assets/vendor/three.module.min.js";
import { createEclipseScene } from "./eclipse-scene.js";

// One renderer for the visible scene. Scroll progress and ambient time are independent.
export function createSceneRenderer(onFailure) {
  const canvas = document.createElement("canvas");
  canvas.className = "scene-canvas";
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
  } catch {
    onFailure();
    return null;
  }
  document.body.append(canvas);
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 761 ? 1.35 : 1.75),
  );
  renderer.setClearColor(0x090a0b, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 7.2);
  // Procedural studio reflections: no network HDR, textures, or model downloads.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x353839);
  const panels = [];
  for (const [position, scale, color, intensity] of [
    [[-4, 3, 4], [3, 7], 0xffe6b0, 4],
    [[4, 1, 2], [2, 8], 0xffffff, 3],
    [[0, 6, -3], [7, 3], 0xe4e9eb, 3],
  ]) {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(...scale),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    );
    light.material.color.multiplyScalar(intensity);
    light.position.set(...position);
    light.lookAt(0, 0, 0);
    studio.add(light);
    panels.push(light);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.03);
  scene.environment = environment.texture;
  pmrem.dispose();
  panels.forEach((p) => {
    p.geometry.dispose();
    p.material.dispose();
  });
  scene.add(new THREE.HemisphereLight(0xffefcb, 0x10151b, 1.7));
  const key = new THREE.DirectionalLight(0xffebbf, 3.2);
  key.position.set(-3, 4, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xd9e9ff, 2);
  fill.position.set(4, 1, 4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xe8c875, 2);
  rim.position.set(1, -3, -1);
  scene.add(rim);
  const materials = {
    gold: new THREE.MeshStandardMaterial({
      color: 0xe8c875,
      metalness: 0.95,
      roughness: 0.24,
    }),
    pale: new THREE.MeshStandardMaterial({
      color: 0xf3e5bd,
      metalness: 0.72,
      roughness: 0.3,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: 0x161c20,
      metalness: 0.78,
      roughness: 0.3,
    }),
    edge: new THREE.MeshStandardMaterial({
      color: 0x444c50,
      metalness: 0.9,
      roughness: 0.23,
    }),
    green: new THREE.MeshStandardMaterial({
      color: 0x58744d,
      roughness: 0.6,
      metalness: 0.1,
    }),
    rice: new THREE.MeshStandardMaterial({
      color: 0xc9bea0,
      roughness: 0.6,
      metalness: 0.12,
    }),
    food: new THREE.MeshStandardMaterial({
      color: 0xc29a60,
      roughness: 0.45,
      metalness: 0.25,
    }),
    cyan: new THREE.MeshStandardMaterial({
      color: 0x42c9ff,
      metalness: 0.55,
      roughness: 0.3,
    }),
    lime: new THREE.MeshStandardMaterial({
      color: 0x86d74c,
      metalness: 0.55,
      roughness: 0.3,
    }),
    violet: new THREE.MeshStandardMaterial({
      color: 0xa477ff,
      metalness: 0.55,
      roughness: 0.3,
    }),
  };
  const cache = new Map();
  const geometries = new Set();
  const sceneMaterials = new Set(Object.values(materials));
  function mesh(geometry, material, parent, position = [0, 0, 0]) {
    geometries.add(geometry);
    sceneMaterials.add(material);
    const m = new THREE.Mesh(geometry, material);
    m.position.set(...position);
    parent.add(m);
    return m;
  }
  const torus = (r, t, material, parent, position) =>
    mesh(new THREE.TorusGeometry(r, t, 16, 144), material, parent, position);
  function rounded(w, h, depth, material, parent, position) {
    const r = Math.min(w, h) * 0.16;
    const s = new THREE.Shape();
    const x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      curveSegments: 10,
    });
    g.translate(0, 0, -depth / 2);
    return mesh(g, material, parent, position);
  }
  function disk(r, thickness, material, parent, position) {
    const m = mesh(
      new THREE.CylinderGeometry(r, r, thickness, 80, 1),
      material,
      parent,
      position,
    );
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function make(type) {
    const group = new THREE.Group();
    let animate = () => {};
    if (type === "hero") {
      animate = createEclipseScene(group, mesh);
    } else if (type === "clock") {
      disk(1.67, 0.22, materials.dark, group);
      disk(1.54, 0.06, materials.dark, group, [0, 0, 0.14]);
      torus(1.65, 0.032, materials.gold, group, [0, 0, 0.13]);
      torus(1.55, 0.008, materials.edge, group, [0, 0, 0.19]);
      for (let i = 0; i < 60; i++) {
        const angle = (i * Math.PI) / 30;
        const tick = mesh(
          new THREE.BoxGeometry(
            i % 5 ? 0.011 : 0.026,
            i % 5 ? 0.045 : 0.115,
            0.012,
          ),
          i % 5 ? materials.edge : materials.gold,
          group,
          [Math.sin(angle) * 1.4, Math.cos(angle) * 1.4, 0.19],
        );
        tick.rotation.z = -angle;
      }
      const hour = new THREE.Group();
      group.add(hour);
      hour.position.z = 0.24;
      rounded(0.06, 0.9, 0.025, materials.gold, hour, [0, 0.35, 0]);
      rounded(0.04, 1.28, 0.025, materials.pale, group, [0, 0.52, 0.26]);
      disk(0.065, 0.035, materials.gold, group, [0, 0, 0.29]);
      const arc = mesh(
        new THREE.TorusGeometry(1.75, 0.012, 12, 64, Math.PI / 3),
        materials.gold,
        group,
        [0, 0, 0.08],
      );
      arc.rotation.z = -Math.PI / 6;
      animate = (p, seconds) => {
        const drift = Math.sin(seconds * 0.56);
        group.rotation.set(
          -0.1 + drift * 0.07,
          -0.16 + p * 0.2 + drift * 0.14,
          0.035,
        );
        hour.rotation.z = -((Math.PI * 2) / 3);
        arc.rotation.z = -Math.PI / 6 + (1 - p) * 0.15 + seconds * 0.21;
      };
    } else if (type === "nutrition") {
      const plate = new THREE.Group();
      group.add(plate);
      disk(1.65, 0.12, materials.edge, plate);
      disk(1.6, 0.08, materials.dark, plate, [0, 0, 0.09]);
      torus(1.6, 0.026, materials.gold, plate, [0, 0, 0.14]);
      torus(1.34, 0.015, materials.edge, plate, [0, 0, 0.17]);
      for (const [x, y, r] of [
        [-0.7, 0.4, 0.28],
        [-0.9, -0.1, 0.27],
        [-0.4, -0.1, 0.33],
        [-0.5, 0.65, 0.22],
      ]) {
        const leaf = mesh(
          new THREE.SphereGeometry(r, 20, 14),
          materials.green,
          plate,
          [x, y, 0.28],
        );
        leaf.scale.z = 0.48;
      }
      const protein = rounded(
        0.85,
        0.65,
        0.16,
        materials.food,
        plate,
        [0.53, 0.35, 0.25],
      );
      protein.rotation.z = -0.3;
      for (let i = 0; i < 4; i++) {
        const line = rounded(0.7, 0.018, 0.015, materials.dark, plate, [
          0.53 + i * 0.035,
          0.13 + i * 0.12,
          0.36,
        ]);
        line.rotation.z = -0.3;
      }
      for (let i = 0; i < 20; i++) {
        const angle = i * 2.4;
        const radius = 0.08 + 0.38 * Math.sqrt(i / 20);
        const grain = mesh(
          new THREE.SphereGeometry(0.12, 10, 8),
          materials.rice,
          plate,
          [
            0.4 + Math.cos(angle) * radius,
            -0.55 + Math.sin(angle) * radius * 0.65,
            0.27,
          ],
        );
        grain.scale.set(1, 0.55, 0.55);
      }
      const nutrients = [materials.cyan, materials.lime, materials.violet].map(
        (material, i) => {
          const ring = torus(0.19, 0.026, material, group);
          ring.rotation.y = 0.3;
          return ring;
        },
      );
      animate = (p, seconds) => {
        const sway = Math.sin(seconds * 0.51);
        plate.rotation.set(
          -0.58 + p * 0.12 + sway * 0.08,
          -0.15 + sway * 0.13,
          -0.2 + p * 0.12,
        );
        plate.scale.setScalar(1 - p * 0.1);
        nutrients.forEach((ring, i) => {
          const angle = [0.7, 2.8, 4.8][i] + seconds * 0.24;
          const distance = 1.5 + p * 0.38;
          ring.position.set(
            Math.cos(angle) * distance,
            Math.sin(angle) * distance * 0.82,
            0.25 + p * 0.2,
          );
        });
        group.scale.setScalar(1.02);
      };
    } else if (type === "prep") {
      const trays = [];
      for (let i = 0; i < 4; i++) {
        const tray = new THREE.Group();
        group.add(tray);
        trays.push(tray);
        rounded(1.35, 0.94, 0.19, materials.dark, tray);
        rounded(1.36, 0.95, 0.025, materials.gold, tray, [0, 0, 0.12]);
        rounded(1.29, 0.88, 0.04, materials.dark, tray, [0, 0, 0.145]);
        rounded(0.48, 0.64, 0.08, materials.food, tray, [-0.29, 0, 0.21]);
        for (const [x, y] of [
          [0.26, 0.2],
          [0.35, -0.08],
          [0.12, -0.19],
        ]) {
          const green = mesh(
            new THREE.SphereGeometry(0.16, 16, 10),
            materials.green,
            tray,
            [x, y, 0.23],
          );
          green.scale.z = 0.5;
        }
      }
      animate = (p, seconds) => {
        trays.forEach((tray, i) => {
          const spread = 0.45 + p * 0.55;
          const lift = Math.sin(seconds * 0.81 + i * 1.3);
          tray.position.set(
            (i % 2 ? 0.8 : -0.8) * spread,
            (i < 2 ? 0.61 : -0.61) * spread + lift * 0.085,
            (3 - i) * 0.1 * (1 - p) + lift * 0.08,
          );
          tray.rotation.z = -0.12 + lift * 0.045;
        });
        group.rotation.set(
          -0.23,
          -0.15 + p * 0.12 + Math.sin(seconds * 0.53) * 0.08,
          -0.04,
        );
        group.scale.setScalar(1.1);
      };
    } else if (type === "cycling") {
      const bars = [];
      const values = [2200, 1800, 2100, 1900, 2300, 1700, 2000];
      for (let i = 0; i < 7; i++) {
        const g = new THREE.Group();
        group.add(g);
        g.position.x = (i - 3) * 0.48;
        const bar = rounded(0.28, 1, 0.22, materials.gold, g);
        bars.push(bar);
      }
      const base = rounded(
        3.65,
        0.018,
        0.36,
        materials.edge,
        group,
        [0, -0.95, -0.02],
      );
      animate = (p, seconds) => {
        bars.forEach((bar, i) => {
          // The seven evenly spaced phases sum to zero, preserving the weekly total.
          const wave =
            Math.sin(seconds * 0.76 + (i * Math.PI * 2) / bars.length) * 0.14;
          const h = (2000 + (values[i] - 2000) * p) / 1000 + wave;
          bar.scale.y = h;
          bar.position.y = -0.95 + h / 2;
        });
        group.rotation.set(-0.08, -0.23, 0);
        base.visible = true;
      };
    } else if (type === "workout") {
      const dumbbell = new THREE.Group();
      group.add(dumbbell);
      const rod = mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 3.5, 32),
        materials.edge,
        dumbbell,
      );
      rod.rotation.z = Math.PI / 2;
      for (let i = -7; i <= 7; i++) {
        const grip = torus(0.123, 0.008, materials.dark, dumbbell, [
          i * 0.045,
          0,
          0,
        ]);
        grip.rotation.y = Math.PI / 2;
      }
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const x = side * (0.94 + i * 0.24);
          const radius = i === 1 ? 0.74 : 0.62;
          const weight = mesh(
            new THREE.CylinderGeometry(radius, radius, 0.21, 64, 1),
            materials.dark,
            dumbbell,
            [x, 0, 0],
          );
          weight.rotation.z = Math.PI / 2;
          const trim = torus(
            radius - 0.025,
            0.013,
            i === 1 ? materials.gold : materials.edge,
            dumbbell,
            [x + side * 0.113, 0, 0],
          );
          trim.rotation.y = Math.PI / 2;
        }
      }
      animate = (p, seconds) => {
        dumbbell.rotation.set(
          0.25 + p * 0.3 + Math.sin(seconds * 0.62) * 0.16,
          0.24 + Math.sin(seconds * 0.54) * 0.31,
          -0.27 + p * 0.08 + Math.sin(seconds * 0.67) * 0.09,
        );
        dumbbell.position.y = Math.sin(seconds * 0.79) * 0.08;
        group.scale.setScalar(1.05);
      };
    } else if (type === "progress") {
      const points = [
        [-1.9, -0.85, 0],
        [-1.2, -0.65, 0.1],
        [-0.5, -0.18, 0],
        [0.2, -0.1, 0.1],
        [1, 0.6, -0.1],
        [1.8, 1.05, 0],
      ].map((v) => new THREE.Vector3(...v));
      const curve = new THREE.CatmullRomCurve3(points);
      mesh(
        new THREE.TubeGeometry(curve, 120, 0.032, 12, false),
        materials.edge,
        group,
      );
      const trail = mesh(
        new THREE.TubeGeometry(curve, 120, 0.038, 12, false),
        materials.gold,
        group,
      );
      const count = trail.geometry.index.count;
      const markers = points.map((v) =>
        mesh(
          new THREE.SphereGeometry(0.065, 18, 12),
          materials.gold,
          group,
          v.toArray(),
        ),
      );
      const tracer = mesh(
        new THREE.SphereGeometry(0.085, 18, 12),
        materials.pale,
        group,
      );
      animate = (p, seconds) => {
        const progress = 0.25 + p * 0.75;
        const pass = (1 - Math.cos(seconds * 0.96)) / 2;
        curve.getPointAt(progress * pass, tracer.position);
        trail.geometry.setDrawRange(0, Math.floor((count * progress) / 6) * 6);
        markers.forEach((m, i) => {
          m.visible = i / (markers.length - 1) <= progress;
        });
        group.rotation.set(-0.07, -0.12, 0);
      };
    }
    animate(0, 0);
    scene.add(group);
    return { group, animate };
  }
  let active = null,
    activeModel = null,
    progress = 0.4,
    targetProgress = 0.4;
  let frame = 0,
    disposed = false,
    pointerX = 0,
    pointerY = 0,
    targetX = 0,
    targetY = 0;
  let lastWidth = 0,
    lastHeight = 0;
  let frameCount = 0;
  let motionPaused = false;
  let ambientSeconds = 0;
  let lastTick = 0;

  function clearActive() {
    active?.classList.remove("is-live");
    active = null;
    lastTick = 0;
    canvas.hidden = true;
  }

  function draw(now) {
    frame = 0;
    if (disposed || document.hidden || !active || !activeModel) return;
    const rect = active.getBoundingClientRect();
    const headerHeight = innerWidth < 761 ? 70 : 82;
    if (
      rect.bottom <= headerHeight ||
      rect.top >= innerHeight ||
      rect.width <= 0 ||
      rect.height <= 0
    ) {
      clearActive();
      return;
    }
    const eclipse = active.dataset.scene === "hero";
    const ambientRunning = !motionPaused;
    const inputMoving =
      Math.abs(targetProgress - progress) > 0.001 ||
      Math.abs(targetX - pointerX) > 0.001 ||
      Math.abs(targetY - pointerY) > 0.001;
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    const resized = width !== lastWidth || height !== lastHeight;
    if (
      ambientRunning &&
      innerWidth < 761 &&
      !resized &&
      !inputMoving &&
      lastTick &&
      now - lastTick < 28
    ) {
      invalidate();
      return;
    }
    if (ambientRunning && lastTick)
      ambientSeconds += Math.min((now - lastTick) / 1000, 0.08);
    lastTick = ambientRunning ? now : 0;

    if (resized) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      lastWidth = width;
      lastHeight = height;
    }
    const totality = Math.sin(progress * Math.PI);
    camera.position.z = eclipse
      ? Math.max(8.0, (10.45 - totality * 1.1) / camera.aspect)
      : 7.2;
    progress += (targetProgress - progress) * 0.18;
    pointerX += (targetX - pointerX) * 0.13;
    pointerY += (targetY - pointerY) * 0.13;
    activeModel.group.rotation.set(0, 0, 0);
    activeModel.animate(progress, ambientSeconds, camera.position.z);
    activeModel.group.rotation.y += pointerX * (eclipse ? 0.028 : 0.075);
    activeModel.group.rotation.x += pointerY * (eclipse ? 0.021 : 0.045);
    canvas.hidden = false;
    renderer.render(scene, camera);
    frameCount++;
    active.classList.add("is-live");
    if (ambientRunning || inputMoving) invalidate();
  }
  function invalidate() {
    if (!disposed && !frame && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function update(stage, p) {
    if (disposed) return;
    if (!stage) {
      clearActive();
      return;
    }
    if (stage !== active) {
      active?.classList.remove("is-live");
      active = stage;
      active.append(canvas);
      lastTick = 0;
      const type = stage.dataset.scene;
      if (!cache.has(type)) cache.set(type, make(type));
      cache.forEach((model) => {
        model.group.visible = model === cache.get(type);
      });
      activeModel = cache.get(type);
      progress = p;
    }
    targetProgress = motionPaused ? progress : p;
    invalidate();
  }
  function move(e) {
    if (!active || e.pointerType !== "mouse" || innerWidth < 761) return;
    if (motionPaused) return;
    targetX = (e.clientX / innerWidth - 0.5) * 2;
    targetY = (e.clientY / innerHeight - 0.5) * 2;
    invalidate();
  }
  function visibility() {
    lastTick = 0;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else invalidate();
  }
  function setMotionPaused(paused) {
    motionPaused = paused;
    lastTick = 0;
    if (paused) {
      targetProgress = progress;
      targetX = pointerX;
      targetY = pointerY;
    }
    invalidate();
  }
  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    clearActive();
    document.removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", visibility);
    geometries.forEach((g) => g.dispose());
    sceneMaterials.forEach((m) => m.dispose());
    environment.dispose();
    renderer.dispose();
    canvas.remove();
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    destroy();
    onFailure();
  });
  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  return {
    update,
    destroy,
    setMotionPaused,
    get frameCount() {
      return frameCount;
    },
    get scene() {
      return active?.dataset.scene ?? null;
    },
    get progress() {
      return active ? progress : null;
    },
  };
}
