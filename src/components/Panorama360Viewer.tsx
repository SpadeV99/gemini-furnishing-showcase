import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ChevronUp,
  Columns2,
  Compass,
  Eye,
  Grid2x2,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export type PanoCompareMode = 'split' | 'after' | 'before';
export type RoomId = 'living' | 'dining' | 'bedroom' | 'lanai';
type CameraPreset = 'ceiling' | 'wall' | 'divider' | 'flooring' | 'decking';

interface Panorama360ViewerProps {
  onOpenEstimate?: () => void;
}

interface Waypoint {
  id: string;
  targetRoom: RoomId;
  label: string;
  yawDeg: number;
  pitchDeg: number;
  arrivalYawDeg: number;
  arrivalPitchDeg?: number;
}

interface RoomStation {
  id: RoomId;
  num: string;
  name: string;
  shortName: string;
  beforeImage: string;
  afterImage: string;
  defaultYawDeg: number;
  defaultPitchDeg: number;
  mapX: number;
  mapY: number;
  waypoints: Waypoint[];
}

const ROOM_STATIONS: Record<RoomId, RoomStation> = {
  living: {
    id: 'living',
    num: '01',
    name: 'Living Room',
    shortName: 'Living',
    beforeImage: '/images/pano-360-before.jpg',
    afterImage: '/images/pano-360-after.jpg',
    defaultYawDeg: 0,
    defaultPitchDeg: 0,
    mapX: 82,
    mapY: 66,
    waypoints: [
      {
        id: 'living-to-dining',
        targetRoom: 'dining',
        label: 'Dining & Divider',
        yawDeg: 70,
        pitchDeg: -16,
        arrivalYawDeg: 10,
      },
      {
        id: 'living-to-lanai',
        targetRoom: 'lanai',
        label: 'Covered Lanai',
        yawDeg: -90,
        pitchDeg: -15,
        arrivalYawDeg: 0,
        arrivalPitchDeg: -4,
      },
      {
        id: 'living-to-bedroom',
        targetRoom: 'bedroom',
        label: 'Master Bedroom',
        yawDeg: 150,
        pitchDeg: -15,
        arrivalYawDeg: 0,
      },
    ],
  },
  dining: {
    id: 'dining',
    num: '02',
    name: 'Dining & Tubular Divider',
    shortName: 'Dining',
    beforeImage: '/images/pano-dining-before.jpg',
    afterImage: '/images/pano-dining-after.jpg',
    defaultYawDeg: 0,
    defaultPitchDeg: 0,
    mapX: 146,
    mapY: 66,
    waypoints: [
      {
        id: 'dining-to-living',
        targetRoom: 'living',
        label: 'Living Room',
        yawDeg: -102,
        pitchDeg: -16,
        arrivalYawDeg: -65,
      },
      {
        id: 'dining-to-bedroom',
        targetRoom: 'bedroom',
        label: 'Master Bedroom',
        yawDeg: -160,
        pitchDeg: -15,
        arrivalYawDeg: 15,
      },
      {
        id: 'dining-to-lanai',
        targetRoom: 'lanai',
        label: 'Covered Lanai',
        yawDeg: -52,
        pitchDeg: -15,
        arrivalYawDeg: -12,
        arrivalPitchDeg: -4,
      },
    ],
  },
  bedroom: {
    id: 'bedroom',
    num: '03',
    name: 'Master Bedroom',
    shortName: 'Bedroom',
    beforeImage: '/images/pano-bedroom-before.jpg',
    afterImage: '/images/pano-bedroom-after.jpg',
    defaultYawDeg: 0,
    defaultPitchDeg: 0,
    mapX: 114,
    mapY: 26,
    waypoints: [
      {
        id: 'bedroom-to-living',
        targetRoom: 'living',
        label: 'Living Room',
        yawDeg: -152,
        pitchDeg: -16,
        arrivalYawDeg: -10,
      },
      {
        id: 'bedroom-to-dining',
        targetRoom: 'dining',
        label: 'Dining & Divider',
        yawDeg: 138,
        pitchDeg: -16,
        arrivalYawDeg: 25,
      },
    ],
  },
  lanai: {
    id: 'lanai',
    num: '04',
    name: 'Covered Lanai & Decking',
    shortName: 'Lanai',
    beforeImage: '/images/pano-lanai-before.jpg',
    afterImage: '/images/pano-lanai-after.jpg',
    defaultYawDeg: 0,
    defaultPitchDeg: -4,
    mapX: 26,
    mapY: 66,
    waypoints: [
      {
        id: 'lanai-to-living',
        targetRoom: 'living',
        label: 'Living Room',
        yawDeg: 92,
        pitchDeg: -15,
        arrivalYawDeg: 35,
      },
      {
        id: 'lanai-to-dining',
        targetRoom: 'dining',
        label: 'Dining & Divider',
        yawDeg: 58,
        pitchDeg: -15,
        arrivalYawDeg: 5,
      },
    ],
  },
};

const ROOM_LIST: RoomStation[] = [
  ROOM_STATIONS.living,
  ROOM_STATIONS.dining,
  ROOM_STATIONS.bedroom,
  ROOM_STATIONS.lanai,
];

interface PresetConfig {
  id: CameraPreset;
  label: string;
  specCategory: string;
  specValue: string;
  roomId: RoomId;
  yawDeg: number;
  pitchDeg: number;
  fovDeg: number;
}

const HOUSE_PRESETS: PresetConfig[] = [
  {
    id: 'ceiling',
    label: 'PVC Cove Ceiling',
    specCategory: 'Ceiling',
    specValue: 'PVC Cove Ceiling + 3000K LED',
    roomId: 'living',
    yawDeg: 0,
    pitchDeg: 45,
    fovDeg: 80,
  },
  {
    id: 'wall',
    label: 'UV Marble + Fluted',
    specCategory: 'Feature Wall',
    specValue: 'Calacatta UV Marble + Quadro Fluted',
    roomId: 'living',
    yawDeg: 0,
    pitchDeg: 0,
    fovDeg: 72,
  },
  {
    id: 'divider',
    label: 'Tubular Divider',
    specCategory: 'Partition',
    specValue: 'WPC Tubular Slat Divider',
    roomId: 'dining',
    yawDeg: 0,
    pitchDeg: 0,
    fovDeg: 72,
  },
  {
    id: 'flooring',
    label: 'SPC Flooring',
    specCategory: 'Flooring',
    specValue: 'Waterproof SPC Flooring',
    roomId: 'bedroom',
    yawDeg: 0,
    pitchDeg: -38,
    fovDeg: 78,
  },
  {
    id: 'decking',
    label: 'Decking & Soffit',
    specCategory: 'Exterior',
    specValue: 'Outdoor Decking & PVC Spandrel Soffit',
    roomId: 'lanai',
    yawDeg: 0,
    pitchDeg: -6,
    fovDeg: 74,
  },
];

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision highp float;

  uniform sampler2D u_texBeforeA;
  uniform sampler2D u_texAfterA;
  uniform sampler2D u_texBeforeB;
  uniform sampler2D u_texAfterB;
  uniform vec2 u_resolution;
  uniform float u_yaw;
  uniform float u_pitch;
  uniform float u_fov;
  uniform float u_split;
  uniform float u_mode;
  uniform float u_transition;
  uniform float u_hasBeforeA;
  uniform float u_hasAfterA;
  uniform float u_hasBeforeB;
  uniform float u_hasAfterB;

  const float PI = 3.14159265359;
  const float SEAM_WIDTH = 0.09;

  // C1-continuous horizontal overlap crossfade across the 180-deg wrap seam
  vec4 sampleSeamless(sampler2D tex, float u, float v) {
    float uShift = fract(u + SEAM_WIDTH * 0.5);
    float uMain = uShift * (1.0 - SEAM_WIDTH);
    vec4 colMain = texture2D(tex, vec2(uMain, v));

    if (uShift < SEAM_WIDTH) {
      float uWrap = (1.0 - SEAM_WIDTH) + uShift;
      vec4 colWrap = texture2D(tex, vec2(uWrap, v));
      float blend = smoothstep(0.0, SEAM_WIDTH, uShift);
      return mix(colWrap, colMain, blend);
    }

    return colMain;
  }

  vec4 sampleEquirect(sampler2D tex, float u, float v, float lat) {
    vec4 col = sampleSeamless(tex, u, v);
    float poleFactor = smoothstep(1.36, 1.54, abs(lat));
    if (poleFactor > 0.001) {
      vec4 poleAvg = 0.25 * (
        sampleSeamless(tex, u, v) +
        sampleSeamless(tex, fract(u + 0.25), v) +
        sampleSeamless(tex, fract(u + 0.50), v) +
        sampleSeamless(tex, fract(u + 0.75), v)
      );
      col = mix(col, poleAvg, poleFactor);
    }
    return col;
  }

  vec4 composePair(
    sampler2D texBefore,
    sampler2D texAfter,
    float hasBefore,
    float hasAfter,
    float u,
    float v,
    float lat,
    float screenX
  ) {
    vec4 colBefore = hasBefore > 0.5
      ? sampleEquirect(texBefore, u, v, lat)
      : vec4(0.11, 0.12, 0.14, 1.0);
    vec4 colAfter = hasAfter > 0.5
      ? sampleEquirect(texAfter, u, v, lat)
      : vec4(0.14, 0.13, 0.11, 1.0);

    if (u_mode < 0.5) {
      return screenX < u_split ? colBefore : colAfter;
    } else if (u_mode < 1.5) {
      return colAfter;
    }
    return colBefore;
  }

  void main() {
    vec2 uvScreen = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
    vec2 ndc = uvScreen * 2.0 - 1.0;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    float tanHalfFov = tan(u_fov * 0.5);

    vec3 dir = normalize(vec3(ndc.x * aspect * tanHalfFov, ndc.y * tanHalfFov, 1.0));

    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 pitched = vec3(
      dir.x,
      dir.y * cp + dir.z * sp,
      -dir.y * sp + dir.z * cp
    );

    float cy = cos(u_yaw);
    float sy = sin(u_yaw);
    vec3 worldDir = vec3(
      pitched.x * cy + pitched.z * sy,
      pitched.y,
      -pitched.x * sy + pitched.z * cy
    );

    float lon = atan(worldDir.x, worldDir.z);
    float lat = asin(clamp(worldDir.y, -1.0, 1.0));

    float u = fract(0.5 + lon / (2.0 * PI));
    float v = clamp(0.5 - lat / PI, 0.002, 0.998);

    vec4 colA = composePair(
      u_texBeforeA, u_texAfterA, u_hasBeforeA, u_hasAfterA, u, v, lat, uvScreen.x
    );

    if (u_transition > 0.001) {
      vec4 colB = composePair(
        u_texBeforeB, u_texAfterB, u_hasBeforeB, u_hasAfterB, u, v, lat, uvScreen.x
      );
      gl_FragColor = mix(colA, colB, u_transition);
    } else {
      gl_FragColor = colA;
    }
  }
`;

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const MIN_PITCH = -78 * DEG2RAD;
const MAX_PITCH = 84 * DEG2RAD;
const MIN_FOV = 42 * DEG2RAD;
const MAX_FOV = 96 * DEG2RAD;
const DEFAULT_FOV = 75 * DEG2RAD;
const DOLLY_FOV = 43 * DEG2RAD;
const WALK_DURATION_MS = 680;

interface CachedRoomTextures {
  before: WebGLTexture;
  after: WebGLTexture;
  beforeReady: boolean;
  afterReady: boolean;
}

interface WalkTransition {
  active: boolean;
  fromRoom: RoomId;
  toRoom: RoomId;
  startTime: number;
  startYaw: number;
  startPitch: number;
  startFov: number;
  aimYaw: number;
  aimPitch: number;
  arrivalYaw: number;
  arrivalPitch: number;
  arrivalFov: number;
  swapped: boolean;
  blend: number;
}

function renderPresetIcon(id: CameraPreset) {
  switch (id) {
    case 'ceiling':
      return <ArrowUp size={13} />;
    case 'wall':
      return <Layers size={13} />;
    case 'divider':
      return <Grid2x2 size={13} />;
    case 'flooring':
      return <ArrowDown size={13} />;
    case 'decking':
      return <Sun size={13} />;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeYaw(yaw: number): number {
  const twoPi = Math.PI * 2;
  return ((yaw % twoPi) + twoPi) % twoPi;
}

function shortestAngleDelta(from: number, to: number): number {
  const twoPi = Math.PI * 2;
  let diff = (((to - from + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
  if (diff < -Math.PI) diff += twoPi;
  return diff;
}

function smoothstep01(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createPlaceholderTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const pixel = new Uint8Array([25, 27, 32, 255]);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  return tex;
}

/**
 * Exact inverse of the WebGL fragment shader's spherical camera transform.
 * Projects a spherical (yaw, pitch) waypoint into viewport percentages.
 */
function projectWaypointToScreen(
  wpYawRad: number,
  wpPitchRad: number,
  camYaw: number,
  camPitch: number,
  camFov: number,
  stageW: number,
  stageH: number
): { visible: boolean; xPct: number; yPct: number; depth: number } {
  const cosWpP = Math.cos(wpPitchRad);
  const wx = cosWpP * Math.sin(wpYawRad);
  const wy = Math.sin(wpPitchRad);
  const wz = cosWpP * Math.cos(wpYawRad);

  // Inverse yaw R_y(-camYaw)
  const cy = Math.cos(camYaw);
  const sy = Math.sin(camYaw);
  const px = wx * cy - wz * sy;
  const py = wy;
  const pz = wx * sy + wz * cy;

  // Inverse pitch R_x(-camPitch)
  const cp = Math.cos(camPitch);
  const sp = Math.sin(camPitch);
  const cx = px;
  const cyCam = py * cp - pz * sp;
  const cz = py * sp + pz * cp;

  if (cz <= 0.16) {
    return { visible: false, xPct: -100, yPct: -100, depth: cz };
  }

  const tanHalfFov = Math.tan(camFov * 0.5);
  const aspect = stageW / Math.max(stageH, 1);
  const ndcX = cx / cz / (aspect * tanHalfFov);
  const ndcY = cyCam / cz / tanHalfFov;

  const xPct = (ndcX * 0.5 + 0.5) * 100;
  const yPct = (0.5 - ndcY * 0.5) * 100;

  const visible = xPct > 5 && xPct < 95 && yPct > 12 && yPct < 88;
  return { visible, xPct, yPct, depth: cz };
}

export function Panorama360Viewer({ onOpenEstimate }: Panorama360ViewerProps) {
  const studioRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waypointElsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const [currentRoom, setCurrentRoom] = useState<RoomId>('living');
  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [mode, setMode] = useState<PanoCompareMode>('split');
  const [splitPos, setSplitPos] = useState<number>(50);
  const [autoPan, setAutoPan] = useState<boolean>(true);
  const [activePreset, setActivePreset] = useState<CameraPreset | null>('wall');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDraggingStage, setIsDraggingStage] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(true);
  const [roomsReady, setRoomsReady] = useState<Record<RoomId, boolean>>({
    living: false,
    dining: false,
    bedroom: false,
    lanai: false,
  });
  const [hudAngles, setHudAngles] = useState<{ yaw: number; pitch: number; fov: number }>({
    yaw: 0,
    pitch: 0,
    fov: 75,
  });
  const [fallbackOffset, setFallbackOffset] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });

  // Mutable animation/camera refs for zero-overhead 60fps rendering
  const camRef = useRef({
    yaw: 0,
    pitch: 0,
    fov: DEFAULT_FOV,
    velYaw: 0,
    velPitch: 0,
    targetYaw: null as number | null,
    targetPitch: null as number | null,
    targetFov: DEFAULT_FOV,
  });

  const currentRoomRef = useRef<RoomId>(currentRoom);
  const modeRef = useRef<PanoCompareMode>(mode);
  const splitRef = useRef<number>(splitPos / 100);
  const autoPanRef = useRef<boolean>(autoPan);

  const walkRef = useRef<WalkTransition>({
    active: false,
    fromRoom: 'living',
    toRoom: 'living',
    startTime: 0,
    startYaw: 0,
    startPitch: 0,
    startFov: DEFAULT_FOV,
    aimYaw: 0,
    aimPitch: 0,
    arrivalYaw: 0,
    arrivalPitch: 0,
    arrivalFov: DEFAULT_FOV,
    swapped: false,
    blend: 0,
  });

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
    lastTime: number;
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
  });

  const splitDragRef = useRef<{ active: boolean; pointerId: number | null }>({
    active: false,
    pointerId: null,
  });

  useEffect(() => {
    currentRoomRef.current = currentRoom;
  }, [currentRoom]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    splitRef.current = splitPos / 100;
  }, [splitPos]);

  useEffect(() => {
    autoPanRef.current = autoPan;
  }, [autoPan]);

  // Fullscreen change listener
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === studioRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Trigger smooth Google Street View zoom-forward dolly transition to another room
  const walkToRoom = useCallback(
    (
      targetRoom: RoomId,
      options?: {
        aimYawDeg?: number;
        aimPitchDeg?: number;
        arrivalYawDeg?: number;
        arrivalPitchDeg?: number;
        arrivalFovDeg?: number;
        preset?: CameraPreset | null;
      }
    ) => {
      const fromRoom = currentRoomRef.current;
      const targetStation = ROOM_STATIONS[targetRoom];
      const arrivalYaw = normalizeYaw(
        (options?.arrivalYawDeg ?? targetStation.defaultYawDeg) * DEG2RAD
      );
      const arrivalPitch = clamp(
        (options?.arrivalPitchDeg ?? targetStation.defaultPitchDeg) * DEG2RAD,
        MIN_PITCH,
        MAX_PITCH
      );
      const arrivalFov = clamp(
        (options?.arrivalFovDeg ?? 75) * DEG2RAD,
        MIN_FOV,
        MAX_FOV
      );

      setAutoPan(false);
      setHasInteracted(true);
      if (options?.preset !== undefined) {
        setActivePreset(options.preset);
      } else {
        setActivePreset(null);
      }

      // Same room -> just glide camera smoothly
      if (fromRoom === targetRoom && !walkRef.current.active) {
        camRef.current.targetYaw = arrivalYaw;
        camRef.current.targetPitch = arrivalPitch;
        camRef.current.targetFov = arrivalFov;
        return;
      }

      if (!webglAvailable) {
        currentRoomRef.current = targetRoom;
        setCurrentRoom(targetRoom);
        setFallbackOffset({ x: 50, y: 50 });
        return;
      }

      const cam = camRef.current;
      cam.velYaw = 0;
      cam.velPitch = 0;
      cam.targetYaw = null;
      cam.targetPitch = null;

      // Determine aim direction during dolly-in
      const matchingWp = ROOM_STATIONS[fromRoom].waypoints.find(
        (w) => w.targetRoom === targetRoom
      );
      const aimYaw =
        options?.aimYawDeg !== undefined
          ? normalizeYaw(options.aimYawDeg * DEG2RAD)
          : matchingWp
          ? normalizeYaw(matchingWp.yawDeg * DEG2RAD)
          : cam.yaw;
      const aimPitch =
        options?.aimPitchDeg !== undefined
          ? clamp(options.aimPitchDeg * DEG2RAD, MIN_PITCH, MAX_PITCH)
          : matchingWp
          ? clamp(matchingWp.pitchDeg * DEG2RAD, MIN_PITCH, MAX_PITCH)
          : cam.pitch;

      walkRef.current = {
        active: true,
        fromRoom,
        toRoom: targetRoom,
        startTime: performance.now(),
        startYaw: cam.yaw,
        startPitch: cam.pitch,
        startFov: cam.fov,
        aimYaw,
        aimPitch,
        arrivalYaw,
        arrivalPitch,
        arrivalFov,
        swapped: false,
        blend: 0,
      };
      setIsWalking(true);
    },
    [webglAvailable]
  );

  // Main WebGL initialization, preloaded 4-room texture cache, & 60fps render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl', {
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      setWebglAvailable(false);
      return;
    }

    const program = createProgram(gl);
    if (!program) {
      setWebglAvailable(false);
      return;
    }

    gl.useProgram(program);

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTexBeforeA = gl.getUniformLocation(program, 'u_texBeforeA');
    const uTexAfterA = gl.getUniformLocation(program, 'u_texAfterA');
    const uTexBeforeB = gl.getUniformLocation(program, 'u_texBeforeB');
    const uTexAfterB = gl.getUniformLocation(program, 'u_texAfterB');
    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uYaw = gl.getUniformLocation(program, 'u_yaw');
    const uPitch = gl.getUniformLocation(program, 'u_pitch');
    const uFov = gl.getUniformLocation(program, 'u_fov');
    const uSplit = gl.getUniformLocation(program, 'u_split');
    const uMode = gl.getUniformLocation(program, 'u_mode');
    const uTransition = gl.getUniformLocation(program, 'u_transition');
    const uHasBeforeA = gl.getUniformLocation(program, 'u_hasBeforeA');
    const uHasAfterA = gl.getUniformLocation(program, 'u_hasAfterA');
    const uHasBeforeB = gl.getUniformLocation(program, 'u_hasBeforeB');
    const uHasAfterB = gl.getUniformLocation(program, 'u_hasAfterB');

    let disposed = false;

    // Preloaded texture cache for all 4 stations
    const cache = new Map<RoomId, CachedRoomTextures>();

    const loadImageIntoTexture = (
      roomId: RoomId,
      src: string,
      texture: WebGLTexture,
      kind: 'before' | 'after'
    ) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

        const entry = cache.get(roomId);
        if (entry) {
          if (kind === 'before') entry.beforeReady = true;
          else entry.afterReady = true;
          if (entry.beforeReady && entry.afterReady) {
            setRoomsReady((prev) => (prev[roomId] ? prev : { ...prev, [roomId]: true }));
          }
        }
      };
      img.src = src;
    };

    for (const station of ROOM_LIST) {
      const beforeTex = createPlaceholderTexture(gl);
      const afterTex = createPlaceholderTexture(gl);
      if (beforeTex && afterTex) {
        cache.set(station.id, {
          before: beforeTex,
          after: afterTex,
          beforeReady: false,
          afterReady: false,
        });
        loadImageIntoTexture(station.id, station.beforeImage, beforeTex, 'before');
        loadImageIntoTexture(station.id, station.afterImage, afterTex, 'after');
      }
    }

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(canvas);

    let rafId = 0;
    let lastFrameTime = performance.now();
    let lastHudSync = 0;

    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const cam = camRef.current;
      const walk = walkRef.current;

      if (walk.active) {
        const elapsed = now - walk.startTime;
        const t = clamp(elapsed / WALK_DURATION_MS, 0, 1);

        if (t < 0.48) {
          // Phase 1: Glide toward waypoint + Dolly Zoom-In
          const p = smoothstep01(t / 0.48);
          cam.yaw = normalizeYaw(
            walk.startYaw + shortestAngleDelta(walk.startYaw, walk.aimYaw) * p
          );
          cam.pitch = clamp(
            walk.startPitch + (walk.aimPitch - walk.startPitch) * p,
            MIN_PITCH,
            MAX_PITCH
          );
          cam.fov = walk.startFov + (DOLLY_FOV - walk.startFov) * p;
          walk.blend = smoothstep01((t - 0.24) / 0.28);
        } else {
          // Phase 2: Switch active station + Crossfade complete + Dolly Zoom-Out
          if (!walk.swapped) {
            walk.swapped = true;
            currentRoomRef.current = walk.toRoom;
            setCurrentRoom(walk.toRoom);
            cam.yaw = walk.arrivalYaw;
            cam.pitch = walk.arrivalPitch;
          }
          const p = smoothstep01((t - 0.48) / 0.52);
          cam.fov = DOLLY_FOV + (walk.arrivalFov - DOLLY_FOV) * p;
          cam.targetFov = walk.arrivalFov;
          walk.blend = 1 - smoothstep01((t - 0.48) / 0.26);
        }

        if (t >= 1) {
          walk.active = false;
          walk.blend = 0;
          cam.fov = walk.arrivalFov;
          cam.targetFov = walk.arrivalFov;
          setIsWalking(false);
        }
      } else if (cam.targetYaw !== null && cam.targetPitch !== null) {
        // Smooth preset glide
        const dYaw = shortestAngleDelta(cam.yaw, cam.targetYaw);
        const dPitch = cam.targetPitch - cam.pitch;
        const lerp = 1 - Math.exp(-7.5 * dt);
        cam.yaw = normalizeYaw(cam.yaw + dYaw * lerp);
        cam.pitch = clamp(cam.pitch + dPitch * lerp, MIN_PITCH, MAX_PITCH);
        if (Math.abs(dYaw) < 0.002 && Math.abs(dPitch) < 0.002) {
          cam.yaw = normalizeYaw(cam.targetYaw);
          cam.pitch = cam.targetPitch;
          cam.targetYaw = null;
          cam.targetPitch = null;
        }
      } else if (!dragRef.current.active) {
        if (Math.abs(cam.velYaw) > 0.0005 || Math.abs(cam.velPitch) > 0.0005) {
          cam.yaw = normalizeYaw(cam.yaw + cam.velYaw * dt);
          cam.pitch = clamp(cam.pitch + cam.velPitch * dt, MIN_PITCH, MAX_PITCH);
          const damping = Math.exp(-5.5 * dt);
          cam.velYaw *= damping;
          cam.velPitch *= damping;
        } else if (autoPanRef.current) {
          cam.yaw = normalizeYaw(cam.yaw + 0.165 * dt);
        }
      }

      if (!walk.active) {
        const fovLerp = 1 - Math.exp(-10 * dt);
        cam.fov += (cam.targetFov - cam.fov) * fovLerp;
      }

      resizeCanvas();

      // Determine A and B texture pairs
      const roomA = walk.active
        ? walk.swapped
          ? walk.toRoom
          : walk.fromRoom
        : currentRoomRef.current;
      const roomB = walk.active
        ? walk.swapped
          ? walk.fromRoom
          : walk.toRoom
        : currentRoomRef.current;

      const entryA = cache.get(roomA);
      const entryB = cache.get(roomB);

      if (entryA && entryB) {
        gl.useProgram(program);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, entryA.before);
        gl.uniform1i(uTexBeforeA, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, entryA.after);
        gl.uniform1i(uTexAfterA, 1);

        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, entryB.before);
        gl.uniform1i(uTexBeforeB, 2);

        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, entryB.after);
        gl.uniform1i(uTexAfterB, 3);

        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform1f(uYaw, cam.yaw);
        gl.uniform1f(uPitch, cam.pitch);
        gl.uniform1f(uFov, cam.fov);
        gl.uniform1f(uSplit, splitRef.current);

        const modeIndex =
          modeRef.current === 'split' ? 0.0 : modeRef.current === 'after' ? 1.0 : 2.0;
        gl.uniform1f(uMode, modeIndex);
        gl.uniform1f(uTransition, walk.active ? walk.blend : 0.0);
        gl.uniform1f(uHasBeforeA, entryA.beforeReady ? 1.0 : 0.0);
        gl.uniform1f(uHasAfterA, entryA.afterReady ? 1.0 : 0.0);
        gl.uniform1f(uHasBeforeB, entryB.beforeReady ? 1.0 : 0.0);
        gl.uniform1f(uHasAfterB, entryB.afterReady ? 1.0 : 0.0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // 60fps direct DOM projection for 3D floor waypoint pucks
      const stage = stageRef.current;
      if (stage) {
        const stageW = stage.clientWidth || 800;
        const stageH = stage.clientHeight || 500;
        const activeWaypoints = ROOM_STATIONS[currentRoomRef.current].waypoints;

        for (const wp of activeWaypoints) {
          const el = waypointElsRef.current[wp.id];
          if (!el) continue;

          if (walk.active) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            continue;
          }

          const proj = projectWaypointToScreen(
            wp.yawDeg * DEG2RAD,
            wp.pitchDeg * DEG2RAD,
            cam.yaw,
            cam.pitch,
            cam.fov,
            stageW,
            stageH
          );

          if (!proj.visible) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            el.style.left = `${proj.xPct.toFixed(2)}%`;
            el.style.top = `${proj.yPct.toFixed(2)}%`;
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
          }
        }
      }

      // Throttle HUD readout + floorplan cone updates to ~14fps
      if (now - lastHudSync > 70) {
        lastHudSync = now;
        const yawDeg = Math.round(normalizeYaw(cam.yaw) * RAD2DEG) % 360;
        const pitchDeg = Math.round(cam.pitch * RAD2DEG);
        const fovDeg = Math.round(cam.fov * RAD2DEG);
        setHudAngles((prev) =>
          prev.yaw === yawDeg && prev.pitch === pitchDeg && prev.fov === fovDeg
            ? prev
            : { yaw: yawDeg, pitch: pitchDeg, fov: fovDeg }
        );
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      cache.forEach((entry) => {
        gl.deleteTexture(entry.before);
        gl.deleteTexture(entry.after);
      });
      if (quadBuf) gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
    };
  }, []);

  // Wheel zoom listener
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (walkRef.current.active) return;
      const delta = e.deltaY * 0.0012;
      camRef.current.targetFov = clamp(
        camRef.current.targetFov + delta,
        MIN_FOV,
        MAX_FOV
      );
      setHasInteracted(true);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  // Keyboard walk & pan support (W / ArrowUp to walk forward, A/D or ArrowLeft/ArrowRight to pan)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.getAttribute('role') === 'slider')
      ) {
        return;
      }

      // Only respond when viewer is visible in viewport
      const studio = studioRef.current;
      if (!studio) return;
      const rect = studio.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
      if (!inView) return;

      const key = e.key.toLowerCase();
      if (key === 'w' || e.key === 'ArrowUp') {
        if (walkRef.current.active) return;
        const stage = stageRef.current;
        const stageW = stage?.clientWidth || 800;
        const stageH = stage?.clientHeight || 500;
        const cam = camRef.current;
        const waypoints = ROOM_STATIONS[currentRoomRef.current].waypoints;

        let bestWp: Waypoint | null = null;
        let bestDepth = 0.35;
        for (const wp of waypoints) {
          const proj = projectWaypointToScreen(
            wp.yawDeg * DEG2RAD,
            wp.pitchDeg * DEG2RAD,
            cam.yaw,
            cam.pitch,
            cam.fov,
            stageW,
            stageH
          );
          if (proj.depth > bestDepth) {
            bestDepth = proj.depth;
            bestWp = wp;
          }
        }

        if (bestWp) {
          e.preventDefault();
          walkToRoom(bestWp.targetRoom, {
            aimYawDeg: bestWp.yawDeg,
            aimPitchDeg: bestWp.pitchDeg,
            arrivalYawDeg: bestWp.arrivalYawDeg,
            arrivalPitchDeg: bestWp.arrivalPitchDeg,
          });
        }
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPan(false);
        setActivePreset(null);
        setHasInteracted(true);
        camRef.current.targetYaw = null;
        camRef.current.targetPitch = null;
        camRef.current.velYaw = -1.35;
      } else if (key === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPan(false);
        setActivePreset(null);
        setHasInteracted(true);
        camRef.current.targetYaw = null;
        camRef.current.targetPitch = null;
        camRef.current.velYaw = 1.35;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [walkToRoom]);

  // Stage pointer handlers (360° orbit drag)
  const handleStagePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (walkRef.current.active) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
    };

    camRef.current.targetYaw = null;
    camRef.current.targetPitch = null;
    camRef.current.velYaw = 0;
    camRef.current.velPitch = 0;

    setAutoPan(false);
    setActivePreset(null);
    setIsDraggingStage(true);
    setHasInteracted(true);
  }, []);

  const handleStagePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;

      const now = performance.now();
      const dt = Math.max(0.004, (now - dragRef.current.lastTime) / 1000);
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;

      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.lastTime = now;

      if (!webglAvailable) {
        setFallbackOffset((prev) => ({
          x: (prev.x - dx * 0.18 + 100) % 100,
          y: clamp(prev.y - dy * 0.18, 0, 100),
        }));
        return;
      }

      const stageWidth = Math.max(320, stageRef.current?.clientWidth || 800);
      const sensitivity = (camRef.current.fov / stageWidth) * 1.45;
      const dYaw = -dx * sensitivity;
      const dPitch = dy * sensitivity;

      camRef.current.yaw = normalizeYaw(camRef.current.yaw + dYaw);
      camRef.current.pitch = clamp(camRef.current.pitch + dPitch, MIN_PITCH, MAX_PITCH);
      camRef.current.velYaw = clamp(dYaw / dt, -4.5, 4.5);
      camRef.current.velPitch = clamp(dPitch / dt, -3.5, 3.5);
    },
    [webglAvailable]
  );

  const handleStagePointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    setIsDraggingStage(false);
  }, []);

  // Split handle pointer handlers (independent from 360° pan)
  const updateSplitFromClientX = useCallback((clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 6, 94);
    setSplitPos(pct);
  }, []);

  const handleSplitPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      splitDragRef.current = { active: true, pointerId: e.pointerId };
      setHasInteracted(true);
      updateSplitFromClientX(e.clientX);
    },
    [updateSplitFromClientX]
  );

  const handleSplitPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!splitDragRef.current.active || splitDragRef.current.pointerId !== e.pointerId) return;
      e.stopPropagation();
      updateSplitFromClientX(e.clientX);
    },
    [updateSplitFromClientX]
  );

  const handleSplitPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (splitDragRef.current.pointerId !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    splitDragRef.current = { active: false, pointerId: null };
  }, []);

  // Preset camera transitions — walks to the best room for each Gemini system
  const goToPreset = useCallback(
    (presetId: CameraPreset) => {
      const config = HOUSE_PRESETS.find((p) => p.id === presetId);
      if (!config) return;

      walkToRoom(config.roomId, {
        arrivalYawDeg: config.yawDeg,
        arrivalPitchDeg: config.pitchDeg,
        arrivalFovDeg: config.fovDeg,
        preset: presetId,
      });
    },
    [walkToRoom]
  );

  const handleToggleAutoPan = useCallback(() => {
    setHasInteracted(true);
    setAutoPan((prev) => {
      const next = !prev;
      if (next) {
        camRef.current.targetYaw = null;
        camRef.current.targetPitch = null;
        setActivePreset(null);
      }
      return next;
    });
  }, []);

  const handleZoom = useCallback((deltaDeg: number) => {
    setHasInteracted(true);
    camRef.current.targetFov = clamp(
      camRef.current.targetFov + deltaDeg * DEG2RAD,
      MIN_FOV,
      MAX_FOV
    );
  }, []);

  const handleResetView = useCallback(() => {
    setSplitPos(50);
    const station = ROOM_STATIONS[currentRoomRef.current];
    setAutoPan(false);
    setActivePreset(currentRoomRef.current === 'living' ? 'wall' : null);
    camRef.current.targetYaw = normalizeYaw(station.defaultYawDeg * DEG2RAD);
    camRef.current.targetPitch = clamp(station.defaultPitchDeg * DEG2RAD, MIN_PITCH, MAX_PITCH);
    camRef.current.targetFov = DEFAULT_FOV;
    setFallbackOffset({ x: 50, y: 50 });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const el = studioRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen API unsupported or blocked
    }
  }, []);

  const activeStation = ROOM_STATIONS[currentRoom];
  const isLoading = webglAvailable && !roomsReady[currentRoom];

  return (
    <div
      ref={studioRef}
      className={`pano-studio ${isFullscreen ? 'pano-studio--fullscreen' : ''}`}
      data-testid="panorama-360-studio"
    >
      {/* Tier 1: Comparison Mode Bar + Station Indicator + Auto-Pan */}
      <div className="pano-toolbar">
        <div className="pano-toolbar__group" role="tablist" aria-label="360 comparison mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'split'}
            className={`pano-pill ${mode === 'split' ? 'pano-pill--active' : ''}`}
            onClick={() => setMode('split')}
          >
            <Columns2 size={14} />
            <span>Split-View 360°</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'after'}
            className={`pano-pill ${mode === 'after' ? 'pano-pill--active' : ''}`}
            onClick={() => setMode('after')}
          >
            <Sparkles size={14} />
            <span>After 360°</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'before'}
            className={`pano-pill ${mode === 'before' ? 'pano-pill--active' : ''}`}
            onClick={() => setMode('before')}
          >
            <Eye size={14} />
            <span>Before 360°</span>
          </button>
        </div>

        <div className="pano-toolbar__group">
          <span className="pano-station-pill mono" data-testid="pano-active-station">
            <MapPin size={12} color="#F2A71B" />
            <span>
              {activeStation.num} · {activeStation.name}
            </span>
          </span>
          <button
            type="button"
            className={`pano-preset-btn ${autoPan ? 'pano-preset-btn--active' : ''}`}
            onClick={handleToggleAutoPan}
          >
            {autoPan ? <Pause size={13} /> : <Play size={13} />}
            <span>360° Auto-Pan</span>
          </button>
        </div>
      </div>

      {/* Tier 2: Complete House Lineup Camera Presets */}
      <div className="pano-presets-bar" aria-label="Complete house camera presets">
        <span className="pano-presets-bar__label mono">Jump To System</span>
        <div className="pano-toolbar__group">
          {HOUSE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`pano-preset-btn ${activePreset === preset.id ? 'pano-preset-btn--active' : ''}`}
              onClick={() => goToPreset(preset.id)}
            >
              {renderPresetIcon(preset.id)}
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 360° Walkable Spherical Viewport */}
      <div
        ref={stageRef}
        className={`pano-stage ${isDraggingStage ? 'pano-stage--dragging' : ''} ${
          isWalking ? 'pano-stage--walking' : ''
        }`}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        role="application"
        aria-label={`Interactive 360-degree walkable house tour — currently in ${activeStation.name}. Drag to pan 360 degrees, click floor waypoints or press W to walk between rooms.`}
      >
        {webglAvailable ? (
          <canvas ref={canvasRef} className="pano-canvas" />
        ) : (
          <div className="pano-fallback">
            <div
              className="pano-fallback__layer"
              style={{
                backgroundImage: `url(${
                  mode === 'before' ? activeStation.beforeImage : activeStation.afterImage
                })`,
                backgroundPosition: `${fallbackOffset.x}% ${fallbackOffset.y}%`,
              }}
            />
            {mode === 'split' && (
              <div
                className="pano-fallback__layer"
                style={{
                  backgroundImage: `url(${activeStation.beforeImage})`,
                  backgroundPosition: `${fallbackOffset.x}% ${fallbackOffset.y}%`,
                  clipPath: `inset(0 ${100 - splitPos}% 0 0)`,
                }}
              />
            )}
          </div>
        )}

        {/* 3D-Projected Street-View Floor Waypoint Pucks */}
        <div className="pano-waypoints-layer" aria-label="Walkable room waypoints">
          {activeStation.waypoints.map((wp) => (
            <button
              key={wp.id}
              ref={(el) => {
                waypointElsRef.current[wp.id] = el;
              }}
              type="button"
              className="pano-waypoint"
              data-waypoint-target={wp.targetRoom}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                walkToRoom(wp.targetRoom, {
                  aimYawDeg: wp.yawDeg,
                  aimPitchDeg: wp.pitchDeg,
                  arrivalYawDeg: wp.arrivalYawDeg,
                  arrivalPitchDeg: wp.arrivalPitchDeg,
                });
              }}
              aria-label={`Walk to ${wp.label}`}
            >
              <span className="pano-waypoint__puck" aria-hidden="true">
                <span className="pano-waypoint__pulse" />
                <ChevronUp size={16} strokeWidth={2.5} />
              </span>
              <span className="pano-waypoint__label mono">{wp.label}</span>
            </button>
          ))}
        </div>

        {/* Loading Shimmer Overlay */}
        {isLoading && (
          <div className="pano-loading" aria-live="polite">
            <Compass size={22} className="pano-loading__spin" />
            <span className="mono">Loading {activeStation.name} 360°...</span>
          </div>
        )}

        {/* Live Synchronized Split Divider & Drag Handle */}
        {mode === 'split' && (
          <div
            className="pano-split-track"
            style={{ left: `${splitPos}%` }}
            onPointerDown={handleSplitPointerDown}
            onPointerMove={handleSplitPointerMove}
            onPointerUp={handleSplitPointerUp}
            onPointerCancel={handleSplitPointerUp}
            role="slider"
            tabIndex={0}
            aria-label="Drag to peel between Before bare shell and After Gemini System"
            aria-valuemin={6}
            aria-valuemax={94}
            aria-valuenow={Math.round(splitPos)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'ArrowLeft') setSplitPos((p) => clamp(p - 4, 6, 94));
              if (e.key === 'ArrowRight') setSplitPos((p) => clamp(p + 4, 6, 94));
            }}
          >
            <div className="pano-split-line" />
            <div className="pano-split-handle" aria-hidden="true">
              <MoveHorizontal size={18} />
            </div>
          </div>
        )}

        {/* Top-Left Compact Telemetry Badge */}
        <div className="pano-hud-telemetry mono" aria-hidden="true">
          <Compass
            size={13}
            color="#F2A71B"
            style={{
              transform: `rotate(${hudAngles.yaw}deg)`,
              transition: 'transform 80ms linear',
            }}
          />
          <span>
            {activeStation.num} · {String(hudAngles.yaw).padStart(3, '0')}° ·{' '}
            {hudAngles.pitch >= 0 ? `+${hudAngles.pitch}°` : `${hudAngles.pitch}°`}
          </span>
        </div>

        {/* Top-Right Camera Controls (Zoom / Reset / Fullscreen) */}
        <div
          className="pano-hud-controls"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="pano-icon-btn"
            onClick={() => handleZoom(-10)}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="pano-icon-btn"
            onClick={() => handleZoom(10)}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="pano-icon-btn"
            onClick={handleResetView}
            aria-label="Reset 360 camera view"
            title="Reset view"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="pano-icon-btn"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>

        {/* Architectural Mini Floorplan Overlay (Bottom-Left above Before badge) */}
        <div
          className="pano-floorplan"
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Interactive house floorplan"
        >
          <div className="pano-floorplan__head mono">
            <span>FLOORPLAN</span>
            <span className="pano-floorplan__count">4 STATIONS</span>
          </div>
          <svg
            viewBox="0 0 180 96"
            className="pano-floorplan__svg"
            role="img"
            aria-label="Schematic map of Lanai, Living, Dining, and Master Bedroom"
          >
            {/* Room footprints */}
            <rect x="6" y="42" width="40" height="46" rx="2" className="pano-fp-room" />
            <rect x="48" y="42" width="68" height="46" rx="2" className="pano-fp-room" />
            <rect x="118" y="42" width="56" height="46" rx="2" className="pano-fp-room" />
            <rect x="76" y="6" width="76" height="34" rx="2" className="pano-fp-room" />

            {/* Walkable path lines */}
            <line x1="26" y1="66" x2="82" y2="66" className="pano-fp-link" />
            <line x1="82" y1="66" x2="146" y2="66" className="pano-fp-link" />
            <line x1="82" y1="66" x2="114" y2="26" className="pano-fp-link" />
            <line x1="146" y1="66" x2="114" y2="26" className="pano-fp-link" />

            {/* Live rotating viewing-direction cone centered on active station */}
            <g
              transform={`translate(${activeStation.mapX} ${activeStation.mapY}) rotate(${hudAngles.yaw})`}
            >
              <path
                d="M 0 0 L -11 -22 A 24 24 0 0 1 11 -22 Z"
                fill="rgba(242, 167, 27, 0.34)"
                stroke="rgba(242, 167, 27, 0.7)"
                strokeWidth="0.8"
              />
            </g>

            {/* Clickable station nodes */}
            {ROOM_LIST.map((room) => {
              const isActive = room.id === currentRoom;
              return (
                <g
                  key={room.id}
                  className={`pano-fp-node ${isActive ? 'pano-fp-node--active' : ''}`}
                  onClick={() => walkToRoom(room.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Walk to ${room.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      walkToRoom(room.id);
                    }
                  }}
                >
                  <circle
                    cx={room.mapX}
                    cy={room.mapY}
                    r={isActive ? 6 : 4.5}
                    className="pano-fp-dot"
                  />
                  <text
                    x={room.mapX}
                    y={room.id === 'bedroom' ? room.mapY - 9 : room.mapY + 15}
                    textAnchor="middle"
                    className="pano-fp-label"
                  >
                    {room.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Subtle Initial Interaction Hint */}
        {!hasInteracted && !isLoading && (
          <div className="pano-hint mono" aria-hidden="true">
            <Compass size={13} color="#F2A71B" />
            <span>Drag 360° · Click floor pucks or press W to walk</span>
          </div>
        )}

        {/* Bottom Corner Mode Badges */}
        {mode === 'split' && (
          <>
            <span className="pano-badge pano-badge--left">Before · Bare Shell</span>
            <span className="pano-badge pano-badge--right">After · Complete Gemini System</span>
          </>
        )}
        {mode === 'before' && (
          <span className="pano-badge pano-badge--left">
            Before · {activeStation.name} (360°)
          </span>
        )}
        {mode === 'after' && (
          <span className="pano-badge pano-badge--right">
            After · {activeStation.name} (360°)
          </span>
        )}
      </div>

      {/* Bottom Complete House 5-System Spec Strip */}
      <div className="pano-footer">
        <div className="pano-footer__specs">
          {HOUSE_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pano-spec-item ${activePreset === item.id ? 'pano-spec-item--active' : ''}`}
              onClick={() => goToPreset(item.id)}
            >
              <span className="pano-spec-item__label mono">{item.specCategory}</span>
              <span className="pano-spec-item__val">{item.specValue}</span>
            </button>
          ))}
        </div>

        {onOpenEstimate && (
          <div className="pano-footer__action">
            <button
              type="button"
              className="btn btn--brass btn--sm"
              onClick={onOpenEstimate}
            >
              <span>Book Site Measurement</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
