import * as THREE from "./assets/vendor/three.module.min.js";

const PLANET_RADIUS = 1.38;
const CORONA_DEPTH = 1.52;
const TAU = 2 * Math.PI;

const positionVertex = /* glsl */ `
  varying vec3 vLocal;

  void main() {
    vLocal = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const coronaFragment = /* glsl */ `
  uniform float uRadius;
  uniform float uAngle;
  uniform float uTime;
  uniform float uLight;
  varying vec3 vLocal;

  void main() {
    vec2 point = vLocal.xy;
    float angle = atan(point.y, point.x);
    vec2 direction = normalize(point + 0.0001);
    float offset = 0.009 * sin(angle * 17.0 + uTime * 0.09);
    float distanceFromLimb = length(point) - uRadius + offset;
    float outside = max(distanceFromLimb, 0.0);
    float edge = exp(-abs(distanceFromLimb) * 114.0);
    float nearLimb = exp(-outside * 35.0) * smoothstep(-0.032, 0.012, distanceFromLimb);
    vec2 keyDirection = vec2(cos(uAngle), sin(uAngle));
    float key = pow(max(dot(direction, keyDirection), 0.0), 10.0);
    float fill = pow(max(dot(direction, -keyDirection), 0.0), 6.0);
    float strands = 0.63 + 0.18 * sin(angle * 34.0 + outside * 8.0)
                        + 0.19 * sin(angle * 67.0 - outside * 16.0);
    float haze = exp(-outside * 5.2) * smoothstep(-0.024, 0.04, distanceFromLimb);
    float prominence = exp(-outside * 3.8) * (key * 0.22 + fill * 0.08) * strands;
    float alpha = edge * (0.52 + key * 0.42 + fill * 0.16)
                + nearLimb * (0.19 + key * 0.47 + fill * 0.16)
                + haze * (0.16 + strands * 0.14) + prominence;
    vec3 amber = vec3(0.80, 0.42, 0.12);
    vec3 bright = vec3(1.0, 0.91, 0.66);
    vec3 color = mix(amber, bright, clamp(edge * 0.9 + nearLimb * key * 0.66, 0.0, 1.0));
    float disc = 1.0 - smoothstep(-0.019, 0.012, distanceFromLimb);
    float texture = 0.5 + 0.5 * sin(point.x * 26.0 + sin(point.y * 18.0))
                             * sin(point.y * 33.0 - point.x * 12.0 + uTime * 0.16);
    float surfaceLight = 0.45 + 0.32 * exp(-abs(distanceFromLimb) * 2.2)
                              + texture * 0.09;
    vec3 surface = mix(vec3(0.67, 0.31, 0.085), vec3(1.0, 0.82, 0.45), surfaceLight);
    color = mix(color, surface, disc * (1.0 - edge * 0.65));
    alpha = max(alpha, disc);
    float edgeFade = 1.0 - smoothstep(2.55, 3.15, length(point));
    gl_FragColor = vec4(color, clamp(alpha * edgeFade * uLight, 0.0, 1.0));
  }
`;

const planetVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec4 positionInView = modelViewMatrix * vec4(position, 1.0);
    vLocal = position;
    vNormal = normalize(normalMatrix * normal);
    vView = -positionInView.xyz;
    gl_Position = projectionMatrix * positionInView;
  }
`;

const planetFragment = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 normal = normalize(vNormal);
    float facing = max(dot(normal, normalize(vView)), 0.0);
    float rim = pow(1.0 - facing, 5.0);
    float side = max(dot(normal, normalize(vec3(-0.85, 0.6, 0.14))), 0.0);
    float surface = sin(vLocal.x * 29.0 + sin(vLocal.y * 15.0) * 2.0)
                  * sin(vLocal.y * 24.0 + vLocal.z * 16.0);
    vec3 graphite = vec3(0.020, 0.024, 0.031);
    vec3 darkLight = vec3(0.036, 0.038, 0.042) * side;
    vec3 rimLight = vec3(0.12, 0.071, 0.027) * rim * (0.48 + 0.52 * side);
    gl_FragColor = vec4(graphite + darkLight + rimLight + surface * 0.0035, 1.0);
  }
`;

const orbitFragment = /* glsl */ `
  uniform float uAzimuth;
  uniform float uOpacity;
  uniform float uDirection;
  varying vec3 vLocal;

  void main() {
    float angle = atan(vLocal.y, vLocal.x);
    float difference = mod(uAzimuth - angle + 3.14159265, 6.28318531) - 3.14159265;
    float trail = exp(-abs(difference) * 3.9) * mix(0.23, 1.0, step(0.0, difference * uDirection));
    float highlight = exp(-abs(difference) * 14.0);
    vec3 color = mix(vec3(0.61, 0.43, 0.22), vec3(1.0, 0.88, 0.59), max(trail, highlight));
    gl_FragColor = vec4(color, clamp(uOpacity + trail * 0.61 + highlight * 0.27, 0.0, 1.0));
  }
`;

// The sphere writes depth so each orbit passes behind it and reappears in front.
export function createEclipseScene(group, addMesh) {
  const coronaMaterial = new THREE.ShaderMaterial({
    vertexShader: positionVertex,
    fragmentShader: coronaFragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uRadius: { value: 1.68 },
      uAngle: { value: 0.85 },
      uTime: { value: 0 },
      uLight: { value: 0.9 },
    },
  });
  addMesh(new THREE.PlaneGeometry(6.4, 6.4), coronaMaterial, group, [
    0,
    0,
    -CORONA_DEPTH,
  ]);
  const planet = addMesh(
    new THREE.SphereGeometry(PLANET_RADIUS, 72, 48),
    new THREE.ShaderMaterial({
      vertexShader: planetVertex,
      fragmentShader: planetFragment,
    }),
    group,
  );

  const beadMaterial = new THREE.MeshBasicMaterial({
    color: 0xffedbf,
    toneMapped: false,
  });
  const paths = [
    {
      radius: 2.32,
      tilt: 1.07,
      roll: -0.34,
      yaw: -0.16,
      speed: 0.38,
      start: 0.34,
      opacity: 0.35,
    },
    {
      radius: 2.08,
      tilt: 0.97,
      roll: 0.88,
      yaw: 0.21,
      speed: -0.27,
      start: 3.85,
      opacity: 0.24,
    },
  ].map((path, index) => {
    const track = new THREE.Group();
    group.add(track);
    const material = new THREE.ShaderMaterial({
      vertexShader: positionVertex,
      fragmentShader: orbitFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uAzimuth: { value: path.start },
        uOpacity: { value: path.opacity },
        uDirection: { value: Math.sign(path.speed) },
      },
    });
    addMesh(
      new THREE.TorusGeometry(path.radius, index === 0 ? 0.013 : 0.009, 8, 200),
      material,
      track,
    );
    const bead = addMesh(
      new THREE.SphereGeometry(index === 0 ? 0.037 : 0.027, 20, 14),
      beadMaterial,
      track,
    );
    return { ...path, track, material, bead };
  });

  return function animate(progress, seconds = 0, distance = 8.5) {
    const cover = THREE.MathUtils.smoothstep(progress, 0, 0.46);
    const uncover = THREE.MathUtils.smoothstep(progress, 0.54, 1);
    const offset = -0.54 * (1 - cover) + 0.68 * uncover;
    planet.position.set(offset, -0.08 * offset, 0);
    planet.rotation.y = seconds * 0.035 + progress * 0.8;

    // The rear disc matches the moon's apparent size at totality.
    const projectedRadius =
      (PLANET_RADIUS * (distance + CORONA_DEPTH)) /
      Math.sqrt(distance ** 2 - PLANET_RADIUS ** 2);
    coronaMaterial.uniforms.uRadius.value = projectedRadius + 0.025;
    coronaMaterial.uniforms.uAngle.value =
      0.84 + Math.sin(seconds * 0.16) * 0.16 + progress * 1.7;
    coronaMaterial.uniforms.uTime.value = seconds;
    coronaMaterial.uniforms.uLight.value = 0.96 + 0.08 * (cover - uncover);

    paths.forEach((path, index) => {
      const drift = Math.sin(seconds * (index === 0 ? 0.27 : 0.21) + index);
      const sweep = progress - 0.5;
      path.track.position.copy(planet.position);
      path.track.rotation.set(
        path.tilt + drift * 0.07 + sweep * (index === 0 ? -0.38 : 0.52),
        path.yaw + drift * 0.055 + sweep * 0.4,
        path.roll + drift * 0.065 + sweep * (index === 0 ? -0.72 : 0.65),
      );
      const angle =
        (path.start +
          seconds * path.speed +
          progress * (index === 0 ? 1.9 : -1.4)) %
        TAU;
      path.material.uniforms.uAzimuth.value = angle;
      path.bead.position.set(
        Math.cos(angle) * path.radius,
        Math.sin(angle) * path.radius,
        0,
      );
    });
  };
}
