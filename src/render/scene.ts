import * as THREE from "three";

/** Scene, chase camera, lights, and renderer. */
export class View {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;

  constructor() {
    const sky = document.createElement("canvas");
    sky.width = 4;
    sky.height = 256;
    const g = sky.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#3d7eb8");
    grad.addColorStop(0.55, "#8fc4e8");
    grad.addColorStop(1, "#d7eef8");
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(sky);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = skyTex;
    this.scene.fog = new THREE.Fog(0x8fc4e8, 90, 220);

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    // Chase view: behind and above the jet, looking forward along -z. Pulled back to frame the wider river.
    this.camera.position.set(0, 12.5, 22);
    this.camera.lookAt(0, 1, -30);

    this.scene.add(new THREE.HemisphereLight(0xdff1ff, 0x4a6b3a, 1.1));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.2);
    sun.position.set(-30, 50, 20);
    this.scene.add(sun);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.body.appendChild(this.renderer.domElement);
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Keep the chase camera behind the jet as it moves sideways. */
  follow(x: number): void {
    this.camera.position.x = x;
    this.camera.lookAt(x, 1, -30);
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
