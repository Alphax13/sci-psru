import {
  AmbientLight,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from "three";

export function mountOrbit(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setSize(384, 384, false);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1.2, 1.2, 1.2, -1.2, 0.1, 12);
  camera.position.z = 5;
  const light = new DirectionalLight(0xfff6dd, 3.6);
  light.position.set(-3, 4, 4);
  const rim = new DirectionalLight(0x80cbff, 3);
  rim.position.set(3, -2, -2);
  const atom = new Group();
  scene.add(atom, light, rim, new AmbientLight(0xffffff, 0.65));
  const sphere = new SphereGeometry(1, 32, 20);
  const ring = new TorusGeometry(1, 0.012, 8, 112);
  const gold = new MeshStandardMaterial({
    color: 0xffbc18,
    roughness: 0.27,
    metalness: 0.25,
  });
  const blue = new MeshStandardMaterial({ color: 0x48b6ff, roughness: 0.24 });
  const ice = new MeshBasicMaterial({ color: 0x9bdaff });
  const amber = new MeshBasicMaterial({ color: 0xffda70 });
  const nucleus = new Mesh(sphere, gold);
  nucleus.scale.setScalar(0.245);
  atom.add(nucleus);
  const electrons = [ice, amber, ice].map((material, i) => {
    const orbit = new Mesh(ring, material);
    orbit.rotation.order = "ZXY";
    orbit.rotation.z = (i * Math.PI) / 3 + 0.18;
    orbit.rotation.x = 1.16;
    const electron = new Mesh(sphere, i === 1 ? gold : blue);
    electron.scale.setScalar(0.102);
    orbit.add(electron);
    atom.add(orbit);
    return electron;
  });
  const hero = host.closest<HTMLElement>(".hero")!;
  let frame = 0,
    visible = false,
    paused = false,
    previous = 0,
    elapsed = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || context.isContextLost()) return;
    if (paused && canvas.isConnected) return;
    // Cap GPU work at roughly 30 fps. Do not advance time while offscreen.
    const delta = now - previous;
    if (previous && delta < 32) {
      request();
      return;
    }
    if (previous) elapsed += Math.min(delta, 80) / 1000;
    previous = now;
    const intro = 1 - Math.pow(1 - Math.min(1, elapsed / 2.4), 3);
    x += (targetX - x) * 0.12;
    y += (targetY - y) * 0.12;
    const travel = Math.min(1, window.scrollY / Math.max(1, hero.clientHeight));
    atom.rotation.set(
      y * 0.23 + Math.sin(elapsed * 0.44) * 0.12,
      x * 0.28,
      intro * 0.5 + travel * 0.9 + elapsed * 0.07,
    );
    electrons.forEach((electron, i) => {
      const angle =
        i * 2.18 + intro * 1.6 + elapsed * (0.68 + i * 0.14) + x + travel * 3;
      electron.position.set(Math.cos(angle), Math.sin(angle), 0);
    });
    renderer.render(scene, camera);
    if (!canvas.isConnected) host.appendChild(canvas);
    if (!paused) request();
  }
  function request() {
    if (
      !frame &&
      visible &&
      !document.hidden &&
      (!paused || !canvas.isConnected)
    )
      frame = requestAnimationFrame(draw);
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    targetX = (event.clientX / innerWidth) * 2 - 1;
    targetY = (event.clientY / innerHeight) * 2 - 1;
    request();
  }
  function reset() {
    targetX = targetY = 0;
    request();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = 0;
    request();
  });
  observer.observe(host);
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  window.addEventListener("scroll", request, options);
  hero.addEventListener("pointermove", move, options);
  document.addEventListener("visibilitychange", request, options);
  hero.addEventListener("pointerleave", reset, options);
  canvas.addEventListener("webglcontextlost", () => canvas.remove(), options);
  canvas.addEventListener("webglcontextrestored", request, options);
  return {
    setPaused(value: boolean) {
      paused = value;
      previous = 0;
      request();
    },
    dispose() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.remove();
      for (const resource of [sphere, ring, gold, blue, ice, amber, renderer])
        resource.dispose();
    },
  };
}
