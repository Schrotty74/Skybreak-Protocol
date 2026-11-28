import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import type { LevelTheme } from "../levelData";
import { createBackgroundGeometries, createBackgroundModel } from "./backgroundModels3d";

const BACKGROUND_FRAME_INTERVAL = 1 / 30;
const BACKGROUND_MAX_EDGE = 720;

export function createBackgroundRenderer3d() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;

  const cache = document.createElement("canvas");
  const cacheContext = cache.getContext("2d");
  if (!cacheContext) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const camera = new PerspectiveCamera(40, 1, .1, 60);
  camera.position.set(.21, .16, 12.6);
  camera.lookAt(0, 0, 0);

  const scene = new Scene();
  scene.add(new HemisphereLight(0xc2d9ff, 0x414263, 1.32));
  const key = new DirectionalLight(0xffeed9, 1.85);
  key.position.set(-5, 7, 6);
  scene.add(key);
  const fill = new DirectionalLight(0x77acff, 1.15);
  fill.position.set(4, 1, -5);
  scene.add(fill);

  const geometries = createBackgroundGeometries();
  let active: ReturnType<typeof createBackgroundModel> | undefined;
  let activeMotif: LevelTheme["motif"] | undefined;
  let renderedTime = -Infinity;
  let renderedCameraX = 0;
  let renderedCameraY = 0;

  return {
    draw(ctx: CanvasRenderingContext2D, theme: LevelTheme, width: number, height: number,
      time: number, cameraX: number, cameraY: number) {
      if (gl.isContextLost()) {
        renderedTime = -Infinity;
        return;
      }
      const scale = BACKGROUND_MAX_EDGE / Math.max(width, height);
      const pixelWidth = Math.max(1, Math.round(width * scale));
      const pixelHeight = Math.max(1, Math.round(height * scale));
      if (cache.width !== pixelWidth || cache.height !== pixelHeight) {
        cache.width = pixelWidth;
        cache.height = pixelHeight;
        renderer.setSize(pixelWidth, pixelHeight, false);
        cacheContext.globalCompositeOperation = "copy";
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderedTime = -Infinity;
      }

      if (!active || activeMotif !== theme.motif) {
        if (active) {
          scene.remove(active.model);
          active.dispose();
        }
        active = createBackgroundModel(theme, geometries);
        scene.add(active.model);
        activeMotif = theme.motif;
        renderedTime = -Infinity;
      }

      if (time < renderedTime || time - renderedTime >= BACKGROUND_FRAME_INTERVAL
        || (time === renderedTime && (cameraX !== renderedCameraX || cameraY !== renderedCameraY))) {
        active.update(time, cameraX, cameraY, 4.6 * camera.aspect);
        renderer.render(scene, camera);
        cacheContext.drawImage(canvas, 0, 0);
        renderedTime = time;
        renderedCameraX = cameraX;
        renderedCameraY = cameraY;
      }

      ctx.save();
      ctx.globalAlpha *= .83;
      ctx.drawImage(cache, 0, 0, width, height);
      ctx.restore();
    },
    dispose() {
      if (active) {
        scene.remove(active.model);
        active.dispose();
      }
      for (const geometry of Object.values(geometries)) geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
