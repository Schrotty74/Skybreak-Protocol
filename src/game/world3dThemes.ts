import type { LevelTheme } from "../levelData";

type Shape = "box" | "hex" | "cylinder" | "crystal" | "sphere" | "ring";
type Finish = "armor" | "dark" | "accent" | "secondary" | "signal";
type Vector = readonly [number, number, number];

type Detail = {
  shape: Shape;
  finish: Finish;
  position: Vector;
  size: Vector;
  rotation?: Vector;
};

type SectorDesign = {
  hull: Shape;
  hullColor: string;
  nacelle: Shape;
  span: number;
  patrolDetails: readonly Detail[];
  platformColor: string;
  platformDepth: number;
  roughness: number;
  blockDetails: readonly Detail[];
};

function detail(shape: Shape, finish: Finish, position: Vector, size: Vector, rotation?: Vector): Detail {
  return { shape, finish, position, size, rotation };
}

// Details use model coordinates, with +Z facing the player. Block details
// share their horizontal layout between walkway slabs and destructible walls.
export const WORLD_3D_THEMES: Record<LevelTheme["motif"], SectorDesign> = {
  0: { // Neon Undercity
    hull: "hex", hullColor: "#235479", nacelle: "cylinder", span: 1.16,
    patrolDetails: [detail("box", "accent", [0, .31, .04], [.58, .07, .43])],
    platformColor: "#3c5675", platformDepth: 1, roughness: .45,
    blockDetails: [detail("box", "accent", [0, .36, .56], [3.02, .07, .07])],
  },
  1: { // Chrome Bazaar
    hull: "box", hullColor: "#a49bb9", nacelle: "hex", span: 1.04,
    patrolDetails: [
      detail("box", "dark", [0, .32, .19], [1.09, .20, .84]),
      detail("box", "secondary", [0, .37, .64], [.83, .13, .09]),
      detail("box", "armor", [.61, -.24, .1], [.26, .44, .67]),
      detail("box", "armor", [-.61, -.24, .1], [.26, .44, .67]),
    ],
    platformColor: "#9e8db1", platformDepth: 1.07, roughness: .24,
    blockDetails: [
      detail("box", "dark", [0, -.05, .66], [1.64, .53, .16]),
      detail("box", "secondary", [-.26, .04, .76], [.88, .12, .05]),
      detail("box", "accent", [.55, -.13, .75], [.31, .14, .05]),
    ],
  },
  2: { // Toxic Transit
    hull: "cylinder", hullColor: "#456143", nacelle: "cylinder", span: 1.14,
    patrolDetails: [
      detail("cylinder", "accent", [-.56, .25, 0], [.31, .88, .31], [Math.PI / 2, 0, .18]),
      detail("cylinder", "accent", [.56, .25, 0], [.31, .88, .31], [Math.PI / 2, 0, -.18]),
      detail("box", "dark", [0, -.38, 0], [.71, .32, .71]),
    ],
    platformColor: "#485f40", platformDepth: 1.04, roughness: .86,
    blockDetails: [
      detail("cylinder", "accent", [-.80, -.04, .65], [.31, .77, .31], [0, 0, -.32]),
      detail("cylinder", "accent", [.80, -.04, .65], [.31, .77, .31], [0, 0, .32]),
      detail("box", "dark", [0, -.30, .67], [1.95, .14, .19]),
    ],
  },
  3: { // Crimson Firewall
    hull: "hex", hullColor: "#731e32", nacelle: "box", span: 1.07,
    patrolDetails: [
      detail("box", "armor", [-.72, .22, .23], [.46, .82, .46], [0, .24, -.31]),
      detail("box", "armor", [.72, .22, .23], [.46, .82, .46], [0, -.24, .31]),
      detail("box", "signal", [0, -.29, .62], [1.06, .13, .14]),
    ],
    platformColor: "#5c2031", platformDepth: 1.16, roughness: .33,
    blockDetails: [-1.06, -.52, 0, .52, 1.06].map(x =>
      detail("box", "secondary", [x, .04, .69], [.16, .63, .11], [0, 0, -.32])),
  },
  4: { // Azure Data Sea
    hull: "sphere", hullColor: "#185a92", nacelle: "sphere", span: 1.26,
    patrolDetails: [
      detail("sphere", "accent", [0, .28, .06], [.92, .42, .81]),
      detail("box", "secondary", [-.99, -.17, -.12], [.88, .14, .62], [0, .26, -.34]),
      detail("box", "secondary", [.99, -.17, -.12], [.88, .14, .62], [0, -.26, .34]),
    ],
    platformColor: "#285c88", platformDepth: 1.10, roughness: .32,
    blockDetails: [
      detail("sphere", "secondary", [-.58, .13, .52], [1.42, .31, .54], [0, 0, -.20]),
      detail("sphere", "accent", [.57, -.03, .55], [1.52, .32, .51], [0, 0, .21]),
    ],
  },
  5: { // Violet Reactor
    hull: "crystal", hullColor: "#592b83", nacelle: "ring", span: 1.12,
    patrolDetails: [
      detail("crystal", "secondary", [0, .45, -.03], [.65, 1.0, .57], [0, .33, .09]),
      detail("crystal", "accent", [-.72, .26, -.14], [.40, .76, .42], [0, 0, .51]),
      detail("crystal", "accent", [.72, .26, -.14], [.40, .76, .42], [0, 0, -.51]),
    ],
    platformColor: "#51346b", platformDepth: 1.07, roughness: .30,
    blockDetails: [
      detail("crystal", "secondary", [0, .05, .69], [.62, .74, .41], [0, .32, .12]),
      detail("crystal", "accent", [-.6, -.09, .58], [.42, .45, .43], [0, .27, .38]),
      detail("crystal", "accent", [.62, -.07, .57], [.43, .56, .43], [0, .14, -.38]),
    ],
  },
  6: { // Solar Megagrid
    hull: "box", hullColor: "#80552c", nacelle: "box", span: 1.24,
    patrolDetails: [-1, 1].flatMap(side => [
      detail("box", "dark", [side * 1.13, .20, -.12], [1.02, .10, .97], [0, 0, side * .12]),
      detail("box", "accent", [side * 1.13, .27, -.12], [.85, .045, .76], [0, 0, side * .12]),
    ]),
    platformColor: "#7b5330", platformDepth: .95, roughness: .37,
    blockDetails: [-1.08, -.36, .36, 1.08].map(x =>
      detail("box", "accent", [x, .17, .62], [.57, .43, .13], [-.19, 0, 0])),
  },
  7: { // Ghost Network
    hull: "ring", hullColor: "#417578", nacelle: "ring", span: 1.23,
    patrolDetails: [
      detail("box", "secondary", [-.55, .44, -.18], [.36, .12, .52], [0, .3, -.25]),
      detail("box", "accent", [.48, -.27, -.18], [.38, .14, .46], [0, -.3, .24]),
      detail("sphere", "accent", [0, .03, .32], [.46, .46, .43]),
    ],
    platformColor: "#416e76", platformDepth: .88, roughness: .27,
    blockDetails: [-1.04, -.36, .36, 1.04].map((x, i) =>
      detail("box", i % 2 ? "secondary" : "accent", [x, i % 2 ? -.15 : .19, .66], [.50, .15, .13])),
  },
  8: { // Quantum Rift
    hull: "crystal", hullColor: "#463c87", nacelle: "ring", span: 1.10,
    patrolDetails: [
      detail("ring", "accent", [0, .08, .36], [1.46, 1.32, 1.13], [.09, .44, .2]),
      detail("ring", "secondary", [0, .05, -.15], [1.74, 1.46, .99], [.42, -.62, .2]),
    ],
    platformColor: "#453467", platformDepth: 1.04, roughness: .38,
    blockDetails: [
      detail("ring", "secondary", [0, .02, .69], [.88, .88, .73], [0, .31, 0]),
      detail("crystal", "accent", [0, .02, .76], [.32, .45, .22]),
      detail("box", "secondary", [-.89, -.05, .62], [.68, .08, .10]),
      detail("box", "secondary", [.89, -.05, .62], [.68, .08, .10]),
    ],
  },
  9: { // Skybreak Apex
    hull: "hex", hullColor: "#9daebe", nacelle: "hex", span: 1.13,
    patrolDetails: [
      detail("box", "accent", [0, .33, -.04], [.98, .22, .82]),
      detail("box", "secondary", [0, .67, -.30], [.10, .64, .11]),
      detail("sphere", "signal", [0, .99, -.30], [.22, .22, .22]),
    ],
    platformColor: "#93a5b7", platformDepth: .90, roughness: .31,
    blockDetails: [
      detail("box", "secondary", [0, .02, .68], [2.08, .09, .11]),
      detail("box", "signal", [0, .03, .73], [.22, .75, .14]),
    ],
  },
  10: { // Inferno Foundry
    hull: "cylinder", hullColor: "#71361d", nacelle: "cylinder", span: 1.06,
    patrolDetails: [
      detail("cylinder", "dark", [-.51, -.35, 0], [.37, .82, .37], [Math.PI / 2, 0, 0]),
      detail("cylinder", "dark", [.51, -.35, 0], [.37, .82, .37], [Math.PI / 2, 0, 0]),
      detail("box", "accent", [0, -.33, .64], [.88, .18, .13]),
      detail("box", "secondary", [0, .37, .19], [.78, .15, .71]),
    ],
    platformColor: "#633520", platformDepth: 1.16, roughness: .79,
    blockDetails: [-.81, 0, .81].flatMap(x => [
      detail("cylinder", "dark", [x, -.05, .64], [.46, .24, .46], [Math.PI / 2, 0, 0]),
      detail("ring", "accent", [x, -.05, .79], [.49, .49, .70]),
    ]),
  },
  11: { // Abyssal Data Ocean
    hull: "sphere", hullColor: "#215087", nacelle: "sphere", span: 1.14,
    patrolDetails: [
      detail("sphere", "secondary", [0, .20, .52], [.82, .58, .50]),
      detail("sphere", "accent", [-.82, -.21, .29], [.38, .59, .42]),
      detail("sphere", "accent", [.82, -.26, .26], [.41, .68, .39]),
    ],
    platformColor: "#284d7f", platformDepth: 1.10, roughness: .56,
    blockDetails: [
      detail("sphere", "secondary", [-.94, -.02, .65], [.51, .61, .52]),
      detail("sphere", "accent", [-.37, -.13, .68], [.32, .39, .48]),
      detail("sphere", "accent", [.36, -.12, .68], [.32, .41, .46]),
      detail("sphere", "secondary", [.93, .02, .63], [.53, .67, .53]),
    ],
  },
  12: { // Stratosphere Relay
    hull: "hex", hullColor: "#8eb2c8", nacelle: "sphere", span: 1.32,
    patrolDetails: [
      detail("box", "armor", [-1.0, .12, -.23], [1.04, .16, .58], [0, -.31, -.15]),
      detail("box", "armor", [1.0, .12, -.23], [1.04, .16, .58], [0, .31, .15]),
      detail("sphere", "secondary", [0, .20, .16], [.84, .44, .86]),
      detail("box", "signal", [0, .48, -.38], [.12, .44, .21]),
    ],
    platformColor: "#6f9eb8", platformDepth: .82, roughness: .30,
    blockDetails: [
      detail("box", "secondary", [0, .18, .57], [2.56, .15, .24], [0, 0, .05]),
      detail("box", "accent", [0, -.09, .61], [2.22, .08, .18], [0, 0, .05]),
    ],
  },
  13: { // Terra Core Citadel
    hull: "crystal", hullColor: "#4a5b3f", nacelle: "hex", span: 1.10,
    patrolDetails: [
      detail("crystal", "armor", [-.78, .16, .12], [.78, .85, .78], [0, .48, -.24]),
      detail("crystal", "armor", [.78, .16, .12], [.78, .85, .78], [0, -.48, .24]),
      detail("crystal", "accent", [0, .27, .53], [.66, .80, .48], [0, .23, .17]),
    ],
    platformColor: "#4b6148", platformDepth: 1.16, roughness: .85,
    blockDetails: [
      detail("crystal", "dark", [-.97, .01, .63], [.71, .71, .56], [0, .43, -.30]),
      detail("crystal", "accent", [0, .04, .67], [.60, .65, .42], [0, .32, .20]),
      detail("crystal", "dark", [.97, -.02, .62], [.67, .79, .56], [0, -.43, .21]),
    ],
  },
};
