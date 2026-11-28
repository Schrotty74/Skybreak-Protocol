import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, DirectionalLight, Group,
  HemisphereLight, Mesh, MeshStandardMaterial, OctahedronGeometry,
  OrthographicCamera, Scene, SphereGeometry, TorusGeometry, WebGLRenderer, type BufferGeometry,
} from "three";
import type { LevelTheme } from "../levelData";
import { createBackgroundRenderer3d } from "./renderBackground3d";
import { WORLD_3D_THEMES } from "./world3dThemes";
import { TILE, type Enemy, type Player, type Tile } from "./world";

type Palette = { accent: string; secondary: string; warning: string };

export function createWorldRenderer3d() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setSize(160, 160, false);
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 25);
  camera.position.z = 8;
  scene.add(new HemisphereLight(0xcaeeff, 0x382957, 2.0));
  const key = new DirectionalLight(0xffeed3, 2.4);
  key.position.set(-3, 6, 6);
  scene.add(key);
  const rim = new DirectionalLight(0x7aafff, 1.3);
  rim.position.set(3, 0, -4);
  scene.add(rim);

  const armor = new MeshStandardMaterial({ color: 0x235479, roughness: .43, metalness: .36 });
  const dark = new MeshStandardMaterial({ color: 0x111c2d, roughness: .55, metalness: .34 });
  const trim = new MeshStandardMaterial({ color: 0x68f8ff, emissive: 0x17a9c5, emissiveIntensity: .46 });
  const signal = new MeshStandardMaterial({ color: 0xff337a, emissive: 0xff165d, emissiveIntensity: .75 });
  const secondary = new MeshStandardMaterial({ color: 0x7199ff, emissive: 0x31446b, emissiveIntensity: .24 });
  const skin = new MeshStandardMaterial({ color: 0xc48469, roughness: .7 });
  const hair = new MeshStandardMaterial({ color: 0x301628, roughness: .6 });
  const materials = [armor, dark, trim, signal, secondary, skin, hair];
  const box = new BoxGeometry(1, 1, 1);
  const rotorCap = new CylinderGeometry(.5, .42, 1, 12);
  const droneHull = new CylinderGeometry(.5, .64, 1, 6);
  const diamond = new OctahedronGeometry(.75);
  const round = new SphereGeometry(.5, 16, 12);
  const capsule = new CapsuleGeometry(.32, .58, 3, 8);
  const ring = new TorusGeometry(.4, .105, 8, 24);
  const geometries = [box, rotorCap, droneHull, diamond, round, capsule, ring];
  const shapes = { box, hex: droneHull, cylinder: rotorCap, crystal: diamond, sphere: round, ring };
  const finishes = { armor, dark, accent: trim, secondary, signal };
  type Design = (typeof WORLD_3D_THEMES)[LevelTheme["motif"]];

  const part = (group: Group, shape: BufferGeometry, material: MeshStandardMaterial,
    x: number, y: number, z: number, width: number, height: number, depth: number) => {
    const mesh = new Mesh(shape, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    group.add(mesh);
    return mesh;
  };

  const addDetails = (model: Group, details: Design["patrolDetails"]) => {
    for (const { shape, finish, position, size, rotation } of details) {
      const mesh = part(model, shapes[shape], finishes[finish], ...position, ...size);
      if (rotation) mesh.rotation.set(...rotation);
    }
  };

  const makeEnemy = (design: Design, variant: number, guardian: boolean) => {
    const model = new Group();
    const body = shapes[design.hull];
    const hullHeight = design.hull === "ring" || design.hull === "crystal" ? .83 : .63;
    part(model, body, armor, 0, 0, 0, guardian ? 1.60 : 1.42, guardian ? hullHeight * 1.44 : hullHeight, 1.22);
    addDetails(model, design.patrolDetails);
    part(model, box, dark, 0, .02, .49, 1.05, .32, .3);
    part(model, box, signal, 0, .04, .65, guardian ? .85 : .74, .13, .10);
    if (variant === 1) {
      part(model, box, armor, 0, -.29, -.13, 1.05, .25, .64);
    } else if (variant === 2) {
      part(model, diamond, secondary, 0, -.34, -.12, .45, .55, .64);
    }
    const rotors: Group[] = [];
    for (const direction of [-1, 1]) {
      const side = direction * (design.span + (guardian ? .05 : 0));
      part(model, box, armor, side * .68, -.07, 0, .76, .19, .42).rotation.z = direction * (variant === 2 ? .31 : .12);
      part(model, shapes[design.nacelle], trim, side, 0, 0, .75, design.nacelle === "ring" ? .48 : .23, .75);
      part(model, rotorCap, dark, side, -.18, 0, .44, .23, .44);
      const rotor = new Group();
      rotor.position.set(side, .15, 0);
      part(rotor, box, signal, 0, 0, 0, .62, .045, .095);
      part(rotor, box, dark, 0, 0, 0, .095, .045, .62);
      if (guardian) {
        part(model, diamond, trim, direction * .72, .49, -.04, .31, .66, .48);
        part(model, box, armor, side, -.36, .05, .27, .49, .51).rotation.z = direction * .34;
      }
      model.add(rotor);
      rotors.push(rotor);
    }
    return { model, rotors };
  };

  const makeAvatar = (human: boolean) => {
    const model = new Group();
    const head = new Group();
    head.position.y = .92;
    model.add(head);
    if (human) {
      part(head, round, hair, 0, -.06, -.10, .86, 1.05, .77);
      part(head, round, skin, 0, .01, .13, .62, .73, .64);
      part(head, round, hair, -.09, .28, .15, .69, .36, .67);
      part(head, box, dark, .01, .03, .44, .43, .10, .10);
      part(head, box, signal, .01, .03, .50, .29, .045, .04);
      part(model, capsule, skin, 0, .04, 0, .93, .72, .62);
      part(model, round, signal, 0, .19, .21, .73, .29, .25);
      part(model, round, dark, 0, -.38, .02, .72, .32, .48);
    } else {
      part(head, box, dark, 0, 0, 0, .94, .62, .69);
      part(head, box, armor, 0, .31, -.03, .91, .14, .62);
      part(head, box, trim, 0, -.015, .36, .77, .18, .09);
      part(head, box, dark, .13, -.02, .415, .37, .095, .025);
      part(head, box, signal, .19, -.015, .431, .18, .06, .025);
      part(head, box, armor, -.29, .52, -.04, .06, .36, .06);
      part(head, round, signal, -.29, .72, -.04, .16, .16, .16);
      part(model, box, armor, 0, .07, 0, .99, .83, .58);
      part(model, box, dark, 0, -.43, .02, .72, .26, .53);
      part(model, box, trim, 0, .18, .31, .54, .19, .055);
      part(model, diamond, signal, .02, -.08, .34, .20, .18, .11);
      part(model, box, dark, 0, .1, -.38, .71, .72, .29);
    }

    const legs: Group[] = [];
    const arms: Group[] = [];
    for (const direction of [-1, 1]) {
      const leg = new Group();
      leg.position.set(direction * .23, -.43, 0);
      part(leg, human ? capsule : box, human ? skin : armor, 0, -.38, 0, .23, .69, .26);
      part(leg, box, dark, 0, -.77, .06, .33, .20, .50);
      part(leg, box, trim, 0, -.77, .318, .21, .05, .034);
      model.add(leg);
      legs.push(leg);
      const arm = new Group();
      arm.position.set(direction * (human ? .37 : .57), .31, .06);
      part(arm, human ? capsule : box, human ? skin : armor, 0, -.32, 0, .23, .62, .25);
      if (!human) part(arm, box, trim, 0, -.06, .04, .25, .15, .24);
      part(arm, round, human ? skin : dark, 0, -.65, .03, .25, .24, .26);
      model.add(arm);
      arms.push(arm);
    }
    return { model, head, arms, legs };
  };

  const robot = makeAvatar(false);
  const human = makeAvatar(true);
  const dancer = makeAvatar(false);
  let background: ReturnType<typeof createBackgroundRenderer3d> | undefined;

  const makeBlock = (design: Design, wall: boolean) => {
    const block = new Group();
    const height = wall ? 2.5 : .88;
    part(block, box, dark, 0, -.03, 0, 3.3, height * .97, 1.0);
    part(block, box, armor, 0, height * .39, 0, 3.25, height * .20, 1.09);
    part(block, box, armor, 0, -.03, .49, 2.55, height * .52, .20);
    for (const direction of [-1, 1]) {
      part(block, box, armor, direction * 1.42, -.04, .39, .36, height, .42);
      part(block, box, signal, direction * 1.43, -.08, .62, .115, height * .32, .055);
    }
    part(block, box, dark, 0, -height * .17, .62, 1.75, height * .14, .055);
    const fascia = new Group();
    if (wall) fascia.scale.y = 1.52;
    addDetails(fascia, design.blockDetails);
    block.add(fascia);
    block.scale.z = design.platformDepth;
    block.rotation.set(wall ? .20 : .38, -.22, 0);
    return block;
  };

  function makeSector(motif: LevelTheme["motif"]) {
    const design = WORLD_3D_THEMES[motif];
    return {
      design,
      slab: makeBlock(design, false),
      wall: makeBlock(design, true),
      patrols: [makeEnemy(design, 0, false), makeEnemy(design, 1, false), makeEnemy(design, 2, false)],
      guardian: makeEnemy(design, 0, true),
    };
  }

  let currentMotif: LevelTheme["motif"] | undefined;
  let activeSector: ReturnType<typeof makeSector>;
  function getSector(theme: LevelTheme) {
    if (currentMotif !== theme.motif) {
      activeSector = makeSector(theme.motif);
      currentMotif = theme.motif;
      tileImages.clear();
    }
    return activeSector;
  }

  const tileImages = new Map<string, HTMLCanvasElement>();
  let frameWidth = 4;
  let frameHeight = 4;

  const colors = (palette: Palette, shell: string, light: string, roughness = .43) => {
    armor.color.set(shell);
    armor.roughness = roughness;
    secondary.color.set(palette.secondary);
    secondary.emissive.set(palette.secondary);
    trim.color.set(light);
    trim.emissive.set(light);
    signal.color.set(palette.warning);
    signal.emissive.set(palette.warning);
  };

  function render(model: Group, width: number, height: number) {
    if (width !== frameWidth || height !== frameHeight) {
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      frameWidth = width;
      frameHeight = height;
    }
    scene.add(model);
    renderer.render(scene, camera);
    scene.remove(model);
  }

  const drawPlayer = (ctx: CanvasRenderingContext2D, player: Player, time: number,
    theme: Palette, profile: number) => {
    if (context.isContextLost()) return false;
    const isHuman = player.avatar === "bikini";
    const avatar = isHuman ? human : robot;
    const stride = player.grounded ? Math.sin(time * 12) * Math.min(1, Math.abs(player.vx) / 160) : .48;
    colors(theme, profile % 3 === 1 ? theme.secondary : "#31577b", player.overdrive > 0 ? "#ffd84d" : theme.accent);
    if (isHuman) {
      signal.color.set("#ff2b8a");
      signal.emissive.set("#ff155e");
    }
    avatar.model.rotation.set(.04, (profile % 3 - 1) * .07 + .27, player.grounded ? stride * .045 : Math.max(-.16, Math.min(.16, player.vy / 2200)));
    avatar.model.position.y = player.grounded ? Math.abs(stride) * .05 : 0;
    avatar.head.rotation.y = Math.sin(time * 1.9) * .08;
    avatar.legs[0].rotation.x = stride * .76;
    avatar.legs[1].rotation.x = -stride * .76;
    avatar.arms[0].rotation.x = -stride * .60;
    avatar.arms[1].rotation.x = .24 + stride * .32;
    avatar.arms[1].rotation.z = player.attack > 0 ? .5 + Math.sin((1 - player.attack / .22) * Math.PI) * .58 : .28;
    render(avatar.model, 3.4, 3.14);
    ctx.drawImage(canvas, -36, -33, 72, 68);
    return true;
  };

  return {
    drawPlayer,
    drawBackground(ctx: CanvasRenderingContext2D, theme: LevelTheme, width: number, height: number,
      time: number, cameraX: number, cameraY: number) {
      if (background === undefined) {
        try {
          background = createBackgroundRenderer3d();
        } catch {
          background = null;
        }
      }
      background?.draw(ctx, theme, width, height, time, cameraX, cameraY);
    },
    drawDancer(ctx: CanvasRenderingContext2D, elapsed: number, height: number) {
      if (context.isContextLost()) return false;
      const beat = elapsed * Math.PI * 2.55;
      const step = Math.sin(beat);
      const sway = Math.sin(beat / 2);
      colors({ accent: "#00efff", secondary: "#bd55e2", warning: "#ff2b8a" }, "#39659a", "#00efff");
      dancer.model.position.set(.23 * step, .08 + Math.abs(step) * .13, 0);
      dancer.model.rotation.set(.06 - .1 * Math.cos(beat), .26 + .5 * sway, -.17 * step);
      dancer.head.rotation.set(.12 * Math.cos(beat), -.18 * sway, .09 * step);
      dancer.arms[0].rotation.set(.42 + .36 * sway, 0, -.89 - .77 * step);
      dancer.arms[1].rotation.set(.42 - .36 * sway, 0, .89 - .77 * step);
      dancer.legs[0].rotation.set(.57 * step, 0, -.19 - .25 * step);
      dancer.legs[1].rotation.set(-.57 * step, 0, .19 - .25 * step);
      render(dancer.model, 4.0, 3.55);
      const width = height * (4.0 / 3.55);
      ctx.drawImage(canvas, -width / 2, -height / 2, width, height);
      return true;
    },
    drawEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy, theme: LevelTheme, time: number) {
      if (context.isContextLost()) return false;
      const { design, guardian, patrols } = getSector(theme);
      const enemyModel = enemy.guardian ? guardian : patrols[(enemy.kind + theme.motif) % patrols.length];
      const frozen = enemy.frozen > 0;
      const phase = frozen ? 0 : time + enemy.kind * .63;
      colors(theme, frozen ? "#7bc9e6" : design.hullColor,
        frozen ? "#b6f7ff" : enemy.guardian ? theme.warning : theme.accent, design.roughness);
      if (theme.motif === 0 && !enemy.guardian && !frozen) {
        trim.color.set("#68f8ff");
        trim.emissive.set("#17a9c5");
        signal.color.set("#ff337a");
        signal.emissive.set("#ff165d");
      }
      enemyModel.model.rotation.set(.33, Math.sign(enemy.vx) * .32 + Math.sin(phase * 2.4) * .52, Math.sin(phase * 3.2) * .12);
      enemyModel.model.position.y = Math.sin(phase * 4.2) * .10;
      enemyModel.rotors[0].rotation.y = phase * 14;
      enemyModel.rotors[1].rotation.y = -phase * 14;
      render(enemyModel.model, 4, 4);
      ctx.drawImage(canvas, -28, -28, 56, 56);
      return true;
    },
    drawBlock(ctx: CanvasRenderingContext2D, tile: Tile, theme: LevelTheme, glow: string) {
      if (context.isContextLost()) return false;
      const { design, wall, slab } = getSector(theme);
      const isWall = tile.mode === "wall";
      const key = tile.mode + (tile.cracked ? ":cracked" : "");
      let image = tileImages.get(key);
      if (!image) {
        const surface = tile.mode === "ice" ? theme.accent
          : tile.mode === "bridge" ? theme.secondary : design.platformColor;
        colors(theme, surface, glow, design.roughness);
        if (tile.cracked) armor.color.multiplyScalar(.77);
        render(isWall ? wall : slab, 3.62, isWall ? 3.2 : 1.62);
        image = document.createElement("canvas");
        image.width = canvas.width;
        image.height = canvas.height;
        const buffer = image.getContext("2d");
        if (!buffer) return false;
        buffer.drawImage(canvas, 0, 0);
        tileImages.set(key, image);
      }
      ctx.drawImage(image, tile.x, tile.y - (isWall ? 0 : 3), TILE, isWall ? TILE : 40);
      return true;
    },
    dispose() {
      background?.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      tileImages.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
