import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  MeshStandardMaterial,
  Mesh,
  Shape,
  ExtrudeGeometry,
  Group,
  DirectionalLight,
  AmbientLight,
} from "three";
export function draw(
  host: HTMLDivElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(680, 680, false);
  const camera = new OrthographicCamera(-49, 49, 49, -49, 1, 300);
  camera.position.z = 130;
  const scene = new Scene(),
    group = new Group();
  const surface = new MeshStandardMaterial({
    color: 0xd8deff,
    metalness: 0.53,
    roughness: 0.28,
  });
  for (const points of [
    [
      [11, 4],
      [62, 4],
      [62, 12],
      [25, 49],
      [40, 49],
      [30, 59],
      [2, 59],
      [2, 51],
      [39, 14],
      [1, 14],
    ],
    [
      [51, 30],
      [62, 19],
      [62, 43],
      [66, 43],
      [50, 59],
      [37, 59],
      [51, 45],
    ],
  ]) {
    const s = new Shape();
    points.forEach(([x, y], i) =>
      i ? s.lineTo(x - 33, 31 - y) : s.moveTo(x - 33, 31 - y),
    );
    s.closePath();
    group.add(
      new Mesh(
        new ExtrudeGeometry(s, {
          depth: 6,
          bevelThickness: 0.7,
          bevelSize: 0.6,
          bevelSegments: 3,
        }),
        surface,
      ),
    );
  }
  scene.add(group, new AmbientLight(0xffffff, 0.52));
  const key = new DirectionalLight(0xffffff, 4),
    rim = new DirectionalLight(0x315bff, 6);
  key.position.set(-3, 4, 6);
  rim.position.set(5, -2, 1);
  scene.add(key, rim);
  function paint(e?: PointerEvent) {
    const r = host.getBoundingClientRect();
    group.rotation.set(
      e ? (e.clientY - r.top) / r.height - 0.5 : 0.2,
      e ? (e.clientX - r.left) / r.width - 0.5 : -0.32,
      0,
    );
    renderer.render(scene, camera);
  }
  let last = 0;
  const respond = (e: PointerEvent) => {
    last = performance.now();
    paint(e);
  };
  const idle = setInterval(() => {
    const t = performance.now();
    if (
      document.hidden ||
      t - last < 1800 ||
      host.getBoundingClientRect().bottom < 0 ||
      host.getBoundingClientRect().top > innerHeight
    )
      return;
    group.rotation.y +=
      (-0.24 + 0.2 * Math.cos(t / 2500) - group.rotation.y) * 0.1;
    group.rotation.x += (0.1 * Math.sin(t / 3000) - group.rotation.x) * 0.1;
    renderer.render(scene, camera);
  }, 42);
  paint();
  host.append(canvas);
  host.addEventListener("pointermove", respond);
  return () => {
    clearInterval(idle);
    host.removeEventListener("pointermove", respond);
    canvas.remove();
    group.children.forEach((o) => (o as Mesh).geometry.dispose());
    surface.dispose();
    renderer.dispose();
  };
}
