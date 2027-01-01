<script setup lang="ts">
// 小猫建模与绘制参考自开源项目: https://github.com/qianyiai/KuroCat.git (MIT License)
import { ref, onMounted, onUnmounted, watch } from "vue";

export type CatBreedId =
  | "silver"
  | "black"
  | "ragdoll"
  | "orange"
  | "calico"
  | "tuxedo"
  | "siamese";

interface Vec2 {
  x: number;
  y: number;
}

interface BreedTheme {
  furTop: string;
  furBottom: string;
  bellyBib: string | null;
  earLeft: string;
  earRight: string;
  earInner: string | null;
  tailBase: string;
  tailTip: string;
  tailStripes?: string;
   tailPlume?: boolean;
  armColor: string;
  pawColor: string;
  pawOutline: string | null;
  creaseColor: string;
  eyeTop: string;
  eyeBottom: string;
  pupilColor: string;
  roundPupil: boolean;
  upperLiner: string | null;
  squintColor: string;
  noseColor: string | null;
  mouthColor: string | null;
  whiskerColor: string;
  darkBase: boolean;
  pattern: "solid" | "shaded" | "bicolor" | "tabby" | "calico" | "tuxedo" | "siamese";
}

const BREED_THEMES: Record<CatBreedId, BreedTheme> = {
  black: {
    furTop: "#171619",
    furBottom: "#121113",
    bellyBib: null,
    earLeft: "#141315",
    earRight: "#141315",
    earInner: null,
    tailBase: "#141315",
    tailTip: "#141315",
    armColor: "#141315",
    pawColor: "#141315",
    pawOutline: null,
    creaseColor: "rgba(220, 224, 230, 0.58)",
    eyeTop: "#e2f547",
    eyeBottom: "#c9e632",
    pupilColor: "#0e0e10",
    roundPupil: false,
    upperLiner: null,
    squintColor: "#d4f044",
    noseColor: null,
    mouthColor: null,
    whiskerColor: "rgba(245, 247, 250, 0.88)",
    darkBase: true,
    pattern: "solid",
  },
  silver: {
    furTop: "#b9c3d1",
    furBottom: "#eef2f7",
    bellyBib: "#ffffff",
    earLeft: "#98a4b5",
    earRight: "#98a4b5",
    earInner: "#f5b3c0",
    tailBase: "#a8b3c2",
    tailTip: "#5b6677",
    tailPlume: true,
    armColor: "#e6ecf3",
    pawColor: "#ffffff",
    pawOutline: "rgba(100, 116, 139, 0.55)",
    creaseColor: "rgba(100, 116, 139, 0.52)",
    eyeTop: "#1d8a63",
    eyeBottom: "#7ce8be",
    pupilColor: "#0f172a",
    roundPupil: true,
    upperLiner: "#253245",
    squintColor: "#253245",
    noseColor: "#ec7b8b",
    mouthColor: "#475569",
    whiskerColor: "rgba(82, 96, 117, 0.72)",
    darkBase: false,
    pattern: "shaded",
  },
  ragdoll: {
    furTop: "#f8f3ec",
    furBottom: "#f1e9de",
    bellyBib: "#ffffff",
    earLeft: "#8e7c70",
    earRight: "#8e7c70",
    earInner: "#f4c0c7",
    tailBase: "#948276",
    tailTip: "#7c6b60",
    tailPlume: true,
    armColor: "#f6f0e8",
    pawColor: "#fcfaf5",
    pawOutline: "rgba(112, 98, 88, 0.62)",
    creaseColor: "rgba(125, 110, 98, 0.58)",
    eyeTop: "#2b6ee8",
    eyeBottom: "#7cc6ff",
    pupilColor: "#101624",
    roundPupil: true,
    upperLiner: "#232838",
    squintColor: "#232838",
    noseColor: "#ec6e80",
    mouthColor: "#3d3538",
    whiskerColor: "rgba(98, 86, 76, 0.68)",
    darkBase: false,
    pattern: "bicolor",
  },
  orange: {
    furTop: "#ef9a45",
    furBottom: "#f5b062",
    bellyBib: "#fdf6e8",
    earLeft: "#df8630",
    earRight: "#df8630",
    earInner: "#f3b9b5",
    tailBase: "#eb9640",
    tailTip: "#b85d19",
    tailStripes: "#c2621a",
    armColor: "#f2a452",
    pawColor: "#fdf6e8",
    pawOutline: "rgba(120, 74, 34, 0.55)",
    creaseColor: "rgba(120, 74, 34, 0.52)",
    eyeTop: "#b86b14",
    eyeBottom: "#ffd369",
    pupilColor: "#141210",
    roundPupil: false,
    upperLiner: "#5c3918",
    squintColor: "#523318",
    noseColor: "#ee8290",
    mouthColor: "#5c3e24",
    whiskerColor: "rgba(107, 67, 34, 0.72)",
    darkBase: false,
    pattern: "tabby",
  },
  calico: {
    furTop: "#fcfaf5",
    furBottom: "#f4efe4",
    bellyBib: "#ffffff",
    earLeft: "#e58e3c",
    earRight: "#383230",
    earInner: "#f2bfc4",
    tailBase: "#e58e3c",
    tailTip: "#383230",
    armColor: "#fcfaf5",
    pawColor: "#ffffff",
    pawOutline: "rgba(87, 78, 72, 0.55)",
    creaseColor: "rgba(96, 86, 78, 0.5)",
    eyeTop: "#558b38",
    eyeBottom: "#c9e87c",
    pupilColor: "#101412",
    roundPupil: false,
    upperLiner: "#36302e",
    squintColor: "#36302e",
    noseColor: "#ef8c9b",
    mouthColor: "#4c4442",
    whiskerColor: "rgba(86, 76, 70, 0.68)",
    darkBase: false,
    pattern: "calico",
  },
  tuxedo: {
    furTop: "#202228",
    furBottom: "#17191e",
    bellyBib: "#faf9f5",
    earLeft: "#1d1f24",
    earRight: "#1d1f24",
    earInner: "#dfb6bc",
    tailBase: "#1d1f24",
    tailTip: "#faf9f5",
    armColor: "#1d1f24",
    pawColor: "#faf9f5",
    pawOutline: "rgba(44, 47, 56, 0.55)",
    creaseColor: "rgba(220, 224, 232, 0.55)",
    eyeTop: "#6db840",
    eyeBottom: "#d8f568",
    pupilColor: "#0e1012",
    roundPupil: false,
    upperLiner: null,
    squintColor: "#c8f052",
    noseColor: "#ee92a0",
    mouthColor: "#47505c",
    whiskerColor: "rgba(240, 244, 248, 0.88)",
    darkBase: true,
    pattern: "tuxedo",
  },
  siamese: {
    furTop: "#efe4d2",
    furBottom: "#e5d5bc",
    bellyBib: "#f8f2e7",
    earLeft: "#3e2e24",
    earRight: "#3e2e24",
    earInner: "#b89b8a",
    tailBase: "#4a382c",
    tailTip: "#2c2018",
    armColor: "#dfd0b8",
    pawColor: "#4a382c",
    pawOutline: null,
    creaseColor: "rgba(76, 59, 48, 0.52)",
    eyeTop: "#1f57b8",
    eyeBottom: "#8ad4ff",
    pupilColor: "#0e1320",
    roundPupil: true,
    upperLiner: "#231914",
    squintColor: "#8ad4ff",
    noseColor: "#2b1e17",
    mouthColor: "#cbb5a2",
    whiskerColor: "rgba(235, 224, 210, 0.82)",
    darkBase: false,
    pattern: "siamese",
  },
};

// KuroCat 原版实测猫身剪影切片（t: 0.12 额头 -> 1.00 坐姿底盘）
const BODY_SLICES: Array<{ t: number; hw: number }> = [
  { t: 0.12, hw: 49 },
  { t: 0.21, hw: 56 },
  { t: 0.30, hw: 60 },
  { t: 0.38, hw: 52 },
  { t: 0.47, hw: 54 },
  { t: 0.57, hw: 62 },
  { t: 0.68, hw: 70 },
  { t: 0.79, hw: 73 },
  { t: 0.90, hw: 69 },
  { t: 0.97, hw: 58 },
  { t: 1.00, hw: 46 },
];

const LOGICAL_W = 320;
const LOGICAL_H = 250;
const CAT_CX = 172;
const CAT_TOP_Y = 14;
const CAT_HEIGHT = 186;

const props = defineProps<{
  breed: CatBreedId;
  mood: "happy" | "normal" | "hungry";
  gender: "male" | "female";
  actionSeq: number;
  actionType: "pet" | "feed" | "";
}>();

const emit = defineEmits<{
  (e: "pet"): void;
}>();

const stageRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

// 离屏画布：先把整只小猫（尾巴+猫身+双耳+无缝双臂）合成为单一剪影，再统一加贴纸白边，彻底消除胸口白框割裂感
let offCanvas: HTMLCanvasElement | null = null;
let offCtx: CanvasRenderingContext2D | null = null;

let rafId = 0;
let targetLookX = 0;
let targetLookY = 0;
let curLookX = 0;
let curLookY = 0;

let isBlinking = false;
let blinkTimer: number | undefined;

let typingSide: "left" | "right" | null = null;
let typingTimer: number | undefined;
let lastTypedKeyIndex = 3;

let activeAction: "none" | "pet" | "feed" = "none";
let actionTimer: number | undefined;

let earTwitchSide: -1 | 1 | 0 = 0;
let earTwitchStart = 0;
let nextFidgetAt = 3.0;

function spinePoint(t: number, breath: number, leanX: number, hunchY: number): Vec2 {
  const u = Math.max(0, Math.min(1, 1 - t));
  const shear = u * u * (3 - 2 * u);
  return {
    x: CAT_CX + leanX * shear,
    y: CAT_TOP_Y + t * CAT_HEIGHT + (breath + hunchY) * shear,
  };
}

// 绘制 KuroCat 原版圆润锥形猫前臂（肩部粗 -> 手腕细 + 肉球爪垫 + 仅在胸腹交界处渐隐的柔和分隔线）
function drawPlumpArm(
  ctx: CanvasRenderingContext2D,
  theme: BreedTheme,
  dirty: boolean,
  side: "left" | "right",
  sx: number,
  sy: number,
  px: number,
  py: number,
  withBodyCrease: boolean
) {
  const dx = px - sx;
  const dy = py - sy;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const wristDist = Math.max(6, len - 7);
  const wx = sx + ux * wristDist;
  const wy = sy + uy * wristDist;

  const rShoulder = 13.5;
  const rWrist = 9.4;
  const pawRx = 13.4;
  const pawRy = 10.6;

  const bowSide = side === "left" ? -1 : 1;
  const bowAmp = Math.min(6.5, len * 0.055);
  const midX = (sx + wx) * 0.5 + bowSide * bowAmp * Math.abs(uy);
  const midY = (sy + wy) * 0.5 + bowAmp * 0.4 * Math.abs(ux);

  const armFill = dirty ? (theme.darkBase ? "#2f323a" : "#b8c0cc") : theme.armColor;
  const pawFill = dirty ? (theme.darkBase ? "#363a44" : "#cbd2dc") : theme.pawColor;

  ctx.save();

  // 手臂锥形曲线
  ctx.beginPath();
  ctx.moveTo(sx + nx * rShoulder, sy + ny * rShoulder);
  ctx.quadraticCurveTo(
    midX + nx * (rShoulder * 0.86),
    midY + ny * (rShoulder * 0.86),
    wx + nx * rWrist,
    wy + ny * rWrist
  );
  ctx.lineTo(wx - nx * rWrist, wy - ny * rWrist);
  ctx.quadraticCurveTo(
    midX - nx * (rShoulder * 0.86),
    midY - ny * (rShoulder * 0.86),
    sx - nx * rShoulder,
    sy - ny * rShoulder
  );
  ctx.closePath();

  // 顶部肩部透明渐入，使肩膀与胸口毛色 100% 无缝融为一体
  const armGrad = ctx.createLinearGradient(sx, sy, px, py);
  armGrad.addColorStop(0.0, armFill);
  armGrad.addColorStop(0.78, armFill);
  armGrad.addColorStop(1.0, pawFill);
  ctx.fillStyle = armGrad;
  ctx.fill();

  // 肩部圆帽衔接
  ctx.fillStyle = armFill;
  ctx.beginPath();
  ctx.arc(sx, sy, rShoulder * 0.96, 0, Math.PI * 2);
  ctx.fill();

  // 圆润肉球小猫爪
  ctx.fillStyle = pawFill;
  ctx.beginPath();
  ctx.ellipse(px, py, pawRx, pawRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // 浅色猫爪底部柔和轮廓弧线（防止白爪子在白键盘上糊成一片）
  if (theme.pawOutline) {
    const pawAng = Math.atan2(dy, dx);
    ctx.strokeStyle = theme.pawOutline;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(px, py, pawRx, pawRy, 0, pawAng - Math.PI * 0.6, pawAng + Math.PI * 0.6);
    ctx.stroke();
  }

  // 两根小脚趾缝细线
  ctx.strokeStyle = theme.creaseColor;
  ctx.lineWidth = 1.3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px - 4.2, py + 2.2);
  ctx.lineTo(px - 4.0, py + pawRy - 1.5);
  ctx.moveTo(px + 4.0, py + 2.2);
  ctx.lineTo(px + 4.2, py + pawRy - 1.5);
  ctx.stroke();

  // 仅在手臂跨越身体中段时绘制渐隐侧边线（还原截图小黑猫胸前两道细腻灰白腿线，绝不封顶！）
  if (withBodyCrease && len > 24) {
    const startFrac = 0.24;
    const endFrac = 0.80;
    ctx.lineWidth = 1.45;
    for (const sgn of [-1, 1]) {
      const csx = sx + ux * (len * startFrac) + nx * sgn * (rShoulder * 0.84);
      const csy = sy + uy * (len * startFrac) + ny * sgn * (rShoulder * 0.84);
      const cex = sx + ux * (len * endFrac) + nx * sgn * (rWrist * 1.0);
      const cey = sy + uy * (len * endFrac) + ny * sgn * (rWrist * 1.0);

      const lineGrad = ctx.createLinearGradient(csx, csy, cex, cey);
      lineGrad.addColorStop(0.0, "rgba(0,0,0,0)");
      lineGrad.addColorStop(0.25, theme.creaseColor);
      lineGrad.addColorStop(0.85, theme.creaseColor);
      lineGrad.addColorStop(1.0, "rgba(0,0,0,0)");

      ctx.strokeStyle = lineGrad;
      ctx.beginPath();
      ctx.moveTo(csx, csy);
      ctx.lineTo(cex, cey);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// 绘制桌面外设：左侧迷你鼠标 + 白橙机械小键盘 + 右侧猫粮碗
function drawDeskAndProps(
  ctx: CanvasRenderingContext2D,
  mouseX: number,
  mouseY: number,
  isTyping: boolean,
  keyIdx: number,
  isHungry: boolean,
  isFemale: boolean
) {
  // 桌面柔和投影底垫
  const deskShadow = ctx.createRadialGradient(160, 218, 12, 160, 218, 138);
  deskShadow.addColorStop(0, "rgba(15, 23, 42, 0.10)");
  deskShadow.addColorStop(1, "rgba(15, 23, 42, 0)");
  ctx.fillStyle = deskShadow;
  ctx.beginPath();
  ctx.ellipse(160, 218, 138, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. 左侧白色无线小鼠标（带浅蓝灰立体底座，清晰可见）
  ctx.save();
  ctx.translate(mouseX, mouseY);
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.ellipse(0, 3.5, 16, 10.5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 15.5, 10, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // 滚轮中线
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(1, -7.5);
  ctx.lineTo(-0.5, -0.5);
  ctx.stroke();
  ctx.restore();

  // 2. 透视白橙撞色机械小键盘（1:1 还原参考图）
  ctx.save();
  ctx.translate(78, 198);
  // 深灰蓝键盘外壳底座
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(174, 3);
  ctx.lineTo(182, 33);
  ctx.lineTo(-2, 29);
  ctx.closePath();
  ctx.fill();

  // 键盘浅灰内衬面板
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, 2);
  ctx.lineTo(171, 5);
  ctx.lineTo(177, 27);
  ctx.lineTo(3, 23);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 顶部橙色长条装饰键
  ctx.fillStyle = isTyping ? "#f97316" : "#fb923c";
  ctx.beginPath();
  ctx.roundRect(62, 4, 52, 5.2, 1.5);
  ctx.fill();

  // 白色键帽阵列
  const rows = [
    [
      [13, 4, 11],
      [27, 4, 13],
      [43, 4, 15],
      [118, 5, 14],
      [135, 5, 14],
      [152, 5.5, 14],
    ],
    [
      [10, 10.8, 14],
      [27, 11, 16],
      [46, 11.2, 17],
      [66, 11.4, 19],
      [88, 11.6, 19],
      [110, 11.8, 22],
    ],
    [
      [24, 17.8, 21],
      [48, 18, 52],
      [103, 18.6, 19],
    ],
  ];
  let kCounter = 0;
  rows.forEach((row) => {
    row.forEach(([kx, ky, kw]) => {
      const hit = isTyping && kCounter % 6 === keyIdx % 6;
      ctx.fillStyle = hit ? "#fed7aa" : "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(kx, hit ? ky + 0.8 : ky, kw, 4.8, 1);
      ctx.fill();
      kCounter++;
    });
  });

  // 左下角 Ctrl + 右下角橙色方向键组
  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.roundRect(7, 17.2, 14, 5.2, 1.2);
  ctx.roundRect(137, 11.8, 10, 4.8, 1);
  ctx.roundRect(126, 18.2, 10, 4.8, 1);
  ctx.roundRect(138, 18.4, 10, 4.8, 1);
  ctx.roundRect(150, 18.6, 10, 4.8, 1);
  ctx.fill();
  ctx.restore();

  // 3. 右下角小猫粮碗（饥饿时变空碗）
  ctx.save();
  ctx.translate(285, 222);
  ctx.fillStyle = "rgba(15, 23, 42, 0.10)";
  ctx.beginPath();
  ctx.ellipse(0, 9, 20, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isFemale ? "#f9a8d4" : "#7dd3fc";
  ctx.beginPath();
  ctx.moveTo(-18, -3);
  ctx.lineTo(18, -3);
  ctx.lineTo(14, 8);
  ctx.quadraticCurveTo(0, 12, -14, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.ellipse(0, -3, 18, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!isHungry) {
    ctx.fillStyle = "#92400e";
    for (const [fx, fy] of [
      [-7, -4.5],
      [0, -6],
      [7, -4.5],
      [-3, -3.2],
      [4, -3.2],
    ]) {
      ctx.beginPath();
      ctx.ellipse(fx, fy, 3.8, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// 在离屏画布上绘制完整猫咪（无内部割裂白边）
function drawCatOnOffscreen(ctx: CanvasRenderingContext2D, t: number) {
  const theme = BREED_THEMES[props.breed] ?? BREED_THEMES.black;
  const isHungry = props.mood === "hungry";
  const isHappy = props.mood === "happy";
  const isFemale = props.gender === "female";

  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  const breathSpeed = isHappy ? 3.0 : isHungry ? 1.6 : 2.2;
  const breath = Math.sin(t * breathSpeed) * 2.2;
  const bounceY = activeAction === "pet" ? -Math.abs(Math.sin(t * 10)) * 6.5 : 0;
  const hunchY = (typingSide ? 4.5 : 0) + (activeAction === "feed" ? 6 : 0) + bounceY;

  // 脊柱随鼠标自然微倾
  const leanX = curLookX * 12 + (typingSide === "left" ? -3 : typingSide === "right" ? 3 : 0);
  const headTilt =
    curLookX * 0.08 +
    Math.sin(t * 1.3) * 0.02 +
    (isHungry ? 0.06 : 0) +
    (activeAction === "pet" ? Math.sin(t * 12) * 0.06 : 0);
  const faceShift = curLookX * 7.5;

  const headCenter = spinePoint(0.24, breath, leanX, hunchY);
  const hcx = headCenter.x;
  const hcy = headCenter.y;
  const basePt = spinePoint(1.0, breath, leanX, hunchY);

  // ============ 1. S 形灵动长尾巴（还原参考图经典柔美 S 弯弧度） ============
  const tailSpeed = activeAction === "pet" ? 8.0 : isHappy ? 4.0 : isHungry ? 1.1 : 2.3;
  const tailAmp = isHungry ? 2.5 : isHappy ? 9 : 5.5;
  const sway = Math.sin(t * tailSpeed) * tailAmp;
  const swayLag = Math.sin(t * tailSpeed - 0.9) * tailAmp;

  const tailStartX = basePt.x + 34;
  const tailStartY = basePt.y - 16;
  const tailEndX = basePt.x + 114 + sway * 0.35;
  const tailEndY = (isHungry ? basePt.y - 8 : basePt.y - 36) + sway;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = theme.tailPlume ? 16 : 12.5;
  const tailGrad = ctx.createLinearGradient(tailStartX, tailStartY, tailEndX, tailEndY);
  tailGrad.addColorStop(0, isHungry && !theme.darkBase ? "#94a3b8" : theme.tailBase);
  tailGrad.addColorStop(1, isHungry && !theme.darkBase ? "#64748b" : theme.tailTip);
  ctx.strokeStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(tailStartX, tailStartY);
  ctx.bezierCurveTo(
    tailStartX + 36,
    tailStartY + 18,
    tailStartX + 46,
    tailEndY - 14 + swayLag * 0.5,
    tailEndX,
    tailEndY
  );
  ctx.stroke();

  if (theme.tailStripes && !isHungry) {
    ctx.strokeStyle = theme.tailStripes;
    ctx.lineWidth = 3.5;
    for (const u of [0.45, 0.65, 0.82]) {
      const sx = tailStartX + (tailEndX - tailStartX) * u;
      const sy = tailStartY + (tailEndY - tailStartY) * u * 0.7;
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy - 4);
      ctx.lineTo(sx + 4, sy + 4);
      ctx.stroke();
    }
  }
  ctx.restore();

  // ============ 2. 坐姿左右后脚丫 ============
  const pawFill = isHungry ? (theme.darkBase ? "#323640" : "#cbd2dc") : theme.pawColor;
  ctx.fillStyle = pawFill;
  for (const [fx, fy] of [
    [basePt.x - 38, basePt.y - 2],
    [basePt.x + 32, basePt.y - 1],
  ]) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, 13.5, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (theme.pawOutline) {
      ctx.strokeStyle = theme.pawOutline;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  // ============ 3. KuroCat 脊柱变形梨形猫身轮廓 ============
  const scaleK = CAT_HEIGHT / 226;
  const leftPts: Vec2[] = [];
  const rightPts: Vec2[] = [];
  const isPlush = props.breed === "ragdoll" || props.breed === "silver";

  for (const slice of BODY_SLICES) {
    const sp = spinePoint(slice.t, breath, leanX, hunchY);
    let mult = 1.0;
    if (isPlush) {
      if (slice.t <= 0.33) mult = 1.05;
      else if (slice.t <= 0.5) mult = 1.03;
    }
    const hw = slice.hw * scaleK * mult;

    if (slice.t <= 0.38) {
      const tiltW = slice.t <= 0.3 ? 1.0 : (0.42 - slice.t) / 0.12;
      const ang = headTilt * tiltW;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const relY = sp.y - hcy;
      const lx0 = sp.x - hw - hcx;
      const rx0 = sp.x + hw - hcx;
      leftPts.push({
        x: hcx + lx0 * cosA - relY * sinA,
        y: hcy + lx0 * sinA + relY * cosA,
      });
      rightPts.push({
        x: hcx + rx0 * cosA - relY * sinA,
        y: hcy + rx0 * sinA + relY * cosA,
      });
    } else {
      leftPts.push({ x: sp.x - hw, y: sp.y });
      rightPts.push({ x: sp.x + hw, y: sp.y });
    }
  }

  const crownRelY = spinePoint(0.11, breath, leanX, hunchY).y - hcy;
  const crownPt = {
    x: hcx - crownRelY * Math.sin(headTilt),
    y: hcy + crownRelY * Math.cos(headTilt),
  };

  const traceBody = () => {
    ctx.beginPath();
    const cCos = Math.cos(headTilt);
    const cSin = Math.sin(headTilt);
    const inset = 11.5 * scaleK;
    const lift = 5 * scaleK;
    ctx.moveTo(leftPts[0].x + inset * cCos + lift * cSin, leftPts[0].y + inset * cSin - lift * cCos);
    ctx.quadraticCurveTo(
      crownPt.x,
      crownPt.y - 2,
      rightPts[0].x - inset * cCos + lift * cSin,
      rightPts[0].y - inset * cSin - lift * cCos
    );
    ctx.lineTo(rightPts[0].x, rightPts[0].y);
    for (let i = 0; i < rightPts.length - 1; i++) {
      const p0 = rightPts[i];
      const p1 = rightPts[i + 1];
      ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    const lastR = rightPts[rightPts.length - 1];
    const lastL = leftPts[leftPts.length - 1];
    ctx.lineTo(lastR.x, lastR.y);
    ctx.quadraticCurveTo(basePt.x, basePt.y + 5, lastL.x, lastL.y);
    for (let i = leftPts.length - 1; i > 0; i--) {
      const p0 = leftPts[i];
      const p1 = leftPts[i - 1];
      ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    ctx.lineTo(leftPts[0].x, leftPts[0].y);
    ctx.closePath();
  };

  // ============ 4. 双耳（先画在头顶与头部无缝融合） ============
  ctx.save();
  ctx.translate(hcx, hcy);
  ctx.rotate(headTilt);

  const earPerk = isHungry ? -0.34 : isHappy ? 0.06 : 0;
  const airplaneDrop = Math.max(0, -earPerk) * 9;
  const airplaneSpread = Math.max(0, -earPerk) * 5;

  const twitchU = earTwitchSide !== 0 ? (t - earTwitchStart) / 0.35 : 2;
  const twitchAmt = twitchU >= 0 && twitchU <= 1 ? Math.sin(twitchU * Math.PI * 3) * 0.2 * (1 - twitchU) : 0;

  for (const sideSign of [-1, 1] as const) {
    ctx.save();
    const tw = earTwitchSide === sideSign ? twitchAmt : 0;
    ctx.translate(sideSign * (28 * scaleK * 1.18 + airplaneSpread) + faceShift * 0.16, -24 * scaleK + airplaneDrop);
    ctx.rotate(sideSign * (0.08 - earPerk + tw));
    ctx.scale(scaleK * 1.16, scaleK * 1.16);

    const earCol = sideSign === -1 ? theme.earLeft : theme.earRight;
    ctx.fillStyle = isHungry && !theme.darkBase ? "#8a94a6" : earCol;
    ctx.beginPath();
    ctx.moveTo(sideSign * 19, 20);
    ctx.bezierCurveTo(sideSign * 19, -8, sideSign * 12, -25, sideSign * 2.5, -24);
    ctx.bezierCurveTo(sideSign * -9, -21, sideSign * -17, -6, sideSign * -21, 9);
    ctx.closePath();
    ctx.fill();

    if (theme.earInner) {
      const inGrad = ctx.createLinearGradient(0, -14, 0, 11);
      inGrad.addColorStop(0, theme.earInner);
      inGrad.addColorStop(0.75, theme.earInner);
      inGrad.addColorStop(1, "rgba(244, 192, 199, 0)");
      ctx.fillStyle = inGrad;
      ctx.beginPath();
      ctx.moveTo(sideSign * 10.5, 10.5);
      ctx.bezierCurveTo(sideSign * 10, -2.5, sideSign * 6.8, -14, sideSign * 1.5, -13);
      ctx.bezierCurveTo(sideSign * -4.5, -11.5, sideSign * -8.5, -1, sideSign * -10, 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // ============ 5. 填充猫身与裁剪花纹 ============
  traceBody();
  const furGrad = ctx.createLinearGradient(hcx, hcy - 34, basePt.x, basePt.y);
  furGrad.addColorStop(0, theme.furTop);
  furGrad.addColorStop(1, theme.furBottom);
  ctx.fillStyle = furGrad;
  ctx.fill();

  ctx.save();
  traceBody();
  ctx.clip();

  // 胸腹围兜
  const bibSp = spinePoint(0.72, breath, leanX, hunchY);
  if (theme.bellyBib) {
    ctx.fillStyle = theme.bellyBib;
    ctx.beginPath();
    if (theme.pattern === "tuxedo") {
      ctx.ellipse(bibSp.x, bibSp.y + 4, 28, 44, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(bibSp.x, bibSp.y + 6, 36, 46, 0, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  // 身体斑纹
  if (theme.pattern === "tabby") {
    ctx.strokeStyle = "#c2621a";
    ctx.lineWidth = 4.8;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.75;
    for (const sgn of [-1, 1]) {
      for (const ty of [0.58, 0.7, 0.82]) {
        const sp = spinePoint(ty, breath, leanX, hunchY);
        ctx.beginPath();
        ctx.moveTo(sp.x + sgn * 62, sp.y - 2);
        ctx.quadraticCurveTo(sp.x + sgn * 48, sp.y + 3, sp.x + sgn * 36, sp.y - 1);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else if (theme.pattern === "calico") {
    const sp1 = spinePoint(0.64, breath, leanX, hunchY);
    const sp2 = spinePoint(0.8, breath, leanX, hunchY);
    ctx.fillStyle = "#e58e3c";
    ctx.beginPath();
    ctx.ellipse(sp1.x + 45, sp1.y, 24, 30, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#383230";
    ctx.beginPath();
    ctx.ellipse(sp2.x - 42, sp2.y, 22, 26, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 头部花纹（随头部同步旋转与视差偏移）
  ctx.save();
  ctx.translate(hcx, hcy);
  ctx.rotate(headTilt);

  if (theme.pattern === "bicolor") {
    // 布偶猫正统开脸八字面罩：中间留出雪白倒 V 鼻梁，绝不会变成黑眼圈护目镜！
    ctx.fillStyle = "#968579";
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(faceShift + sgn * 4, -32);
      ctx.bezierCurveTo(
        faceShift + sgn * 24,
        -34,
        faceShift + sgn * 48,
        -22,
        faceShift + sgn * 50,
        2
      );
      ctx.bezierCurveTo(
        faceShift + sgn * 50,
        16,
        faceShift + sgn * 34,
        18,
        faceShift + sgn * 22,
        10
      );
      ctx.quadraticCurveTo(faceShift + sgn * 10, 0, faceShift + sgn * 4, -32);
      ctx.closePath();
      ctx.fill();
    }
  } else if (theme.pattern === "shaded") {
    // 银渐层：柔和头顶银灰晕染 + 雪白脸蛋 + 精致银灰 M 额纹
    const crownShade = ctx.createRadialGradient(faceShift, -28, 4, faceShift, -24, 46);
    crownShade.addColorStop(0, "rgba(120, 134, 153, 0.45)");
    crownShade.addColorStop(1, "rgba(120, 134, 153, 0)");
    ctx.fillStyle = crownShade;
    ctx.beginPath();
    ctx.ellipse(faceShift, -24, 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(100, 116, 139, 0.65)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(faceShift - 11, -24);
    ctx.lineTo(faceShift - 5.5, -15);
    ctx.lineTo(faceShift, -22);
    ctx.lineTo(faceShift + 5.5, -15);
    ctx.lineTo(faceShift + 11, -24);
    ctx.stroke();
  } else if (theme.pattern === "tabby") {
    ctx.strokeStyle = "#b85d19";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.moveTo(faceShift - 11, -24);
    ctx.lineTo(faceShift - 5.5, -15);
    ctx.lineTo(faceShift, -22);
    ctx.lineTo(faceShift + 5.5, -15);
    ctx.lineTo(faceShift + 11, -24);
    ctx.stroke();

    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(faceShift + sgn * 48, 5);
      ctx.lineTo(faceShift + sgn * 36, 8);
      ctx.moveTo(faceShift + sgn * 47, 12);
      ctx.lineTo(faceShift + sgn * 35, 14);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (theme.pattern === "calico") {
    ctx.fillStyle = "#e58e3c";
    ctx.beginPath();
    ctx.ellipse(faceShift - 32, -16, 26, 22, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#383230";
    ctx.beginPath();
    ctx.ellipse(faceShift + 34, -15, 25, 21, 0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme.pattern === "tuxedo") {
    // 奶牛猫白嘴套下巴
    ctx.fillStyle = "#faf9f5";
    ctx.beginPath();
    ctx.moveTo(faceShift, 2);
    ctx.bezierCurveTo(faceShift + 14, 10, faceShift + 26, 20, faceShift + 24, 30);
    ctx.quadraticCurveTo(faceShift, 36, faceShift - 24, 30);
    ctx.bezierCurveTo(faceShift - 26, 20, faceShift - 14, 10, faceShift, 2);
    ctx.closePath();
    ctx.fill();
  } else if (theme.pattern === "siamese") {
    const maskGrad = ctx.createRadialGradient(faceShift, 4, 8, faceShift, 4, 38);
    maskGrad.addColorStop(0, "rgba(68, 50, 38, 0.95)");
    maskGrad.addColorStop(0.68, "rgba(68, 50, 38, 0.62)");
    maskGrad.addColorStop(1, "rgba(68, 50, 38, 0)");
    ctx.fillStyle = maskGrad;
    ctx.beginPath();
    ctx.ellipse(faceShift, 4, 40, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // 饥饿脏兮兮灰尘与小泥斑
  if (isHungry) {
    ctx.fillStyle = theme.darkBase ? "rgba(148, 163, 184, 0.16)" : "rgba(100, 90, 80, 0.18)";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.fillStyle = theme.darkBase ? "rgba(168, 162, 158, 0.38)" : "rgba(92, 74, 58, 0.42)";
    for (const [dx, dy, dr] of [
      [-28, -4, 4.5],
      [30, 12, 3.8],
      [-18, 52, 5.5],
      [26, 78, 5],
      [-34, 92, 4.5],
    ]) {
      ctx.beginPath();
      ctx.arc(hcx + dx, hcy + dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // 结束身体 clip

  // ============ 6. 头部五官（灵魂猫眼 + 小巧粉鼻 + 胡须 + 性别配饰） ============
  ctx.save();
  ctx.translate(hcx, hcy);
  ctx.rotate(headTilt);

  // 母猫右耳根粉色蝴蝶结
  if (isFemale) {
    ctx.save();
    ctx.translate(29 + faceShift * 0.2, -21 + airplaneDrop);
    ctx.rotate(0.26);
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -6.5);
    ctx.lineTo(-8.5, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, -6.5);
    ctx.lineTo(8.5, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fbcfe8";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 开心或摸头时的柔和腮红
  if ((isHappy || activeAction === "pet") && !isHungry) {
    ctx.fillStyle = theme.darkBase ? "rgba(255, 158, 180, 0.32)" : "rgba(244, 134, 158, 0.38)";
    ctx.beginPath();
    ctx.ellipse(faceShift - 27, 11, 7.5, 4.0, -0.08, 0, Math.PI * 2);
    ctx.ellipse(faceShift + 27, 11, 7.5, 4.0, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  // 小巧精致猫鼻与猫嘴（小黑猫在普通/开心时保持原版纯净黑丝绒脸，吃鱼干时张开可爱粉嘴！）
  if (activeAction === "feed") {
    const chewRy = 1.6 + Math.abs(Math.sin(t * 15)) * 2.8;
    if (theme.noseColor) {
      ctx.fillStyle = theme.noseColor;
      ctx.beginPath();
      ctx.moveTo(faceShift - 3.8, 9.5);
      ctx.quadraticCurveTo(faceShift, 8.4, faceShift + 3.8, 9.5);
      ctx.quadraticCurveTo(faceShift + 2.8, 13.2, faceShift, 13.8);
      ctx.quadraticCurveTo(faceShift - 2.8, 13.2, faceShift - 3.8, 9.5);
      ctx.fill();
    }
    ctx.fillStyle = "#e16b7e";
    ctx.beginPath();
    ctx.ellipse(faceShift, 17.5, 4.2, chewRy, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (theme.noseColor) {
      ctx.fillStyle = theme.noseColor;
      ctx.beginPath();
      ctx.moveTo(faceShift - 3.8, 9.8);
      ctx.quadraticCurveTo(faceShift, 8.6, faceShift + 3.8, 9.8);
      ctx.quadraticCurveTo(faceShift + 2.8, 13.4, faceShift, 14.0);
      ctx.quadraticCurveTo(faceShift - 2.8, 13.4, faceShift - 3.8, 9.8);
      ctx.closePath();
      ctx.fill();
    }
    if (theme.mouthColor) {
      ctx.strokeStyle = theme.mouthColor;
      ctx.lineWidth = 1.65;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (isHungry) {
        ctx.moveTo(faceShift - 4.8, 18.8);
        ctx.quadraticCurveTo(faceShift, 15.2, faceShift + 4.8, 18.8);
      } else {
        ctx.moveTo(faceShift - 5.4, 15.6);
        ctx.quadraticCurveTo(faceShift - 2.7, 18.6, faceShift, 15.2);
        ctx.quadraticCurveTo(faceShift + 2.7, 18.6, faceShift + 5.4, 15.6);
      }
      ctx.stroke();
    }
  }

  // 灵魂猫眼（精准复刻 KuroCat 比例与上眼线弧，绝不画整圈黑框）
  const eyeXs = [faceShift - 19.5, faceShift + 19.5];
  const rx = theme.roundPupil ? 13.6 : 12.8;
  const ry = (theme.roundPupil ? 13.6 : 11.6) * (isHungry ? 0.84 : 1);

  eyeXs.forEach((ex, idx) => {
    const sideSign: -1 | 1 = idx === 0 ? -1 : 1;
    ctx.save();
    ctx.translate(ex, -1);

    if (activeAction === "pet") {
      // 摸头幸福弯弯笑眼
      ctx.strokeStyle = theme.squintColor;
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11, 2.2);
      ctx.quadraticCurveTo(0, -4.5, 11, 2.2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (isBlinking) {
      ctx.strokeStyle = theme.squintColor;
      ctx.lineWidth = 2.7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11.5, 0);
      ctx.quadraticCurveTo(0, 3.2, 11.5, 0);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.rotate(sideSign * 0.06);

    // 虹膜椭圆
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    if (isHungry) {
      // 饥饿半耷拉委屈眼睑裁剪
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-rx - 2, -ry * 0.35 + sideSign * 1.5);
      ctx.lineTo(rx + 2, -ry * 0.35 - sideSign * 1.5);
      ctx.lineTo(rx + 2, ry + 2);
      ctx.lineTo(-rx - 2, ry + 2);
      ctx.closePath();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    }

    const irisGrad = ctx.createLinearGradient(0, -ry, 0, ry);
    irisGrad.addColorStop(0, theme.eyeTop);
    irisGrad.addColorStop(1, theme.eyeBottom);
    ctx.fillStyle = irisGrad;
    ctx.fill();
    ctx.clip();

    // 灵动瞳孔跟随光标
    const pRx = theme.roundPupil ? 8.8 : 5.4;
    const pRy = theme.roundPupil ? 8.8 : 8.0;
    const maxTx = Math.max(1.8, rx - pRx - 1.0);
    const maxTy = Math.max(1.4, ry - pRy - 0.8);
    const px = Math.max(-maxTx, Math.min(maxTx, curLookX * maxTx));
    const py = Math.max(-maxTy, Math.min(maxTy, curLookY * maxTy));

    ctx.fillStyle = theme.pupilColor;
    ctx.beginPath();
    ctx.ellipse(px, py, pRx, pRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // 眼神高光（小黑猫在平时保持参考图那种纯粹深邃黑瞳，互动/开心或浅色猫带晶莹高光）
    if (!theme.darkBase || isHappy || activeAction === "feed") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.beginPath();
      ctx.arc(px - 2.8, py - 3.4, theme.roundPupil ? 2.5 : 2.1, 0, Math.PI * 2);
      ctx.fill();
      if (theme.roundPupil) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(px + 2.8, py + 2.8, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 仅在上眼睑画柔和猫眼线弧（彻底告别圆框眼镜感！）
    if (theme.upperLiner && !isHungry) {
      ctx.strokeStyle = theme.upperLiner;
      ctx.lineWidth = 1.75;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(0, 0, rx + 0.3, ry + 0.3, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }

    ctx.restore();
  });

  // 左右各 3 根灵动胡须（从脸颊边缘自然外展，还原参考图清晰胡须）
  ctx.strokeStyle = theme.whiskerColor;
  ctx.lineWidth = theme.darkBase ? 1.55 : 1.45;
  ctx.lineCap = "round";
  const lLen = Math.max(15, 21 - curLookX * 3);
  const rLen = Math.max(15, 21 + curLookX * 3);
  for (let i = 0; i < 3; i++) {
    const wy = 9 + i * 5.2;
    const slant = -2.2 + i * 2.6;
    const wxOff = 33;
    ctx.beginPath();
    ctx.moveTo(faceShift - wxOff, wy);
    ctx.quadraticCurveTo(
      faceShift - wxOff - lLen * 0.5,
      wy + slant * 0.4,
      faceShift - wxOff - lLen,
      wy + slant
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(faceShift + wxOff, wy);
    ctx.quadraticCurveTo(
      faceShift + wxOff + rLen * 0.5,
      wy + slant * 0.4,
      faceShift + wxOff + rLen,
      wy + slant
    );
    ctx.stroke();
  }

  ctx.restore(); // 结束头部

  // ============ 7. 左右前臂（无缝融于肩膀，无胸口白边！） ============
  const leftShoulder = spinePoint(0.55, breath, leanX, hunchY);
  const rightShoulder = spinePoint(0.54, breath, leanX, hunchY);

  const mouseX = 52 + curLookX * 6;
  const mouseY = 209 + curLookY * 2;

  // 左臂：平时伸向左下扶住小鼠标；左手打字时拍向键盘左区
  const lTargetX = typingSide === "left" ? 132 : mouseX + 2;
  const lTargetY = typingSide === "left" ? 209 : mouseY - 4;
  drawPlumpArm(
    ctx,
    theme,
    isHungry,
    "left",
    leftShoulder.x - 28,
    leftShoulder.y,
    lTargetX,
    lTargetY,
    typingSide === "left"
  );

  // 右臂：从右侧胸肩自然垂落踩在键盘中右区（不再从脖子正中长出来！）
  const rPress = typingSide === "right" || activeAction === "feed" ? 5 : 0;
  drawPlumpArm(
    ctx,
    theme,
    isHungry,
    "right",
    rightShoulder.x + 19,
    rightShoulder.y + 4,
    basePt.x + 20,
    basePt.y + 8 + rPress,
    true
  );

  // 公猫专属：精致小巧的天蓝项圈铃铛（绘制在脖子正中、右臂肩线上方，清爽不挡腿）
  if (!isFemale) {
    const neckPt = spinePoint(0.39, breath, leanX, hunchY);
    ctx.save();
    ctx.translate(neckPt.x + faceShift * 0.35, neckPt.y + 2);
    // 蓝色小蝴蝶领结
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-9, -5.2);
    ctx.lineTo(-9, 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(9, -5.2);
    ctx.lineTo(9, 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderScene(nowMs: number) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const t = nowMs / 1000;

  // 平滑插值视线
  curLookX += (targetLookX - curLookX) * 0.16;
  curLookY += (targetLookY - curLookY) * 0.16;

  // 随机小动作：动动耳朵
  if (t > nextFidgetAt) {
    earTwitchSide = Math.random() < 0.5 ? -1 : 1;
    earTwitchStart = t;
    nextFidgetAt = t + 3.2 + Math.random() * 4.0;
  }

  if (!offCanvas) {
    offCanvas = document.createElement("canvas");
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(LOGICAL_W * dpr);
  const targetH = Math.round(LOGICAL_H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  if (offCanvas.width !== targetW || offCanvas.height !== targetH) {
    offCanvas.width = targetW;
    offCanvas.height = targetH;
    offCtx = offCanvas.getContext("2d");
  }
  if (!offCtx) return;

  // 1. 先在离屏画布渲染整只猫
  offCtx.save();
  offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawCatOnOffscreen(offCtx, t);
  offCtx.restore();

  // 2. 主画布：先画键盘、鼠标、猫粮碗（在下层），再把带统一白色贴纸外描边的整只猫合成到上层！
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  const mouseX = 52 + curLookX * 6;
  const mouseY = 209 + curLookY * 2;
  drawDeskAndProps(
    ctx,
    mouseX,
    mouseY,
    typingSide !== null,
    lastTypedKeyIndex,
    props.mood === "hungry",
    props.gender === "female"
  );

  // 用 12 方向偏移绘制干净利落的统一白色贴纸外轮廓（仅包裹整只猫外缘，内部零白线！）
  ctx.save();
  const stickerR = 3.0;
  // 先构建纯白剪影缓存（直接在主画布外圈叠印，再用原图覆盖）
  // 为了让描边纯白而不是原色外扩，用 offCtx 的 globalCompositeOperation 生成白底或用 drop-shadow
  ctx.restore();
  ctx.restore();

  // 使用白化剪影法绘制 100% 纯白贴纸边
  drawWithStickerOutline(ctx, offCanvas, dpr, stickerR);

  // 3. 顶部柔和矢量情绪图标（爱心 / 饿扁怒气 / 小鱼干）
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const floatY = Math.sin(t * 3.6) * 2.8;
  if (activeAction === "pet" || props.mood === "happy") {
    ctx.save();
    ctx.translate(CAT_CX + 62, 34 + floatY);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-8, -3, -12, -10, -6, -13);
    ctx.bezierCurveTo(-2, -15, 0, -11, 0, -9);
    ctx.bezierCurveTo(0, -11, 2, -15, 6, -13);
    ctx.bezierCurveTo(12, -10, 8, -3, 0, 4);
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.fillStyle = "#fb7185";
    ctx.fill();
    ctx.restore();
  } else if (props.mood === "hungry") {
    ctx.save();
    ctx.translate(CAT_CX + 60, 30 + floatY * 0.5);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 2 + 0.3);
      ctx.beginPath();
      ctx.moveTo(3, 7);
      ctx.quadraticCurveTo(3, 3, 7, 3);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  if (activeAction === "feed") {
    ctx.save();
    ctx.translate(CAT_CX - 66, 122 + floatY);
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5.5, -0.2, 0, Math.PI * 2);
    ctx.moveTo(7, -1);
    ctx.lineTo(13, -6);
    ctx.lineTo(12, 4);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

let silhouetteCanvas: HTMLCanvasElement | null = null;
let silhouetteCtx: CanvasRenderingContext2D | null = null;

function drawWithStickerOutline(
  mainCtx: CanvasRenderingContext2D,
  catSource: HTMLCanvasElement,
  dpr: number,
  radiusLogical: number
) {
  if (!silhouetteCanvas) {
    silhouetteCanvas = document.createElement("canvas");
  }
  if (silhouetteCanvas.width !== catSource.width || silhouetteCanvas.height !== catSource.height) {
    silhouetteCanvas.width = catSource.width;
    silhouetteCanvas.height = catSource.height;
    silhouetteCtx = silhouetteCanvas.getContext("2d");
  }
  if (!silhouetteCtx) return;

  // 把整只猫转成纯白剪影
  silhouetteCtx.clearRect(0, 0, silhouetteCanvas.width, silhouetteCanvas.height);
  silhouetteCtx.drawImage(catSource, 0, 0);
  silhouetteCtx.globalCompositeOperation = "source-in";
  silhouetteCtx.fillStyle = "#ffffff";
  silhouetteCtx.fillRect(0, 0, silhouetteCanvas.width, silhouetteCanvas.height);
  silhouetteCtx.globalCompositeOperation = "source-over";

  mainCtx.save();
  mainCtx.setTransform(1, 0, 0, 1, 0, 0);
  const rPx = radiusLogical * dpr;

  // 柔和微投影让贴纸从浅色背景中自然浮起
  mainCtx.save();
  mainCtx.shadowColor = "rgba(15, 23, 42, 0.12)";
  mainCtx.shadowBlur = 6 * dpr;
  mainCtx.shadowOffsetY = 2 * dpr;
  mainCtx.drawImage(silhouetteCanvas, 0, 0);
  mainCtx.restore();

  // 12 方向均匀贴纸白边
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    mainCtx.drawImage(
      silhouetteCanvas,
      Math.cos(ang) * rPx,
      Math.sin(ang) * rPx
    );
  }
  // 叠上高清原色小猫
  mainCtx.drawImage(catSource, 0, 0);
  mainCtx.restore();
}

function scheduleBlink() {
  blinkTimer = window.setTimeout(() => {
    isBlinking = true;
    window.setTimeout(() => {
      isBlinking = false;
      scheduleBlink();
    }, 135);
  }, 2400 + Math.random() * 3000);
}

function handleWindowPointerMove(e: PointerEvent) {
  const el = stageRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.54;
  const cy = rect.top + rect.height * 0.34;
  targetLookX = Math.max(-1, Math.min(1, (e.clientX - cx) / 240));
  targetLookY = Math.max(-1, Math.min(1, (e.clientY - cy) / 190));
}

function handleKeydown(e: KeyboardEvent) {
  lastTypedKeyIndex = (e.keyCode || 65) % 15;
  typingSide = lastTypedKeyIndex % 5 === 0 ? "left" : "right";
  clearTimeout(typingTimer);
  typingTimer = window.setTimeout(() => {
    typingSide = null;
  }, 145);
}

watch(
  () => props.actionSeq,
  () => {
    if (props.actionType === "pet" || props.actionType === "feed") {
      activeAction = props.actionType;
      clearTimeout(actionTimer);
      actionTimer = window.setTimeout(() => {
        activeAction = "none";
      }, 1600);
    }
  }
);

onMounted(() => {
  scheduleBlink();
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("pointermove", handleWindowPointerMove);

  let lastFrame = 0;
  const loop = (ts: number) => {
    rafId = requestAnimationFrame(loop);
    if (ts - lastFrame < 30) return;
    lastFrame = ts;
    renderScene(ts);
  };
  rafId = requestAnimationFrame(loop);
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
  clearTimeout(blinkTimer);
  clearTimeout(typingTimer);
  clearTimeout(actionTimer);
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("pointermove", handleWindowPointerMove);
});
</script>

<template>
  <div
    ref="stageRef"
    @click="emit('pet')"
    class="w-full h-36 py-1 flex items-center justify-center relative select-none cursor-pointer overflow-hidden rounded-xl bg-gradient-to-b from-sky-100/75 via-pink-50/55 to-rose-100/70"
    title="点击摸摸小猫 · 打字时小猫会陪你敲键盘"
  >
    <canvas
      ref="canvasRef"
      class="w-full h-full max-w-[196px] object-contain"
    />
  </div>
</template>
