// ============================================================
// modules/three.js — Three.js scene manager & presets
// ============================================================
import * as THREE from "three";
export { THREE };

// ── Base SceneManager ─────────────────────────────────────────
export class SceneManager {
  constructor(container) {
    this.container = typeof container === "string"
      ? document.querySelector(container) : container;
    if (!this.container) return;

    this._rafId = null;
    this._isRunning = false;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(
      75, this.container.clientWidth / this.container.clientHeight, 0.1, 1000
    );
    this.camera.position.z = 5;

    this.scene = new THREE.Scene();
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dir = new THREE.DirectionalLight(0xffffff, 1);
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

  update() {}

  _loop() {
    this._rafId = requestAnimationFrame(() => this._loop());
    this.update(this.clock?.getDelta() ?? 0);
    this.renderer.render(this.scene, this.camera);
  }

  start() {
    if (this._isRunning) return this;
    this.clock = new THREE.Clock();
    this._isRunning = true;
    this._loop();
    return this;
  }

  stop() { cancelAnimationFrame(this._rafId); this._isRunning = false; return this; }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this._onResize);
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
  }
}

// ── FloatingParticles ─────────────────────────────────────────
export class FloatingParticles extends SceneManager {
  constructor(container, options = {}) {
    super(container);
    const { count = 2000, color = 0x2563eb, size = 0.015, spread = 8, speed = 0.0003 } = options;
    this._speed = speed;

    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) positions[i] = (Math.random() - 0.5) * spread;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.particles = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.8 }));
    this.scene.add(this.particles);
    this.camera.position.z = 4;
  }

  update() {
    this.particles.rotation.x += this._speed;
    this.particles.rotation.y += this._speed * 1.5;
  }
}

// ── WireframeSphere ───────────────────────────────────────────
export class WireframeSphere extends SceneManager {
  constructor(container, options = {}) {
    super(container);
    const { radius = 2, color = 0x2563eb, wireColor = 0x6366f1, speed = { x: 0.002, y: 0.003 } } = options;
    this._speed = speed;

    const geo = new THREE.SphereGeometry(radius, 32, 32);
    this.group = new THREE.Group();
    this.group.add(
      new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color, transparent: true, opacity: 0.08 })),
      new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: wireColor, wireframe: true, transparent: true, opacity: 0.35 }))
    );
    this.scene.add(this.group);
    this.camera.position.z = 5;
  }

  update() {
    this.group.rotation.x += this._speed.x;
    this.group.rotation.y += this._speed.y;
  }
}

// ── MouseTrackingGradient ─────────────────────────────────────
export class MouseTrackingGradient extends SceneManager {
  constructor(container, options = {}) {
    super(container);
    const { colorA = "#2563eb", colorB = "#6366f1" } = options;
    this._mouse = new THREE.Vector2(0.5, 0.5);
    this._target = new THREE.Vector2(0.5, 0.5);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMouse:  { value: this._mouse },
        uColorA: { value: new THREE.Color(colorA) },
        uColorB: { value: new THREE.Color(colorB) },
        uTime:   { value: 0 },
      },
      vertexShader: `
        uniform vec2 uMouse; uniform float uTime; varying vec2 vUv;
        void main() {
          vUv = uv; vec3 pos = position;
          float d = distance(uv, uMouse);
          pos.z += sin(d * 8.0 - uTime * 2.0) * 0.3 * (1.0 - d);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uColorA, uColorB; varying vec2 vUv;
        void main() { gl_FragColor = vec4(mix(uColorA, uColorB, vUv.x + vUv.y * 0.5), 1.0); }`,
    });

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(20, 20, 50, 50), mat);
    this.mesh.rotation.x = -0.4;
    this.scene.add(this.mesh);
    this.camera.position.z = 8;

    this.container.addEventListener("mousemove", (e) => {
      const r = this.container.getBoundingClientRect();
      this._target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    });
  }

  update() {
    this._mouse.x += (this._target.x - this._mouse.x) * 0.05;
    this._mouse.y += (this._target.y - this._mouse.y) * 0.05;
    this.mesh.material.uniforms.uMouse.value = this._mouse;
    this.mesh.material.uniforms.uTime.value  = this.clock.getElapsedTime();
  }
}
