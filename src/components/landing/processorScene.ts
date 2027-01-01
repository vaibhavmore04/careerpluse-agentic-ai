import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferGeometry, CanvasTexture, Color,
  CylinderGeometry, DirectionalLight, Group, InstancedMesh, Line, LineBasicMaterial,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry,
  PointLight, Scene, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';

export function mountProcessorScene(view: HTMLElement, host: HTMLElement, unavailable: () => void) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearColor(0x000000, 0);
  view.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 40);
  camera.position.set(0, 2.3, 8.6);
  camera.lookAt(0, 0.05, 0);
  const ambient = new AmbientLight(0xb1c4ff, 1.45);
  scene.add(ambient);

  const key = new DirectionalLight(0xe8eaff, 3.8);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0x7c3aed, 4.2);
  rim.position.set(3, 2, -3);
  const underlight = new PointLight(0x38bdf8, 15, 7);
  underlight.position.set(0, -1, 1.2);
  scene.add(key, rim, underlight);

  const world = new Group();
  scene.add(world);
  const processor = new Group();
  world.add(processor);

  const alloy = new MeshStandardMaterial({ color: 0x6779b4, metalness: .76, roughness: .24 });
  const edge = new MeshStandardMaterial({
    color: 0x33246c, metalness: .53, roughness: .28, emissive: 0x5127c4, emissiveIntensity: .65,
  });
  const pin = new MeshStandardMaterial({
    color: 0xadbcf7, roughness: .29, metalness: .62, emissive: 0x403889, emissiveIntensity: .45,
  });
  const cyan = new MeshBasicMaterial({ color: 0x38bdf8 });
  const violet = new MeshBasicMaterial({ color: 0xa78bfa });
  const plate = (width: number, depth: number, z: number, material: MeshStandardMaterial | MeshBasicMaterial) => {
    const piece = new Mesh(new BoxGeometry(width, width, depth), material);
    piece.position.z = z;
    processor.add(piece);
  };
  plate(2.07, .27, -.06, alloy);
  plate(1.98, .12, .09, edge);
  plate(1.88, .025, .156, violet);
  plate(1.79, .08, .169, alloy);
  plate(1.69, .09, .211, edge);

  const lead = new InstancedMesh(new BoxGeometry(.115, .41, .10), pin, 44);
  const shoes = new InstancedMesh(new BoxGeometry(.103, .12, .08), cyan, 44);
  const transform = new Object3D();
  for (let i = 0; i < 44; i++) {
    const side = Math.floor(i / 11);
    const along = (i % 11 - 5) * .159;
    transform.rotation.z = side * Math.PI / 2;
    transform.position.set(along, 1.13, -.055).applyAxisAngle(new Vector3(0, 0, 1), transform.rotation.z);
    transform.updateMatrix();
    lead.setMatrixAt(i, transform.matrix);
    transform.position.set(along, 1.306, -.06).applyAxisAngle(new Vector3(0, 0, 1), transform.rotation.z);
    transform.updateMatrix();
    shoes.setMatrixAt(i, transform.matrix);
  }
  processor.add(lead, shoes);

  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = faceCanvas.height = 512;
  const ink = faceCanvas.getContext('2d')!;
  function paintFace(dark: boolean) {
    const fill = ink.createLinearGradient(0, 0, 512, 512);
    ink.shadowBlur = 0;
    fill.addColorStop(0, dark ? '#414144' : '#303d80');
    fill.addColorStop(.45, dark ? '#19191c' : '#131b42');
    fill.addColorStop(1, dark ? '#302319' : '#231047');
    ink.fillStyle = fill;
    ink.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 17; i++) {
      const y = 28 + i * 28;
      const x = 53 + (i * 23 % 76);
      for (const side of [1, -1]) {
        ink.save();
        if (side === -1) { ink.translate(512, 0); ink.scale(-1, 1); }
        ink.strokeStyle = i % 3 === 0 ? (dark ? '#e8b86d' : '#6bbbea') : (dark ? '#886035' : '#535496');
        ink.lineWidth = 2;
        ink.beginPath();
        ink.moveTo(6, y);
        ink.lineTo(x - 20, y);
        ink.lineTo(x, y + (i % 2 ? 13 : -13));
        ink.stroke();
        ink.fillStyle = i % 3 === 0 ? (dark ? '#f5a65b' : '#38bdf8') : (dark ? '#e8b86d' : '#a78bfa');
        ink.fillRect(x - 2, y + (i % 2 ? 11 : -15), 4, 4);
        ink.restore();
      }
    }
    ink.strokeStyle = dark ? '#ce9650' : '#8c82dc';
    ink.strokeRect(15, 15, 482, 482);
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.font = '800 208px system-ui';
    ink.shadowColor = dark ? '#f5a65b' : '#8a75ff';
    ink.shadowBlur = 42;
    ink.fillStyle = dark ? '#fff1c7' : '#eeefff';
    ink.fillText('AI', 256, 257);
  }

  const faceTexture = new CanvasTexture(faceCanvas);
  faceTexture.colorSpace = SRGBColorSpace;
  const face = new Mesh(new PlaneGeometry(1.65, 1.65), new MeshBasicMaterial({ map: faceTexture }));
  face.position.z = .258;
  processor.add(face);

  const base = new Mesh(new CylinderGeometry(1.42, 1.56, .14, 64), alloy);
  base.position.y = -1.62;
  world.add(base);

  const hologram = new Group();
  world.add(hologram);
  const halo = new MeshBasicMaterial({
    color: new Color(0x7c3aed), transparent: true, opacity: .21, blending: AdditiveBlending, depthWrite: false,
  });
  const disc = new Mesh(new CylinderGeometry(1.38, 1.38, .025, 64), halo);
  disc.position.y = -1.53;
  hologram.add(disc);

  const rings = Array.from({ length: 4 }, (_, index) => {
    const ring = new Group();
    const radius = 1.26 + index * .25;
    for (let segment = 0; segment < 3; segment++) {
      const band = new Mesh(new TorusGeometry(radius, index < 2 ? .015 : .011, 6, 52, 1.58 + segment * .12),
        (index + segment) % 2 ? cyan : violet);
      band.rotation.z = segment * Math.PI * 2 / 3;
      ring.add(band);
    }
    ring.rotation.x = -Math.PI / 2 + (index > 1 ? .17 : .02);
    ring.position.y = [-1.48, -1.44, -.67, .17][index];
    hologram.add(ring);
    return ring;
  });

  const waves = new Group();
  world.add(waves);
  const waveMaterials: LineBasicMaterial[] = [];
  for (let row = 0; row < 7; row++) {
    const points = Array.from({ length: 58 }, (_, i) => {
      const x = -3.4 + i * .12;
      return new Vector3(x, -1.65 + .09 * Math.sin(x * 2.7 + row * .58), -.3 - row * .25);
    });
    const material = new LineBasicMaterial({
      color: row % 2 ? 0x7c3aed : 0x38bdf8, transparent: true, opacity: .29 - row * .026,
    });
    waveMaterials.push(material);
    waves.add(new Line(new BufferGeometry().setFromPoints(points), material));
  }

  const spark = new InstancedMesh(new BoxGeometry(.027, .027, .027), cyan, 54);
  world.add(spark);

  let appliedTheme: boolean | undefined;
  function applyTheme() {
    const dark = document.documentElement.classList.contains('dark');
    if (appliedTheme === dark) return;
    appliedTheme = dark;
    ambient.color.setHex(dark ? 0xeeeeee : 0xb1c4ff);
    key.color.setHex(dark ? 0xffeed7 : 0xe8eaff);
    rim.color.setHex(dark ? 0xf5a65b : 0x7c3aed);
    underlight.color.setHex(dark ? 0xffa84d : 0x38bdf8);
    alloy.color.setHex(dark ? 0x4d4d54 : 0x6779b4);
    alloy.roughness = dark ? .19 : .24;
    edge.color.setHex(dark ? 0xaf733a : 0x33246c);
    edge.emissive.setHex(dark ? 0x9a4910 : 0x5127c4);
    pin.color.setHex(dark ? 0x9c9ca3 : 0xadbcf7);
    pin.emissive.setHex(dark ? 0x39271a : 0x403889);
    cyan.color.setHex(dark ? 0xffb359 : 0x38bdf8);
    violet.color.setHex(dark ? 0xffdd96 : 0xa78bfa);
    halo.color.setHex(dark ? 0xc97422 : 0x7c3aed);
    waveMaterials.forEach((material, row) => {
      material.color.setHex(row % 2 ? (dark ? 0xb57539 : 0x7c3aed) : (dark ? 0xf5a65b : 0x38bdf8));
    });
    paintFace(dark);
    faceTexture.needsUpdate = true;
  }
  applyTheme();
  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  let pointerX = 0;
  let pointerY = 0;
  let frame = 0;
  let isVisible = false;
  let stopped = false;
  let elapsed = 0;
  let then = 0;
  const render = (time: number) => {
    frame = 0;
    if (!isVisible || document.hidden || stopped) { then = 0; return; }
    const delta = then ? Math.min((time - then) / 1000, .05) : 0;
    elapsed += delta;
    then = time;
    const t = elapsed;
    processor.position.y = .51 + Math.sin(t * 1.55) * .17;
    processor.rotation.set(-.15 + Math.sin(t * .91) * .08, -.37 + Math.sin(t * .78) * .18, -.16 + Math.sin(t * .63) * .07);
    const pointerEase = 1 - Math.exp(-3.4 * delta);
    world.rotation.y += (pointerX * .21 - world.rotation.y) * pointerEase;
    world.rotation.x += (pointerY * .15 - world.rotation.x) * pointerEase;
    rings.forEach((ring, i) => { ring.rotation.z = t * (.41 + i * .12) * (i % 2 ? -1 : 1); });
    waves.children.forEach((wave, i) => {
      wave.position.x = .22 * Math.sin(t * 1.2 + i * .32);
      wave.position.y = .06 * Math.cos(t * 1.6 + i * .57);
    });
    halo.opacity = .22 + Math.sin(t * 1.55) * .055;
    for (let i = 0; i < spark.count; i++) {
      const phase = (i * .618 + t * (.14 + i % 4 * .034)) % 1;
      const angle = i * 2.4 + t * .45;
      const radius = .38 + phase * 2.65;
      transform.position.set(Math.cos(angle) * radius, -1.48 + phase * 3.47, Math.sin(angle) * radius * .41);
      transform.scale.setScalar(.36 + Math.sin(Math.PI * phase) * .85);
      transform.updateMatrix();
      spark.setMatrixAt(i, transform.matrix);
    }
    spark.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  const play = () => {
    if (!frame && isVisible && !document.hidden && !stopped) frame = requestAnimationFrame(render);
  };
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = view;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1.2 ? 42 : 35;
    camera.updateProjectionMatrix();
  });
  resize.observe(view);
  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    play();
  });
  observer.observe(host);
  const trackPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const rect = host.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
  };
  const resetPointer = () => { pointerX = 0; pointerY = 0; };
  const onLoss = () => { stopped = true; cancelAnimationFrame(frame); unavailable(); };
  host.addEventListener('pointermove', trackPointer);
  host.addEventListener('pointerleave', resetPointer);
  renderer.domElement.addEventListener('webglcontextlost', onLoss);
  document.addEventListener('visibilitychange', play);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    themeObserver.disconnect();
    resize.disconnect();
    observer.disconnect();
    host.removeEventListener('pointermove', trackPointer);
    host.removeEventListener('pointerleave', resetPointer);
    renderer.domElement.removeEventListener('webglcontextlost', onLoss);
    document.removeEventListener('visibilitychange', play);
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<MeshBasicMaterial | MeshStandardMaterial | LineBasicMaterial>();
    scene.traverse((part) => {
      if (part instanceof Mesh || part instanceof Line) {
        geometries.add(part.geometry);
        materials.add(part.material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    faceTexture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
