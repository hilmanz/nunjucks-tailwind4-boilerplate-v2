import { B as BufferGeometry, a as BufferAttribute, P as Points, b as PointsMaterial, W as WebGLRenderer, c as PerspectiveCamera, S as Scene, A as AmbientLight, D as DirectionalLight, C as Clock, d as SphereGeometry, G as Group, M as Mesh, e as MeshPhongMaterial, f as MeshBasicMaterial } from "./vendor-three-o8dcExMg.js";
class SceneManager {
  constructor(container) {
    this.container = typeof container === "string" ? document.querySelector(container) : container;
    if (!this.container) return;
    this._rafId = null;
    this._isRunning = false;
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.container.appendChild(this.renderer.domElement);
    this.camera = new PerspectiveCamera(
      75,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      1e3
    );
    this.camera.position.z = 5;
    this.scene = new Scene();
    this.scene.add(new AmbientLight(16777215, 0.6));
    const dir = new DirectionalLight(16777215, 1);
    dir.position.set(5, 5, 5);
    this.scene.add(dir);
    this._onResize = () => {
      const w = this.container.clientWidth, h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener("resize", this._onResize);
  }
  update() {
  }
  _loop() {
    var _a;
    this._rafId = requestAnimationFrame(() => this._loop());
    this.update(((_a = this.clock) == null ? void 0 : _a.getDelta()) ?? 0);
    this.renderer.render(this.scene, this.camera);
  }
  start() {
    if (this._isRunning) return this;
    this.clock = new Clock();
    this._isRunning = true;
    this._loop();
    return this;
  }
  stop() {
    cancelAnimationFrame(this._rafId);
    this._isRunning = false;
    return this;
  }
  destroy() {
    this.stop();
    window.removeEventListener("resize", this._onResize);
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}
class FloatingParticles extends SceneManager {
  constructor(container, options = {}) {
    super(container);
    const { count = 2e3, color = 2450411, size = 0.015, spread = 8, speed = 3e-4 } = options;
    this._speed = speed;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) positions[i] = (Math.random() - 0.5) * spread;
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    this.particles = new Points(geo, new PointsMaterial({ color, size, transparent: true, opacity: 0.8 }));
    this.scene.add(this.particles);
    this.camera.position.z = 4;
  }
  update() {
    this.particles.rotation.x += this._speed;
    this.particles.rotation.y += this._speed * 1.5;
  }
}
class WireframeSphere extends SceneManager {
  constructor(container, options = {}) {
    super(container);
    const { radius = 2, color = 2450411, wireColor = 6514417, speed = { x: 2e-3, y: 3e-3 } } = options;
    this._speed = speed;
    const geo = new SphereGeometry(radius, 32, 32);
    this.group = new Group();
    this.group.add(
      new Mesh(geo, new MeshPhongMaterial({ color, transparent: true, opacity: 0.08 })),
      new Mesh(geo, new MeshBasicMaterial({ color: wireColor, wireframe: true, transparent: true, opacity: 0.35 }))
    );
    this.scene.add(this.group);
    this.camera.position.z = 5;
  }
  update() {
    this.group.rotation.x += this._speed.x;
    this.group.rotation.y += this._speed.y;
  }
}
export {
  FloatingParticles as F,
  WireframeSphere as W
};
//# sourceMappingURL=three-CeFBcyDH.js.map
