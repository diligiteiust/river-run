import * as THREE from "three";
import { rgbCss, rgbHex, timeOfDayAt, type DayPalette } from "../game/timeOfDay";

/** Scene, chase camera, lights, and renderer. */
export class View {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  private skyCtx: CanvasRenderingContext2D;
  private skyTex: THREE.CanvasTexture;
  private fog: THREE.Fog;
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private headlight: THREE.PointLight;
  private lastPhase = -1;

  constructor() {
    const sky = document.createElement("canvas");
    sky.width = 4;
    sky.height = 256;
    this.skyCtx = sky.getContext("2d")!;
    this.skyTex = new THREE.CanvasTexture(sky);
    this.skyTex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = this.skyTex;
    this.fog = new THREE.Fog(0xbfe0f2, 110, 250);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    // Chase view: behind and above the jet, looking forward along -z. Pulled back to frame the wider river.
    this.camera.position.set(0, 12.5, 22);
    this.camera.lookAt(0, 1, -30);

    this.hemi = new THREE.HemisphereLight(0xe6f4ff, 0x5d7a3e, 1.25);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
    this.sun.position.set(-40, 60, 10);
    this.scene.add(this.sun);
    this.headlight = new THREE.PointLight(0xfff0c8, 0, 110, 1.2);
    this.headlight.position.set(0, 5, -18);
    this.scene.add(this.headlight);

    this.setTimeOfDay(timeOfDayAt(0), 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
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

  /** Smoothly apply sky, fog, sun/moon, and night headlight for the current river distance. */
  setTimeOfDay(p: DayPalette, jetX: number): void {
    this.headlight.position.set(jetX, 5, -18);
    this.headlight.intensity = p.night * 3.2;
    if (this.lastPhase >= 0 && Math.abs(p.phase - this.lastPhase) < 0.004) return;
    this.lastPhase = p.phase;
    const grad = this.skyCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, rgbCss(p.skyTop));
    grad.addColorStop(0.55, rgbCss(p.skyMid));
    grad.addColorStop(1, rgbCss(p.skyHorizon));
    this.skyCtx.fillStyle = grad;
    this.skyCtx.fillRect(0, 0, 4, 256);
    this.skyTex.needsUpdate = true;
    this.fog.color.setHex(rgbHex(p.fog));
    this.hemi.color.setHex(rgbHex(p.hemiSky));
    this.hemi.groundColor.setHex(rgbHex(p.hemiGround));
    this.hemi.intensity = p.hemiIntensity;
    this.sun.color.setHex(rgbHex(p.sunColor));
    this.sun.intensity = p.sunIntensity;
    this.sun.position.y = p.sunElevation;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
