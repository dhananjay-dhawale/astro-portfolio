import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { animate } from "framer-motion";

export function createDesk(host: HTMLElement) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 60);
  const ivory = 0xe5ddff,
    violet = 0x7461ec,
    ink = 0x242246,
    dark = 0x373467,
    orange = 0xff8948;
  const geometries = new Map<string, T.BufferGeometry>(),
    paints = new Map<number, T.Material>();
  function mesh(
    g: T.BufferGeometry,
    c: number | T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    if (typeof c === "number" && !paints.has(c))
      paints.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.56 }));
    const obj = new T.Mesh(g, typeof c === "number" ? paints.get(c)! : c);
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = true;
    scene.add(obj);
    return obj;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number | T.Material,
    r = 0.04,
  ) {
    const key = [w, h, d, r].join(",");
    if (!geometries.has(key))
      geometries.set(key, new RoundedBoxGeometry(w, h, d, 2, r));
    return mesh(geometries.get(key)!, c, x, y, z);
  }
  function cylinder(
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    c: number | T.Material,
  ) {
    return mesh(new T.CylinderGeometry(top, bottom, h, 40), c, x, y, z);
  }
  function rod(a: T.Vector3, b: T.Vector3, r: number, c: number) {
    const middle = a.clone().lerp(b, 0.5);
    cylinder(
      middle.x,
      middle.y,
      middle.z,
      r,
      r,
      a.distanceTo(b),
      c,
    ).quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      b.clone().sub(a).normalize(),
    );
  }
  const glow = (color: number) => new T.MeshBasicMaterial({ color });
  scene.add(new T.HemisphereLight(0xe6ebff, 0x9486fd, 1.8));
  const key = new T.DirectionalLight(0xfff1e5, 2.3);
  key.position.set(-4, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.018;
  scene.add(key);
  const rim = new T.DirectionalLight(0x775aff, 3.5);
  rim.position.set(3, 2, -5);
  scene.add(rim);
  // Rounded platform with an illuminated seam and inset desk mat.
  box(0, -0.33, 0, 7.55, 0.33, 4.65, ink, 0.15);
  box(0, -0.185, 0, 7.54, 0.08, 4.64, glow(0x9982ff));
  box(0, -0.075, 0, 7.65, 0.22, 4.75, 0x6458ad, 0.1);
  box(-0.1, 0.045, 0.98, 4.75, 0.05, 2.24, dark);
  // Compact CRT, vents, drive and power light.
  box(-0.16, 0.23, -0.58, 2.72, 0.38, 1.95, 0x9e96cf, 0.11);
  box(-0.16, 1.72, -0.65, 3.05, 2.73, 2.05, ivory, 0.26);
  box(-0.16, 1.72, 0.32, 3.09, 2.74, 0.51, 0xf5edff, 0.21);
  box(-0.16, 1.92, 0.565, 2.68, 1.94, 0.17, 0x9286ba, 0.08);
  box(-0.16, 1.92, 0.64, 2.54, 1.81, 0.16, ink, 0.08);
  for (let i = 0; i < 7; i++)
    box(1.368, 2.09, -1.24 + i * 0.152, 0.023, 0.76, 0.07, dark);
  box(0.44, 0.78, 0.585, 1.23, 0.11, 0.06, ink);
  box(0.82, 0.62, 0.58, 0.28, 0.07, 0.05, 0x837db5);
  box(-1.28, 0.78, 0.58, 0.28, 0.23, 0.08, ink);
  box(-1.28, 0.78, 0.63, 0.15, 0.11, 0.05, glow(0x4fffc5));
  const face = document.createElement("canvas");
  face.width = 384;
  face.height = 256;
  const ctx = face.getContext("2d")!;
  const texture = new T.CanvasTexture(face);
  texture.colorSpace = T.SRGBColorSpace;
  const screen = mesh(
    new T.PlaneGeometry(2.32, 1.56),
    new T.MeshBasicMaterial({ map: texture }),
    -0.16,
    1.92,
    0.725,
  );
  screen.castShadow = screen.receiveShadow = false;
  const light = new T.PointLight(0x4c99ff, 1, 4);
  light.position.set(-0.2, 1.5, 1.29);
  scene.add(light);
  let revision = 0;
  function display(state: string, icon: SVGSVGElement | null) {
    const id = ++revision;
    const asleep = state === "sleep" && !icon;
    light.intensity = asleep ? 0.55 : 3;
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, asleep ? "#241f66" : "#3634c9");
    bg.addColorStop(1, asleep ? "#3f36ab" : "#3177fe");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 256);
    ctx.fillStyle = "#ffffff10";
    for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 384, 2);
    ctx.fillStyle = "#ccfaff";
    ctx.shadowColor = "#70eaff";
    ctx.shadowBlur = 18;
    if (icon) {
      const img = new Image();
      img.onload = () => {
        if (id === revision) {
          ctx.drawImage(img, 122, 58, 140, 140);
          texture.needsUpdate = true;
          invalidate();
        }
      };
      const svg = icon.cloneNode(true) as SVGSVGElement;
      svg.setAttribute("width", "140");
      svg.setAttribute("height", "140");
      svg.setAttribute("color", "#e7ffff");
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(svg));
    } else if (asleep || state === "awake") {
      for (const x of [112, 246])
        ctx.fillRect(x, asleep ? 116 : 80, asleep ? 42 : 26, asleep ? 12 : 58);
      ctx.fillRect(162, 170, 62, 12);
      if (!asleep) {
        ctx.fillRect(150, 158, 12, 12);
        ctx.fillRect(224, 158, 12, 12);
      }
    } else {
      ctx.textAlign = "center";
      ctx.font = "bold 64px monospace";
      ctx.fillText(
        state === "error" ? "RETRY" : state === "sent" ? "SENT!" : "...",
        192,
        148,
      );
    }
    ctx.shadowBlur = 0;
    texture.needsUpdate = true;
    invalidate();
  }
  // Separate keycaps allow short, independent press animations.
  box(-0.24, 0.14, 1.38, 3.07, 0.16, 1.12, 0xb0a4db, 0.07);
  const keys: T.Mesh[] = [];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 12; col++) {
      if (row === 3 && col > 2 && col < 9) continue;
      const space = row === 3 && col === 2;
      keys.push(
        box(
          -1.56 + 0.24 * col + (space ? 0.72 : 0),
          0.277,
          1.02 + 0.24 * row,
          space ? 1.66 : 0.214,
          0.15,
          0.207,
          !row && !col
            ? orange
            : space || col === 11 || row === 0
              ? violet
              : ivory,
          0.035,
        ),
      );
    }
  const mouse = box(1.77, 0.2, 1.35, 0.53, 0.31, 0.79, ivory, 0.15);
  mouse.rotation.y = -0.13;
  box(1.78, 0.354, 1.21, 0.07, 0.05, 0.17, violet);
  // Ceramic mug with visible coffee and a loop handle.
  cylinder(2.93, 0.48, 1.25, 0.42, 0.35, 0.88, orange);
  cylinder(2.93, 0.922, 1.25, 0.365, 0.365, 0.014, 0x522139);
  mesh(new T.TorusGeometry(0.236, 0.069, 12, 32), orange, 3.35, 0.54, 1.25);
  box(2.93, 0.53, 1.643, 0.17, 0.16, 0.035, 0xffe8a1);
  // Articulated lamp angled over the keyboard.
  cylinder(2.64, 0.16, -1.16, 0.54, 0.59, 0.25, ink);
  cylinder(2.64, 0.3, -1.16, 0.38, 0.4, 0.08, violet);
  const base = new T.Vector3(2.64, 0.31, -1.16),
    joint = new T.Vector3(3.17, 1.92, -1.16),
    head = new T.Vector3(2.38, 3.07, -0.54);
  rod(base, joint, 0.082, dark);
  rod(joint, head, 0.082, dark);
  for (const p of [joint, head])
    mesh(new T.SphereGeometry(0.164, 24, 16), violet, p.x, p.y, p.z);
  cylinder(2.27, 2.77, -0.43, 0.22, 0.55, 0.63, orange).rotation.z = -0.45;
  cylinder(2.13, 2.48, -0.43, 0.494, 0.494, 0.042, glow(0xfff3ae)).rotation.z =
    -0.45;
  const bulb = new T.PointLight(0xffa545, 7, 4.7);
  bulb.position.set(2.02, 2.25, -0.22);
  scene.add(bulb);
  // Books and a potted plant.
  box(-2.81, 0.16, 0.95, 1.14, 0.24, 1.35, 0x5c8cff);
  box(-2.81, 0.18, 1.63, 1, 0.12, 0.01, ivory);
  box(-2.81, 0.39, 0.94, 1.1, 0.22, 1.27, orange).rotation.y = 0.14;
  cylinder(-2.8, 0.52, -0.8, 0.54, 0.39, 0.97, 0xc5baff);
  cylinder(-2.8, 1, -0.8, 0.48, 0.48, 0.05, ink);
  for (let i = 0; i < 10; i++) {
    const angle = i * 2.4;
    const leaf = mesh(
      new T.SphereGeometry(1, 12, 10),
      [0x14bea2, 0x44eba8, 0x09888a][i % 3],
      -2.8,
      1,
      -0.8,
    );
    const dir = new T.Vector3(
      Math.cos(angle),
      0.35 + i * 0.23,
      Math.sin(angle),
    ).normalize();
    leaf.scale.set(0.19, 0.57 + i * 0.023, 0.12);
    leaf.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    leaf.position.addScaledVector(dir, leaf.scale.y * 0.83);
  }
  const envelope = new T.Group();
  const envelopeLight = glow(0xc0ffff);
  const envelopeBody = glow(0x4050ed);
  const squares = [
    "11111111111",
    "11000000011",
    "10100000101",
    "10010001001",
    "10001110001",
    "10000000001",
    "11111111111",
  ];
  squares.forEach((row, y) =>
    [...row].forEach((cell, x) => {
      envelope.add(
        box(
          (x - 5) * 0.13,
          (3 - y) * 0.13,
          0,
          0.131,
          0.131,
          0.09,
          cell === "1" ? envelopeLight : envelopeBody,
          0.002,
        ),
      );
    }),
  );
  const trail = new T.PointLight(0x3efaff, 4, 3);
  envelope.add(trail);
  scene.add(envelope);
  envelope.visible = false;
  let flight: ReturnType<typeof animate> | undefined;
  function send() {
    flight?.stop();
    envelope.visible = true;
    flight = animate(0, 1, {
      duration: 1.85,
      ease: "easeInOut",
      onUpdate: (t) => {
        envelope.position.set(
          -0.2 + 3 * t,
          2.1 + 4 * t,
          1 + Math.sin(t * Math.PI) * 0.6,
        );
        envelope.rotation.set(-0.3, 0.45, 0.2 - t * 0.6);
        invalidate();
        envelope.scale.setScalar(Math.min(1, t * 6, (1 - t) * 6));
      },
      onComplete: () => {
        envelope.visible = false;
        invalidate();
      },
    });
  }
  const target = new T.Vector2(),
    cursor = new T.Vector2();
  function pointer(e: PointerEvent) {
    target.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    invalidate();
  }
  window.addEventListener("pointermove", pointer);
  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const height = Math.max(6.85, (9.45 * h) / w);
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.right = (height * w) / h / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(() => {
    resize();
    invalidate();
  });
  resizeObserver.observe(host);
  resize();
  // Render only while visible and something is moving.
  let inView = false,
    frame = 0,
    last = 0;
  function invalidate() {
    if (!frame && inView && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(time: number) {
    frame = 0;
    if (time - last < 1000 / 45) {
      invalidate();
      return;
    }
    last = time;
    cursor.lerp(target, 0.075);
    camera.position.set(4.8 + cursor.x * 2.8, 6.45 - cursor.y * 2, 10);
    camera.lookAt(0, 1.25, 0);
    for (const k of keys) k.position.y += (0.277 - k.position.y) * 0.22;
    renderer.render(scene, camera);
    if (
      cursor.distanceToSquared(target) > 0.000001 ||
      keys.some((k) => k.position.y < 0.2769)
    )
      invalidate();
  }
  function visibility() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (inView && !document.hidden) {
      invalidate();
      if (envelope.visible) flight?.play();
    } else flight?.pause();
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    visibility();
  });
  observer.observe(host);
  document.addEventListener("visibilitychange", visibility);
  const canvas = renderer.domElement;
  host.append(canvas);
  function dispose() {
    inView = false;
    revision++;
    flight?.stop();
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizeObserver.disconnect();
    window.removeEventListener("pointermove", pointer);
    document.removeEventListener("visibilitychange", visibility);
    canvas.remove();
    const assets = new Set<T.Material | T.BufferGeometry>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        assets.add(o.geometry);
        assets.add(o.material);
      }
    });
    assets.forEach((a) => a.dispose());
    texture.dispose();
    key.shadow.dispose();
    renderer.dispose();
  }
  canvas.addEventListener("webglcontextlost", dispose, { once: true });
  return {
    display,
    send,
    dispose,
    type() {
      invalidate();
      keys[Math.floor(Math.random() * keys.length)].position.y = 0.15;
    },
  };
}
