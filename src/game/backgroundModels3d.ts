import {
  BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, Group,
  Mesh, MeshStandardMaterial, OctahedronGeometry, SphereGeometry, TorusGeometry,
  type BufferGeometry,
} from "three";
import type { LevelTheme } from "../levelData";

const HALF_PI = Math.PI / 2;
const TAU = Math.PI * 2;
const cycle = (time: number, speed: number, span: number, offset = 0) =>
  (time * speed + offset) % span - span * .5;

export function createBackgroundGeometries() {
  return {
    box: new BoxGeometry(1, 1, 1),
    pipe: new CylinderGeometry(.5, .5, 1, 12),
    cone: new ConeGeometry(.5, 1, 16, 1, true),
    orb: new SphereGeometry(.5, 16, 12),
    lens: new SphereGeometry(.5, 16, 8, 0, TAU, 0, HALF_PI),
    ring: new TorusGeometry(.5, .045, 8, 32),
    crystal: new OctahedronGeometry(.5),
    rock: new DodecahedronGeometry(.5),
  };
}

export function createBackgroundModel(theme: LevelTheme, shapes: ReturnType<typeof createBackgroundGeometries>) {
  const model = new Group();
  const material = (color: string, glow = 0, opacity = 1) => new MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: glow, roughness: .52,
    transparent: opacity < 1, opacity, depthWrite: opacity === 1,
  });
  const frame = material(theme.top);
  const panel = material(theme.mid);
  const steel = material("#4c5667");
  const accent = material(theme.accent, .24);
  const secondary = material(theme.secondary, .16);
  const warning = material(theme.warning, .27);
  const glass = material(theme.accent, .10, .27);
  const beam = material(theme.warning, .45, .10);
  const materials = [frame, panel, steel, accent, secondary, warning, glass, beam];

  type Motion = (time: number, cameraX: number, cameraY: number, horizontal: number) => void;
  const animate: Motion[] = [];
  const mesh = (group: Group, shape: BufferGeometry, color: MeshStandardMaterial,
    x: number, y: number, z: number, width: number, height: number, depth: number) => {
    const part = new Mesh(shape, color);
    part.position.set(x, y, z);
    part.scale.set(width, height, depth);
    group.add(part);
    return part;
  };
  const box = (group: Group, color: MeshStandardMaterial, x: number, y: number, z: number, w: number, h: number, d: number) =>
    mesh(group, shapes.box, color, x, y, z, w, h, d);
  const pipe = (group: Group, color: MeshStandardMaterial, x: number, y: number, z: number, w: number, h: number) =>
    mesh(group, shapes.pipe, color, x, y, z, w, h, w);
  const orb = (group: Group, color: MeshStandardMaterial, x: number, y: number, z: number, w: number, h = w, d = w) =>
    mesh(group, shapes.orb, color, x, y, z, w, h, d);
  const ring = (group: Group, color: MeshStandardMaterial, x: number, y: number, z: number, d: number) =>
    mesh(group, shapes.ring, color, x, y, z, d, d, d);
  const crystal = (group: Group, color: MeshStandardMaterial, x: number, y: number, z: number, w: number, h: number, d: number) =>
    mesh(group, shapes.crystal, color, x, y, z, w, h, d);

  const attach = (group: Group, x: number, y: number, z: number) => {
    const item = new Group();
    item.position.set(x, y, z);
    group.add(item);
    return item;
  };

  // Horizontal anchors follow the view aspect. Parallax differs by depth and
  // is bounded so even a full 15-floor ascent keeps the installations in view.
  const mount = (x: number, y: number, z: number, scale = 1) => {
    const item = attach(model, 0, y, z);
    item.scale.setScalar(scale);
    const drift = z < -2 ? .55 : 1;
    animate.push((_, cameraX, cameraY, horizontal) => {
      item.position.x = x * horizontal - Math.tanh(cameraX * .008) * .53 * drift;
      item.position.y = y + Math.tanh(cameraY * .0025) * .77 * drift;
    });
    return item;
  };

  const vehicle = (group: Group, length: number) => {
    box(group, steel, 0, 0, 0, length, .39, .53);
    box(group, frame, 0, .22, -.015, length * .85, .15, .46);
    for (let i = 0; i < 4; i++) {
      box(group, accent, length * (i - 1.5) * .18, .045, .275, length * .11, .10, .026);
    }
    box(group, warning, length * .44, -.045, .278, .14, .10, .03);
    box(group, secondary, 0, -.23, 0, length * .86, .055, .32);
  };

  const satellite = (group: Group, diameter: number) => {
    const dish = attach(group, 0, .44, 0);
    const bowl = mesh(dish, shapes.lens, steel, 0, 0, 0, diameter, diameter * .44, diameter);
    bowl.rotation.x = -HALF_PI;
    ring(dish, accent, 0, 0, -.012, diameter);
    pipe(dish, panel, 0, 0, .28, .10, .57).rotation.x = HALF_PI;
    orb(dish, warning, 0, 0, .59, .16);
    pipe(group, steel, 0, -.43, 0, .16, 1.41);
    return dish;
  };

  const craft = (group: Group, wide = false) => {
    orb(group, steel, 0, 0, 0, wide ? 1.88 : 1.16, .38, .74);
    orb(group, glass, 0, .17, .12, .52, .36, .42);
    for (const side of [-1, 1]) {
      const wing = crystal(group, panel, side * .48, -.02, -.14, wide ? 1.6 : .86, .16, .98);
      wing.rotation.y = side * -.29;
      orb(group, side === 1 ? warning : accent, side * (wide ? .92 : .66), -.04, .13, .15);
    }
  };

  switch (theme.motif) {
    case 0: { // Neon Undercity: glass freight elevator and distant maglev.
      const shaft = mount(-.64, .12, -.45);
      for (const side of [-1, 1]) {
        box(shaft, frame, side * .91, .15, -.66, .79, 5.45, .87);
        box(shaft, steel, side * .49, 0, .16, .10, 5.65, .14);
        for (let i = 0; i < 8; i++) box(shaft, secondary, side * .91, i * .59 - 2.13, -.205, .34, .07, .03);
      }
      const lift = attach(shaft, 0, 0, 0);
      box(lift, glass, 0, 0, 0, .88, 1.40, .63);
      box(lift, frame, 0, -.68, .025, .94, .13, .71);
      box(lift, steel, 0, .69, .025, .94, .15, .71);
      box(lift, accent, 0, .46, .34, .64, .08, .045);
      const rail = mount(.35, 1.6, -4);
      box(rail, steel, 0, -.32, 0, 22, .09, .46);
      const train = attach(rail, 0, -.02, 0);
      vehicle(train, 3.6);
      animate.push(time => { lift.position.y = Math.sin(time * .48) * 1.63; train.position.x = cycle(time, 1.75, 18, 9.25); });
      break;
    }
    case 1: { // Chrome Bazaar: floating stalls and courier.
      const market = mount(-.52, .74, -.78);
      const signs: Group[] = [];
      for (const side of [-1, 1]) {
        const stall = attach(market, side * .95, side * .48, side * -.23);
        stall.rotation.y = side * -.22;
        box(stall, steel, 0, -.54, 0, 1.44, .28, .94);
        box(stall, steel, -.59, .04, -.24, .075, 1.16, .10);
        box(stall, steel, .59, .04, -.24, .075, 1.16, .10);
        for (let i = 0; i < 6; i++) {
          box(stall, i % 2 ? secondary : panel, i * .245 - .61, .59, .09, .24, .065, 1.14).rotation.x = .30;
        }
        const sign = attach(stall, 0, .25, .60);
        box(sign, frame, 0, 0, 0, .85, .28, .07);
        box(sign, warning, 0, 0, .05, .60, .085, .03);
        signs.push(sign);
      }
      const courier = mount(.46, .45, -3, .85);
      const flyer = attach(courier, 0, 0, 0);
      craft(flyer);
      animate.push(time => {
        for (const [index, sign] of signs.entries()) sign.rotation.y = time * .56 + index * .8;
        flyer.position.x = cycle(time, 1.0, 12, 6.25);
        flyer.position.y = .28 * Math.sin(time * 1.6);
      });
      break;
    }
    case 2: { // Toxic Transit: pipes, bubbling tanks and tank cars.
      const works = mount(.62, .1, -.45);
      const bubbles: Mesh[] = [];
      for (const side of [-1, 1]) {
        const x = side * .57;
        pipe(works, glass, x, 0, .16, 1.0, 2.42);
        pipe(works, steel, x, 1.2, .16, 1.07, .21);
        pipe(works, frame, x, -1.2, .16, 1.09, .28);
        pipe(works, panel, x, 1.75, .10, .34, 1.02);
        ring(works, warning, x, -.46, .71, .32);
        for (let i = 0; i < 5; i++) bubbles.push(orb(works, accent, x + .15 * Math.sin(i * 5), 0, .21, .10 + .023 * (i % 3)));
      }
      pipe(works, steel, 0, 2.29, .08, .31, 3).rotation.z = HALF_PI;
      const trainLane = mount(-.32, -1.22, -3.5);
      const train = attach(trainLane, 0, 0, 0);
      vehicle(train, 3.4);
      for (const x of [-.82, .82]) pipe(train, secondary, x, .32, 0, .55, 1.29).rotation.z = HALF_PI;
      animate.push(time => {
        for (const [i, bubble] of bubbles.entries()) bubble.position.y = cycle(time, .44 + i % 3 * .12, 1.94, .37 * i);
        train.position.x = cycle(time, 1.52, 16, 7.3);
      });
      break;
    }
    case 3: { // Crimson Firewall: armored gate and rotating searchlight.
      const gate = mount(.57, .22, -.75);
      gate.rotation.y = -.31;
      for (const x of [-1.36, 1.36]) {
        box(gate, steel, x, 0, -.08, .38, 4.85, .49);
        box(gate, accent, x, 1.55, .19, .17, .89, .055);
      }
      box(gate, frame, 0, 2.25, -.05, 2.74, .57, .54);
      for (let i = 0; i < 7; i++) {
        box(gate, i % 2 ? panel : frame, i % 2 ? .10 : -.10, i * .56 - 1.80, i % 2 * .18, 2.62, .43, .25).rotation.z = -.08;
      }
      const light = attach(gate, -.79, 2.39, .21);
      pipe(light, steel, 0, 0, 0, .52, .65).rotation.x = HALF_PI;
      orb(light, warning, 0, 0, .35, .33, .33, .10);
      const cone = mesh(light, shapes.cone, beam, 0, 0, 2.08, 1.73, 3.54, 1.73);
      cone.rotation.x = -HALF_PI;
      animate.push(time => { light.rotation.set(.22 + Math.sin(time * .38) * .17, -1.12 + Math.sin(time * .49) * .37, -.19); });
      break;
    }
    case 4: { // Azure Data Sea: glass tunnels and a manta-like service unit.
      const channel = mount(.42, -.29, -3);
      const tunnel = attach(channel, .25, 0, -.75);
      tunnel.rotation.set(0, -.34, -.32);
      pipe(tunnel, glass, 0, 0, 0, .94, 10.8).rotation.z = HALF_PI;
      for (let i = 0; i < 9; i++) {
        ring(tunnel, steel, i * 1.09 - 4.34, 0, 0, .96).rotation.y = HALF_PI;
      }
      for (const x of [-2.62, -.39, 2.23]) {
        box(channel, frame, x, -.32, -.50, .61, 3.83, .68);
        box(channel, accent, x + .18, .27, -.155, .068, 1.92, .028);
      }
      const swimmer = mount(-.36, .93, -.72, 1.13);
      const manta = attach(swimmer, 0, 0, 0);
      craft(manta, true);
      animate.push(time => {
        manta.position.x = Math.sin(time * .41) * 1.87;
        manta.position.y = Math.sin(time * .74) * .46;
        manta.rotation.set(.2 + Math.sin(time * 1.5) * .22, -.42 + Math.cos(time * .41) * .71, Math.sin(time * 1.0) * .16);
      });
      break;
    }
    case 5: { // Violet Reactor: suspended crystal and two counter-rotating rings.
      const reactor = mount(.62, .40, -.62);
      pipe(reactor, frame, 0, -1.84, 0, 2.30, .30);
      pipe(reactor, steel, 0, -1.64, 0, 1.88, .20);
      pipe(reactor, frame, 0, 1.85, 0, 1.96, .29);
      for (const x of [-1.21, 1.21]) box(reactor, steel, x, 0, -.51, .13, 3.74, .13);
      const core = crystal(reactor, accent, 0, 0, 0, 1.21, 2.31, 1.18);
      const outer = ring(reactor, steel, 0, 0, 0, 2.67);
      const inner = ring(reactor, secondary, 0, 0, 0, 2.24);
      animate.push(time => {
        core.rotation.set(.24, time * .76, -.14);
        core.position.y = Math.sin(time * 1.45) * .15;
        outer.rotation.set(.67, time * .45, .25);
        inner.rotation.set(-.58, -time * .64, .49);
      });
      break;
    }
    case 6: { // Solar Megagrid: tracking heliostats and maintenance gondola.
      const field = mount(-.47, .37, -2.1);
      const mirrors: Group[] = [];
      for (let i = 0; i < 6; i++) {
        const x = i % 3 * 1.25 - 1.18;
        const y = i < 3 ? .64 : -.61;
        const stand = attach(field, x, y, i < 3 ? -1.15 : 0);
        pipe(stand, steel, 0, -.39, 0, .13, .91);
        const mirror = attach(stand, 0, .10, 0);
        box(mirror, frame, 0, 0, 0, 1.16, .68, .10);
        box(mirror, warning, 0, 0, .073, 1.03, .56, .045);
        for (const line of [-.31, 0, .31]) box(mirror, panel, line, 0, .102, .028, .56, .02);
        mirrors.push(mirror);
      }
      const arm = mount(.65, .96, -.50, .9);
      box(arm, steel, .06, .92, 0, 2.80, .16, .22);
      const gondola = attach(arm, .33, -.15, .06);
      box(gondola, steel, 0, .58, 0, .052, 1.15, .052);
      box(gondola, steel, 0, -.18, 0, .82, .36, .46);
      box(gondola, glass, 0, .13, 0, .76, .33, .42);
      animate.push(time => {
        for (const [i, mirror] of mirrors.entries()) mirror.rotation.set(.28 + .3 * Math.sin(time * .48 + i * .20), -.36 + .34 * Math.sin(time * .22), .03);
        gondola.position.x = .39 + .55 * Math.sin(time * .56);
      });
      break;
    }
    case 7: { // Ghost Network: suspended server racks and drifting modules.
      const network = mount(.53, .42, -.5);
      const racks: Group[] = [];
      for (let i = 0; i < 3; i++) {
        const x = i * 1.05 - 1.23;
        const rack = attach(network, x, i % 2 * .51 - .13, i * -.41);
        box(network, steel, x, 2.1, -.2, .055, 2.51, .055);
        box(rack, frame, 0, 0, 0, .76, 2.52, .73);
        for (let tray = 0; tray < 7; tray++) {
          box(rack, tray % 2 ? panel : steel, 0, .91 - tray * .30, .40, .61, .17, .10);
          box(rack, tray % 3 ? accent : secondary, -.20, .91 - tray * .30, .458, .11, .055, .018);
        }
        racks.push(rack);
      }
      const node = mount(-.58, 1.03, -1.5, .8);
      const drifting = attach(node, 0, 0, 0);
      box(drifting, panel, 0, 0, 0, .87, .62, .73);
      box(drifting, accent, 0, 0, .385, .50, .16, .045);
      animate.push(time => {
        for (const [i, rack] of racks.entries()) rack.rotation.set(0, -.23 + Math.sin(time * .39 + i) * .25, Math.sin(time * .61 + i) * .09);
        drifting.rotation.set(time * .43, time * .31, -.27);
        drifting.position.y = Math.sin(time * .82) * .38;
      });
      break;
    }
    case 8: { // Quantum Rift: separated portal segments and loose fragments.
      const portal = mount(.57, .38, -.8);
      const segments = attach(portal, 0, 0, 0);
      const opening = ring(portal, accent, 0, 0, -.11, 1.94);
      orb(portal, glass, 0, 0, -.31, 1.62, 1.62, .22);
      for (let i = 0; i < 8; i++) {
        const angle = i * TAU / 8;
        const z = i % 3 * .28 - .28;
        box(segments, i % 2 ? panel : steel, Math.cos(angle) * 1.24, Math.sin(angle) * 1.24, z, .69, .38, .53).rotation.z = angle + HALF_PI;
        box(segments, secondary, Math.cos(angle) * 1.14, Math.sin(angle) * 1.14, z + .29, .53, .10, .072).rotation.z = angle + HALF_PI;
      }
      const shards = Array.from({ length: 6 }, () => crystal(portal, secondary, 0, 0, 0, .17, .28, .21));
      animate.push(time => {
        segments.rotation.set(.15 + .14 * Math.sin(time * .44), -.39 + .13 * Math.cos(time * .54), time * .28);
        opening.rotation.z = -time * .7;
        for (const [i, shard] of shards.entries()) {
          const angle = time * (.64 + i * .05) + i * TAU / shards.length;
          shard.position.set(Math.cos(angle) * (1.08 + i * .081), Math.sin(angle) * (1.08 + i * .081), Math.sin(angle * 1.3) * .69);
          shard.rotation.set(angle, angle * .83, 0);
        }
      });
      break;
    }
    case 9: { // Skybreak Apex: transmitter mast and a separate long-range dish.
      const mast = mount(.62, .29, -.56);
      for (const x of [-.29, .29]) {
        box(mast, steel, x, -.19, 0, .105, 4.38, .13);
        for (let i = 0; i < 8; i++) box(mast, frame, 0, i * .54 - 2.04, .04, .78, .066, .08).rotation.z = i % 2 ? .49 : -.49;
      }
      box(mast, frame, 0, 1.94, 0, .83, .45, .51);
      pipe(mast, accent, 0, 2.42, 0, .07, .62);
      orb(mast, warning, 0, 2.77, 0, .17);
      const arms = [-1, 1].map(side => {
        const arm = attach(mast, side * .31, 1.73, .04);
        box(arm, steel, side * .52, 0, 0, 1.04, .12, .19);
        box(arm, accent, side * .96, .05, .13, .18, .31, .08);
        return arm;
      });
      const farDish = satellite(mount(-.59, .38, -3.35, .94), 2.05);
      animate.push(time => {
        const extension = 1 + Math.sin(time * .68) * .27;
        for (const arm of arms) arm.scale.x = extension;
        farDish.rotation.set(-.24, time * .44, -.08);
      });
      break;
    }
    case 10: { // Inferno Foundry: overhead crane and a line of moving molds.
      const foundry = mount(-.52, .43, -.60);
      box(foundry, steel, 0, 1.68, 0, 4.18, .28, .48);
      box(foundry, frame, -1.84, -.28, 0, .24, 4.08, .40);
      const carriage = attach(foundry, 0, 0, 0);
      box(carriage, accent, 0, 1.65, .12, .66, .42, .59);
      const cable = box(carriage, steel, 0, .96, 0, .065, 1.15, .07);
      const crucible = attach(carriage, 0, .25, 0);
      pipe(crucible, panel, 0, -.19, 0, .93, .48);
      pipe(crucible, accent, 0, .03, 0, .95, .13);
      orb(crucible, warning, 0, .10, 0, .73, .10, .65);
      const belt = mount(.38, -1.55, -2.4);
      box(belt, steel, 0, -.12, 0, 7.4, .18, .62);
      const molds = Array.from({ length: 4 }, () => {
        const mold = attach(belt, 0, .10, 0);
        box(mold, frame, 0, 0, 0, .67, .28, .57);
        box(mold, accent, 0, .15, 0, .47, .05, .37);
        return mold;
      });
      animate.push(time => {
        carriage.position.x = Math.sin(time * .47) * 1.37;
        const drop = .19 + .23 * Math.sin(time * .71);
        crucible.position.y = .25 - drop;
        cable.position.y = .96 - drop / 2;
        cable.scale.y = 1.15 + drop;
        for (const [i, mold] of molds.entries()) mold.position.x = cycle(time, .71, 7.2, i * 1.8 + 2);
      });
      break;
    }
    case 11: { // Abyssal Data Ocean: coral-covered servers and a lit submersible.
      const reef = mount(.55, -.14, -1.15);
      for (let i = 0; i < 4; i++) {
        const x = i * .84 - 1.09;
        const height = 2 + .43 * (i % 3);
        box(reef, frame, x, -.13 - i * .24, i * -.30, .74, height, .64);
        for (let bay = 0; bay < 5; bay++) {
          const y = (bay - 1.4) * .36 - i * .22;
          box(reef, panel, x, y, .34 - i * .30, .59, .19, .06);
          box(reef, accent, x + .20, y, .376 - i * .30, .10, .065, .025);
        }
        for (let branch = 0; branch < 3; branch++) {
          const coral = orb(reef, i % 2 ? secondary : accent, x - .27 + branch * .19, height * .45 - i * .21, .23 - i * .30, .18, .79 - branch * .12, .21);
          coral.rotation.z = (branch - 1) * .39;
        }
      }
      const lane = mount(-.45, .74, -.47);
      const sub = attach(lane, 0, 0, 0);
      orb(sub, steel, 0, 0, 0, .97, .88, .88);
      orb(sub, glass, .21, .04, .29, .57, .49, .42);
      ring(sub, accent, .23, .045, .468, .50);
      orb(sub, warning, .47, -.17, .33, .19);
      const lamp = mesh(sub, shapes.cone, beam, 1.30, -.33, .33, .64, 1.6, .64);
      lamp.rotation.z = 1.43;
      animate.push(time => {
        sub.position.x = Math.sin(time * .40) * 1.37;
        sub.position.y = Math.sin(time * .82) * .37;
        sub.rotation.y = Math.cos(time * .40) * .48;
      });
      break;
    }
    case 12: { // Stratosphere Relay: tethered aerostats and a service drone.
      const sky = mount(.51, .7, -1.0);
      const floaters: Group[] = [];
      for (const side of [-1, 1]) {
        const buoy = attach(sky, side * .84, side * .53, side * -.65);
        orb(buoy, steel, 0, .72, 0, 1.50, .96, .84);
        orb(buoy, glass, 0, .87, .15, 1.36, .56, .68);
        box(buoy, secondary, 0, .26, 0, 1.03, .075, .18);
        for (const x of [-.35, .35]) box(buoy, frame, x, -.01, 0, .037, .57, .04);
        box(buoy, frame, 0, -.28, 0, .81, .23, .46);
        const dish = satellite(attach(buoy, .29, -.38, -.14), .64);
        dish.rotation.set(-.31, side * .49, -.12);
        floaters.push(buoy);
      }
      const drone = attach(sky, 0, 0, .40);
      drone.scale.setScalar(.48);
      craft(drone);
      animate.push(time => {
        for (const [i, buoy] of floaters.entries()) {
          buoy.position.y = (i ? .53 : -.53) + Math.sin(time * .6 + i * 1.6) * .24;
          buoy.rotation.z = Math.sin(time * .47 + i) * .13;
        }
        drone.position.set(Math.cos(time * .92) * 1.47, Math.sin(time * .92) * .62, Math.sin(time * .92) * .48);
        drone.rotation.set(.12, time * .92 + HALF_PI, -.16);
      });
      break;
    }
    case 13: { // Terra Core Citadel: geode plates, crystal veins and drilling rig.
      const geode = mount(.59, .26, -.72);
      for (let i = 0; i < 8; i++) {
        const angle = i * TAU / 8;
        mesh(geode, shapes.rock, i % 2 ? panel : frame, Math.cos(angle) * 1.36, Math.sin(angle) * 1.22, -.19, 1.15, 1.18, 1.10).rotation.z = angle + .29;
      }
      for (let i = 0; i < 6; i++) {
        const angle = i * TAU / 6;
        crystal(geode, i % 2 ? accent : secondary, Math.cos(angle) * .71, Math.sin(angle) * .67, .15, .47, .88, .53).rotation.z = angle - HALF_PI;
      }
      const core = crystal(geode, accent, 0, 0, .20, .84, 1.39, .93);
      const rig = mount(-.58, -.04, -1.63);
      box(rig, steel, 0, .14, 0, 1.23, 1.30, 1.05);
      const drill = attach(rig, .82, 0, 0);
      drill.rotation.z = -HALF_PI;
      mesh(drill, shapes.cone, steel, 0, .83, 0, .71, 1.60, .71);
      for (let i = 0; i < 4; i++) {
        ring(drill, i % 2 ? warning : steel, 0, i * .28 + .27, 0, .63 - i * .105).rotation.x = HALF_PI;
      }
      box(drill, accent, .33, .52, 0, .065, .58, .12).rotation.z = .24;
      animate.push(time => {
        core.rotation.set(.17, time * .27, .14);
        drill.rotation.y = time * 2.15;
        drill.position.x = .83 + Math.sin(time * .66) * .23;
      });
      break;
    }
  }

  return {
    model,
    update(time: number, cameraX: number, cameraY: number, horizontal: number) {
      for (const update of animate) update(time, cameraX, cameraY, horizontal);
    },
    dispose() {
      for (const surface of materials) surface.dispose();
    },
  };
}
