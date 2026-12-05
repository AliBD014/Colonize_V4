/* ==========================================================================
   COLONIZE — FULL ENGINE (SYNTAX-VERIFIED & PRODUCTION READY)
   PART 1 OF 6: CONSTANTS, STATE & BOARD GEOMETRY
   ========================================================================== */

const HEX_RADIUS = 50;
const HEX_W = Math.sqrt(3) * HEX_RADIUS;
const HEX_H = 2 * HEX_RADIUS;
const BOARD_PADDING = 52;

const RESOURCE_TYPES = ["wood", "brick", "sheep", "wheat", "ore"];
const RESOURCE_ICONS = { wood: "🌲", brick: "🧱", sheep: "🐑", wheat: "🌾", ore: "⛰️" };

const TERRAIN_DECK = [
  { type: "wood", label: "Wood", icon: "🌲" },
  { type: "wood", label: "Wood", icon: "🌲" },
  { type: "wood", label: "Wood", icon: "🌲" },
  { type: "wood", label: "Wood", icon: "🌲" },
  { type: "brick", label: "Brick", icon: "🧱" },
  { type: "brick", label: "Brick", icon: "🧱" },
  { type: "brick", label: "Brick", icon: "🧱" },
  { type: "sheep", label: "Sheep", icon: "🐑" },
  { type: "sheep", label: "Sheep", icon: "🐑" },
  { type: "sheep", label: "Sheep", icon: "🐑" },
  { type: "sheep", label: "Sheep", icon: "🐑" },
  { type: "wheat", label: "Wheat", icon: "🌾" },
  { type: "wheat", label: "Wheat", icon: "🌾" },
  { type: "wheat", label: "Wheat", icon: "🌾" },
  { type: "wheat", label: "Wheat", icon: "🌾" },
  { type: "ore", label: "Ore", icon: "⛰️" },
  { type: "ore", label: "Ore", icon: "⛰️" },
  { type: "ore", label: "Ore", icon: "⛰️" },
  { type: "desert", label: "Desert", icon: "🏜️" },
];

const HARBOR_DECK = [
  { type: "generic", ratio: 3, icon: "⚓", label: "3:1" },
  { type: "generic", ratio: 3, icon: "⚓", label: "3:1" },
  { type: "generic", ratio: 3, icon: "⚓", label: "3:1" },
  { type: "generic", ratio: 3, icon: "⚓", label: "3:1" },
  { type: "wood", ratio: 2, icon: "🌲", label: "2:1" },
  { type: "brick", ratio: 2, icon: "🧱", label: "2:1" },
  { type: "sheep", ratio: 2, icon: "🐑", label: "2:1" },
  { type: "wheat", ratio: 2, icon: "🌾", label: "2:1" },
  { type: "ore", ratio: 2, icon: "⛰️", label: "2:1" },
];

const OFFICIAL_SPIRAL_TOKENS = [
  { letter: "A", num: 5 },
  { letter: "B", num: 2 },
  { letter: "C", num: 6 },
  { letter: "D", num: 3 },
  { letter: "E", num: 8 },
  { letter: "F", num: 10 },
  { letter: "G", num: 9 },
  { letter: "H", num: 12 },
  { letter: "I", num: 11 },
  { letter: "J", num: 4 },
  { letter: "K", num: 8 },
  { letter: "L", num: 10 },
  { letter: "M", num: 9 },
  { letter: "N", num: 4 },
  { letter: "O", num: 5 },
  { letter: "P", num: 6 },
  { letter: "Q", num: 3 },
  { letter: "R", num: 11 },
];

const SPIRAL_TILE_INDICES = new Array(0, 3, 7, 12, 16, 17, 18, 15, 11, 6, 2, 1, 4, 8, 13, 14, 10, 5, 9);
const ROW_SIZES = new Array(3, 4, 5, 4, 3);

const PROBABILITY_DOTS = {
  2: "•",
  3: "••",
  4: "•••",
  5: "••••",
  6: "•••••",
  8: "•••••",
  9: "••••",
  10: "•••",
  11: "••",
  12: "•",
};

const BUILD_COSTS = {
  road: { wood: 1, brick: 1 },
  settlement: { wood: 1, brick: 1, sheep: 1, wheat: 1 },
  city: { wheat: 2, ore: 3 },
  dev: { sheep: 1, wheat: 1, ore: 1 },
};

const SETUP_ORDER = new Array(1, 2, 3, 4, 4, 3, 2, 1);
function createDevDeck() {
  const deck = [];
  for (let i = 0; i < 14; i++) deck.push({ type: "knight", name: "Knight", desc: "Move the Robber and steal 1 card.", boughtThisTurn: false });
  for (let i = 0; i < 5; i++) deck.push({ type: "vp", name: "Victory Point", desc: "+1 Victory Point immediately.", boughtThisTurn: false });
  for (let i = 0; i < 2; i++) deck.push({ type: "road_building", name: "Road Building", desc: "Build 2 free Roads immediately.", boughtThisTurn: false });
  for (let i = 0; i < 2; i++) deck.push({ type: "year_of_plenty", name: "Year of Plenty", desc: "Take any 2 resources from the bank.", boughtThisTurn: false });
  for (let i = 0; i < 2; i++) deck.push({ type: "monopoly", name: "Monopoly", desc: "Claim all cards of 1 resource type from opponents.", boughtThisTurn: false });
  return shuffleArray(deck);
}

function createPlayer(id, name, isAI = false) {
  return {
    id,
    name,
    isAI,
    publicVp: 0,
    secretVp: 0,
    knightsPlayed: 0,
    longestRoadLen: 0,
    res: { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 },
    devCards: [],
  };
}

const state = {
  phase: "LOBBY",
  setupStep: 0,
  lastSetupVertexId: null,
  currentPlayer: 1,
  buildMode: null,
  freeRoadsRemaining: 0,
  devPlayedThisTurn: false,
  longestRoadOwner: null,
  largestArmyOwner: null,
  devDeck: [],
  players: {
    1: createPlayer(1, "P1 (Red)", false),
    2: createPlayer(2, "P2 (Blue)", true),
    3: createPlayer(3, "P3 (Orange)", true),
    4: createPlayer(4, "P4 (White)", true),
  },
  hexes: [],
  vertices: [],
  edges: [],
  harbors: [],
};

const boardCanvas = document.getElementById("board-canvas");
const phaseBadge = document.getElementById("phase-badge");
const statusLog = document.getElementById("status-log");
const die1El = document.getElementById("die-1");
const die2El = document.getElementById("die-2");
const rollTotalEl = document.getElementById("roll-total");
const rollBtn = document.getElementById("roll-btn");
const endTurnBtn = document.getElementById("end-turn-btn");
const btnRoad = document.getElementById("btn-build-road");
const btnSettlement = document.getElementById("btn-build-settlement");
const btnCity = document.getElementById("btn-build-city");
const btnBuyDev = document.getElementById("btn-buy-dev");
const btnOpenDev = document.getElementById("btn-open-dev");
const btnOpenTrade = document.getElementById("btn-open-trade");
const btnPlayerTrade = document.getElementById("btn-player-trade");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initBoardGeometry() {
  state.hexes = [];
  state.vertices = [];
  state.edges = [];
  state.harbors = [];
  state.devDeck = createDevDeck();
  const shuffledTerrains = shuffleArray(TERRAIN_DECK);

  const canvasW = Math.ceil(5 * HEX_W + BOARD_PADDING * 2);
  const canvasH = Math.ceil(HEX_H + 4 * (HEX_H * 0.75) + BOARD_PADDING * 2);
  boardCanvas.style.width = `${canvasW}px`;
  boardCanvas.style.height = `${canvasH}px`;

  const vertexMap = new Map();
  const edgeMap = new Map();

  function getOrCreateVertex(x, y, hexId) {
    const key = `${Math.round(x)}_${Math.round(y)}`;
    if (!vertexMap.has(key)) {
      vertexMap.set(key, {
        id: vertexMap.size,
        x,
        y,
        owner: null,
        building: null,
        harbor: null,
        adjacentHexIds: [],
        adjacentVertexIds: [],
        adjacentEdgeIds: [],
      });
    }
    const v = vertexMap.get(key);
    if (!v.adjacentHexIds.includes(hexId)) v.adjacentHexIds.push(hexId);
    return v;
  }

  function getOrCreateEdge(v1, v2) {
    const minId = Math.min(v1.id, v2.id);
    const maxId = Math.max(v1.id, v2.id);
    const key = `${minId}_${maxId}`;
    if (!edgeMap.has(key)) {
      const edge = { id: edgeMap.size, v1Id: minId, v2Id: maxId, owner: null, hexCount: 0 };
      edgeMap.set(key, edge);
      if (!v1.adjacentVertexIds.includes(v2.id)) v1.adjacentVertexIds.push(v2.id);
      if (!v2.adjacentVertexIds.includes(v1.id)) v2.adjacentVertexIds.push(v1.id);
      v1.adjacentEdgeIds.push(edge.id);
      v2.adjacentEdgeIds.push(edge.id);
    }
    const e = edgeMap.get(key);
    e.hexCount += 1;
    return e;
  }

  let tileIdx = 0;

  ROW_SIZES.forEach((count, rowIdx) => {
    const rowWidth = count * HEX_W;
    const startX = (canvasW - rowWidth) / 2 + HEX_W / 2;
    const centerY = BOARD_PADDING + HEX_RADIUS + rowIdx * (HEX_H * 0.75);

    for (let col = 0; col < count; col++) {
      const centerX = startX + col * HEX_W;
      const terrain = shuffledTerrains[tileIdx];
      const isDesert = terrain.type === "desert";

      const hexObj = {
        id: tileIdx,
        cx: centerX,
        cy: centerY,
        type: terrain.type,
        label: terrain.label,
        icon: terrain.icon,
        number: null,
        letter: null,
        hasRobber: isDesert,
      };
      state.hexes.push(hexObj);

      const hexVertices = [];
      for (let i = 0; i < 6; i++) {
        const angleRad = ((60 * i - 90) * Math.PI) / 180;
        hexVertices.push(getOrCreateVertex(centerX + HEX_RADIUS * Math.cos(angleRad), centerY + HEX_RADIUS * Math.sin(angleRad), hexObj.id));
      }

      for (let i = 0; i < 6; i++) {
        getOrCreateEdge(hexVertices[i], hexVertices[(i + 1) % 6]);
      }
      tileIdx++;
    }
  });

  let tokenCursor = 0;
  SPIRAL_TILE_INDICES.forEach((hexId) => {
    const hex = state.hexes[hexId];
    if (hex.type !== "desert" && tokenCursor < OFFICIAL_SPIRAL_TOKENS.length) {
      hex.number = OFFICIAL_SPIRAL_TOKENS[tokenCursor].num;
      hex.letter = OFFICIAL_SPIRAL_TOKENS[tokenCursor].letter;
      tokenCursor++;
    }
  });

  state.vertices = Array.from(vertexMap.values());
  state.edges = Array.from(edgeMap.values());

  const boardCenterX = canvasW / 2;
  const boardCenterY = canvasH / 2;
  const coastalEdges = state.edges.filter((e) => e.hexCount === 1);
  coastalEdges.sort((a, b) => {
    const maX = (state.vertices[a.v1Id].x + state.vertices[a.v2Id].x) / 2 - boardCenterX;
    const maY = (state.vertices[a.v1Id].y + state.vertices[a.v2Id].y) / 2 - boardCenterY;
    const mbX = (state.vertices[b.v1Id].x + state.vertices[b.v2Id].x) / 2 - boardCenterX;
    const mbY = (state.vertices[b.v1Id].y + state.vertices[b.v2Id].y) / 2 - boardCenterY;
    return Math.atan2(maY, maX) - Math.atan2(mbY, mbX);
  });

  const shuffledHarbors = shuffleArray(HARBOR_DECK);
  const step = Math.floor(coastalEdges.length / 9);
  for (let i = 0; i < 9; i++) {
    const edge = coastalEdges[(i * step) % coastalEdges.length];
    const v1 = state.vertices[edge.v1Id];
    const v2 = state.vertices[edge.v2Id];
    const midX = (v1.x + v2.x) / 2;
    const midY = (v1.y + v2.y) / 2;
    const angleOut = Math.atan2(midY - boardCenterY, midX - boardCenterX);
    const hx = midX + Math.cos(angleOut) * 32;
    const hy = midY + Math.sin(angleOut) * 32;
    const harborInfo = shuffledHarbors[i];
    state.harbors.push({ ...harborInfo, hx, hy, v1Id: v1.id, v2Id: v2.id });
    v1.harbor = harborInfo;
    v2.harbor = harborInfo;
  }
}
/* ==========================================================================
   PART 2 OF 6: BOARD RENDERING & RULE VALIDATORS
   ========================================================================== */

function renderBoard() {
  boardCanvas.innerHTML = "";

  // 1. Coastal Harbors & Wooden Piers
  state.harbors.forEach((h) => {
    const v1 = state.vertices[h.v1Id];
    const v2 = state.vertices[h.v2Id];
    [v1, v2].forEach((v) => {
      const dx = v.x - h.hx;
      const dy = v.y - h.hy;
      const dist = Math.hypot(dx, dy);
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const pier = document.createElement("div");
      pier.className = "harbor-pier";
      pier.style.width = `${dist}px`;
      pier.style.left = `${h.hx}px`;
      pier.style.top = `${h.hy}px`;
      pier.style.transform = `rotate(${deg}deg)`;
      boardCanvas.appendChild(pier);
    });

    const badge = document.createElement("div");
    badge.className = "harbor-badge";
    badge.style.left = `${h.hx}px`;
    badge.style.top = `${h.hy}px`;
    badge.title = h.type === "generic" ? "3:1 Any Resource Harbor" : `2:1 ${h.type.toUpperCase()} Harbor`;
    badge.innerHTML = `<span class="harbor-icon">${h.icon}</span><span class="harbor-ratio">${h.label}</span>`;
    boardCanvas.appendChild(badge);
  });

  // 2. 19 Hexagons
  state.hexes.forEach((hex) => {
    const wrapper = document.createElement("div");
    wrapper.className = "hex-wrapper";
    wrapper.dataset.hexId = hex.id;
    wrapper.style.width = `${HEX_W}px`;
    wrapper.style.height = `${HEX_H}px`;
    wrapper.style.left = `${hex.cx - HEX_W / 2}px`;
    wrapper.style.top = `${hex.cy - HEX_H / 2}px`;

    const tile = document.createElement("div");
    tile.className = `hex-tile terrain-${hex.type}`;

    const icon = document.createElement("div");
    icon.className = "terrain-icon";
    icon.textContent = hex.icon;
    tile.appendChild(icon);

    if (!hex.hasRobber && hex.number !== null) {
      const token = document.createElement("div");
      token.className = "number-token";
      if (hex.number === 6 || hex.number === 8) token.classList.add("high-prob");
      token.innerHTML = `<span>${hex.number}</span><span class="prob-dots">${PROBABILITY_DOTS[hex.number]}</span>`;
      tile.appendChild(token);
    }

    if (hex.hasRobber) {
      const robber = document.createElement("div");
      robber.className = "robber-piece";
      robber.textContent = "♟";
      tile.appendChild(robber);
    }

    const label = document.createElement("div");
    label.className = "terrain-label";
    label.textContent = hex.label;
    tile.appendChild(label);

    if (state.phase === "MOVE_ROBBER" && !hex.hasRobber && !state.players[state.currentPlayer].isAI) {
      wrapper.classList.add("robber-target");
      wrapper.addEventListener("click", () => handleRobberMove(hex));
    }

    wrapper.appendChild(tile);
    boardCanvas.appendChild(wrapper);
  });

  // 3. 72 Edges (Roads)
  const isHumanTurn = !state.players[state.currentPlayer].isAI;
  state.edges.forEach((edge) => {
    const v1 = state.vertices[edge.v1Id];
    const v2 = state.vertices[edge.v2Id];
    const midX = (v1.x + v2.x) / 2;
    const midY = (v1.y + v2.y) / 2;
    const dx = v2.x - v1.x;
    const dy = v2.y - v1.y;
    const length = Math.hypot(dx, dy) - 14;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    const el = document.createElement("div");
    el.className = "edge-slot";
    el.dataset.edgeId = edge.id;
    el.style.width = `${length}px`;
    el.style.left = `${midX}px`;
    el.style.top = `${midY}px`;
    el.style.transform = `translate(-50%, -50%) rotate(${angleDeg}deg)`;

    if (edge.owner) {
      el.classList.add(`built-p${edge.owner}`);
    } else if (isHumanTurn && isValidEdgeSpot(edge)) {
      el.classList.add("valid-spot");
      el.addEventListener("click", () => handleEdgeClick(edge));
    }
    boardCanvas.appendChild(el);
  });

  // 4. 54 Vertices (Settlements & Cities)
  state.vertices.forEach((v) => {
    const el = document.createElement("div");
    el.className = "vertex-slot";
    el.dataset.vertexId = v.id;
    el.style.left = `${v.x}px`;
    el.style.top = `${v.y}px`;

    if (v.building === "settlement") el.classList.add(`settlement-p${v.owner}`);
    else if (v.building === "city") el.classList.add(`city-p${v.owner}`);

    if (isHumanTurn && isValidVertexSpot(v)) {
      el.classList.add("valid-spot");
      el.addEventListener("click", () => handleVertexClick(v));
    }
    boardCanvas.appendChild(el);
  });
}

function isValidVertexSpot(v) {
  if (state.phase === "SETUP_SETTLEMENT") {
    if (v.owner !== null) return false;
    return v.adjacentVertexIds.every((adjId) => state.vertices[adjId].owner === null);
  }
  if (state.phase === "MAIN" && state.buildMode === "settlement") {
    if (v.owner !== null) return false;
    const playerSettlements = state.vertices.filter((vx) => vx.owner === state.currentPlayer && vx.building === "settlement").length;
    if (playerSettlements >= 5) return false;
    const obeysDistance = v.adjacentVertexIds.every((adjId) => state.vertices[adjId].owner === null);
    const connectedToRoad = v.adjacentEdgeIds.some((eId) => state.edges[eId].owner === state.currentPlayer);
    return obeysDistance && connectedToRoad;
  }
  if (state.phase === "MAIN" && state.buildMode === "city") {
    const playerCities = state.vertices.filter((vx) => vx.owner === state.currentPlayer && vx.building === "city").length;
    if (playerCities >= 4) return false;
    return v.owner === state.currentPlayer && v.building === "settlement";
  }
  return false;
}

function isValidEdgeSpot(edge) {
  if (edge.owner !== null) return false;
  const playerRoads = state.edges.filter((e) => e.owner === state.currentPlayer).length;
  if (playerRoads >= 15) return false;

  if (state.phase === "SETUP_ROAD") {
    return edge.v1Id === state.lastSetupVertexId || edge.v2Id === state.lastSetupVertexId;
  }
  if (state.phase === "MAIN" && (state.buildMode === "road" || state.freeRoadsRemaining > 0)) {
    const pId = state.currentPlayer;
    const v1 = state.vertices[edge.v1Id];
    const v2 = state.vertices[edge.v2Id];
    if (v1.owner === pId || v2.owner === pId) return true;
    const v1Ok = v1.owner === null && v1.adjacentEdgeIds.some((eId) => state.edges[eId].owner === pId);
    const v2Ok = v2.owner === null && v2.adjacentEdgeIds.some((eId) => state.edges[eId].owner === pId);
    return v1Ok || v2Ok;
  }
  return false;
}

function getPlayerTradeRate(playerId, resourceType) {
  let rate = 4;
  state.vertices.forEach((v) => {
    if (v.owner === playerId && v.harbor) {
      if (v.harbor.type === "generic" && rate > 3) rate = 3;
      if (v.harbor.type === resourceType && rate > 2) rate = 2;
    }
  });
  return rate;
}

function computeLongestRoad(playerId) {
  const playerEdges = state.edges.filter((e) => e.owner === playerId);
  if (playerEdges.length === 0) return 0;
  let maxLen = 0;

  function dfs(vertexId, visitedEdgeIds) {
    if (visitedEdgeIds.size > maxLen) maxLen = visitedEdgeIds.size;
    const v = state.vertices[vertexId];
    if (v.owner !== null && v.owner !== playerId && visitedEdgeIds.size > 0) return;
    v.adjacentEdgeIds.forEach((eId) => {
      const edge = state.edges[eId];
      if (edge.owner === playerId && !visitedEdgeIds.has(eId)) {
        const nextV = edge.v1Id === vertexId ? edge.v2Id : edge.v1Id;
        visitedEdgeIds.add(eId);
        dfs(nextV, visitedEdgeIds);
        visitedEdgeIds.delete(eId);
      }
    });
  }

  playerEdges.forEach((e) => {
    dfs(e.v1Id, new Set([e.id]));
    dfs(e.v2Id, new Set([e.id]));
  });
  return maxLen;
}

function updateLongestRoadAward() {
  for (let id = 1; id <= 4; id++) {
    state.players[id].longestRoadLen = computeLongestRoad(id);
  }
  let bestOwner = state.longestRoadOwner;
  let bestLen = bestOwner ? state.players[bestOwner].longestRoadLen : 4;
  for (let id = 1; id <= 4; id++) {
    if (state.players[id].longestRoadLen >= 5 && state.players[id].longestRoadLen > bestLen) {
      bestLen = state.players[id].longestRoadLen;
      bestOwner = id;
    }
  }
  if (bestOwner && state.players[bestOwner].longestRoadLen < 5) bestOwner = null;
  state.longestRoadOwner = bestOwner;
}
/* ==========================================================================
   PART 3 OF 6: VERTEX / EDGE HANDLERS, RESOURCE HELPERS & DICE ROLLS
   ========================================================================== */

function handleVertexClick(v) {
  const p = state.players[state.currentPlayer];
  if (state.phase === "SETUP_SETTLEMENT") {
    v.owner = p.id;
    v.building = "settlement";
    p.publicVp += 1;
    state.lastSetupVertexId = v.id;
    if (state.setupStep >= 4) {
      v.adjacentHexIds.forEach((hId) => {
        const hex = state.hexes[hId];
        if (hex.type !== "desert") p.res[hex.type] += 1;
      });
    }
    state.phase = "SETUP_ROAD";
    statusLog.textContent = `${p.name}: Place a connecting Road next to your Settlement.`;
  } else if (state.phase === "MAIN" && state.buildMode === "settlement") {
    payCost(p, BUILD_COSTS.settlement);
    v.owner = p.id;
    v.building = "settlement";
    p.publicVp += 1;
    state.buildMode = null;
    updateLongestRoadAward();
    statusLog.textContent = `${p.name} built a Settlement! (+1 VP)`;
  } else if (state.phase === "MAIN" && state.buildMode === "city") {
    payCost(p, BUILD_COSTS.city);
    v.building = "city";
    p.publicVp += 1;
    state.buildMode = null;
    statusLog.textContent = `${p.name} upgraded to a City! (+1 VP)`;
  }
  checkWinCondition();
  updateUI();
  renderBoard();
  scheduleAITurn();
}

function handleEdgeClick(edge) {
  const p = state.players[state.currentPlayer];
  if (state.phase === "SETUP_ROAD") {
    edge.owner = p.id;
    updateLongestRoadAward();
    state.setupStep += 1;
    if (state.setupStep < SETUP_ORDER.length) {
      state.currentPlayer = SETUP_ORDER[state.setupStep];
      state.phase = "SETUP_SETTLEMENT";
      statusLog.textContent = `${state.players[state.currentPlayer].name}: Place your Settlement.`;
    } else {
      state.currentPlayer = 1;
      state.phase = "ROLL";
      statusLog.textContent = `Setup complete! ${state.players[1].name}: Roll the dice.`;
    }
  } else if (state.phase === "MAIN" && state.freeRoadsRemaining > 0) {
    edge.owner = p.id;
    state.freeRoadsRemaining -= 1;
    updateLongestRoadAward();
    const anyValidLeft = state.edges.some((e) => isValidEdgeSpot(e));
    if (state.freeRoadsRemaining > 0 && !anyValidLeft) {
      state.freeRoadsRemaining = 0;
      state.buildMode = null;
      statusLog.textContent = `${p.name} placed a free Road (no more valid spots available).`;
    } else if (state.freeRoadsRemaining === 0) {
      state.buildMode = null;
      statusLog.textContent = `${p.name} placed both free Roads!`;
    } else {
      statusLog.textContent = `${p.name} placed a free Road (${state.freeRoadsRemaining} left).`;
    }
  } else if (state.phase === "MAIN" && state.buildMode === "road") {
    payCost(p, BUILD_COSTS.road);
    edge.owner = p.id;
    state.buildMode = null;
    updateLongestRoadAward();
    statusLog.textContent = `${p.name} built a Road!`;
  }
  checkWinCondition();
  updateUI();
  renderBoard();
  scheduleAITurn();
}

function getTotalResourceCount(player) {
  if (Number.isFinite(player.hiddenResourceCount)) return player.hiddenResourceCount;
  return RESOURCE_TYPES.reduce((sum, r) => sum + player.res[r], 0);
}

function getPlayerPublicVp(player) {
  let total = player.publicVp;
  if (state.longestRoadOwner === player.id) total += 2;
  if (state.largestArmyOwner === player.id) total += 2;
  return total;
}

function getPlayerTotalVp(player) {
  return getPlayerPublicVp(player) + (player.secretVp || 0);
}

function canAfford(player, cost) {
  return Object.entries(cost).every(([res, amt]) => player.res[res] >= amt);
}

function payCost(player, cost) {
  Object.entries(cost).forEach(([res, amt]) => {
    player.res[res] -= amt;
  });
}

function rollDice() {
  if (state.phase !== "ROLL") return;
  die1El.classList.remove("rolling");
  die2El.classList.remove("rolling");
  void die1El.offsetWidth;
  die1El.classList.add("rolling");
  die2El.classList.add("rolling");

  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const total = d1 + d2;
  die1El.textContent = d1;
  die2El.textContent = d2;
  rollTotalEl.textContent = total === 7 ? "7 — ROBBER!" : `Roll: ${total}`;

  document.querySelectorAll(".hex-wrapper").forEach((el) => el.classList.remove("rolled-match"));

  if (total === 7) {
    const discardedNotes = [];
    for (let id = 1; id <= 4; id++) {
      const pl = state.players[id];
      const count = getTotalResourceCount(pl);
      if (count > 7) {
        const dropCount = Math.floor(count / 2);
        for (let k = 0; k < dropCount; k++) {
          const held = RESOURCE_TYPES.filter((r) => pl.res[r] > 0);
          const pick = held[Math.floor(Math.random() * held.length)];
          pl.res[pick] -= 1;
        }
        discardedNotes.push(`P${id} dropped ${dropCount}`);
      }
    }
    state.phase = "MOVE_ROBBER";
    const extra = discardedNotes.length ? ` (${discardedNotes.join(", ")})` : "";
    statusLog.textContent = `7 rolled!${extra} ${state.players[state.currentPlayer].name}: Move the Robber.`;
    updateUI();
    renderBoard();
    scheduleAITurn();
    return;
  }

  const gainedSummary = [];
  state.hexes.forEach((hex) => {
    if (hex.number === total) {
      const hexEl = document.querySelector(`.hex-wrapper[data-hex-id="${hex.id}"]`);
      if (hexEl) hexEl.classList.add("rolled-match");
      if (!hex.hasRobber) {
        state.vertices.forEach((v) => {
          if (v.owner && v.adjacentHexIds.includes(hex.id)) {
            const amount = v.building === "city" ? 2 : 1;
            state.players[v.owner].res[hex.type] += amount;
            gainedSummary.push(`P${v.owner} +${amount} ${hex.label}`);
          }
        });
      }
    }
  });

  state.phase = "MAIN";
  statusLog.textContent = gainedSummary.length ? `Produced: ${gainedSummary.join(", ")}.` : `Rolled ${total}. No resources produced.`;
  updateUI();
  renderBoard();
  scheduleAITurn();
}

/* ==========================================================================
   ROBBER MOVEMENT & MODAL HELPERS
   ========================================================================== */

function handleRobberMove(targetHex) {
  state.hexes.forEach((h) => {
    h.hasRobber = false;
  });
  targetHex.hasRobber = true;

  const victimIds = new Set();
  state.vertices.forEach((v) => {
    if (v.owner && v.owner !== state.currentPlayer && v.adjacentHexIds.includes(targetHex.id)) {
      if (getTotalResourceCount(state.players[v.owner]) > 0) victimIds.add(v.owner);
    }
  });

  state.phase = "MAIN";
  renderBoard();

  if (victimIds.size > 0) {
    const victims = Array.from(victimIds);
    if (state.players[state.currentPlayer].isAI) {
      const targetId = victims[Math.floor(Math.random() * victims.length)];
      window.executeSteal(targetId);
    } else {
      openStealModal(victims);
    }
  } else {
    statusLog.textContent = `Robber moved to ${targetHex.label}. No cards to steal.`;
    updateUI();
    scheduleAITurn();
  }
}

function openModal(title, htmlContent, allowClose = true) {
  modalTitle.textContent = title;
  modalBody.innerHTML = htmlContent;
  modalClose.style.display = allowClose ? "block" : "none";
  modalBackdrop.classList.remove("hidden");
}

function closeModal() {
  if (state.phase === "LOBBY" || state.phase === "GAME_OVER") return;
  modalBackdrop.classList.add("hidden");
}

/* ==========================================================================
   PART 4 OF 6: DEVELOPMENT CARDS & TRADING
   ========================================================================== */

function refreshAfterAction(message) {
  if (message) statusLog.textContent = message;
  checkWinCondition();
  updateUI();
  renderBoard();
  OnlineNet.syncNow();
  scheduleAITurn();
}

function buyDevCard() {
  const player = state.players[state.currentPlayer];
  if (state.phase !== "MAIN" || !canAfford(player, BUILD_COSTS.dev) || state.devDeck.length === 0) return;
  payCost(player, BUILD_COSTS.dev);
  const card = state.devDeck.pop();
  player.devCards.push({ ...card, boughtThisTurn: true });
  refreshAfterAction(`${player.name} bought a Development Card.`);
}

function openDevModal() {
  const player = state.players[state.currentPlayer];
  if (!player || player.isAI || (state.phase !== "MAIN" && state.phase !== "ROLL")) return;
  const cards = player.devCards
    .map((card, index) => {
      const disabled = card.boughtThisTurn || state.devPlayedThisTurn || state.phase !== "MAIN";
      return `<button class="btn ${disabled ? "secondary" : "primary"}" ${disabled ? "disabled" : ""}
        onclick="window.playDevCard(${index})" style="width:100%;margin:4px 0;text-align:left;">
        ${card.name} — ${card.desc}${card.boughtThisTurn ? " (Bought this turn)" : ""}
      </button>`;
    })
    .join("");
  openModal("Development Cards", cards || "<p>You have no Development Cards.</p>");
}

function playDevCard(index) {
  const player = state.players[state.currentPlayer];
  const card = player?.devCards[index];
  if (!card || state.phase !== "MAIN" || state.devPlayedThisTurn || card.boughtThisTurn) return;
  player.devCards.splice(index, 1);
  state.devPlayedThisTurn = true;

  if (card.type === "vp") {
    player.secretVp += 1;
    refreshAfterAction(`${player.name} revealed a Victory Point (+1 VP).`);
  } else if (card.type === "knight") {
    player.knightsPlayed += 1;
    const oldOwner = state.largestArmyOwner;
    const oldCount = oldOwner ? state.players[oldOwner].knightsPlayed : 2;
    if (player.knightsPlayed >= 3 && player.knightsPlayed > oldCount) {
      state.largestArmyOwner = player.id;
    }
    state.phase = "MOVE_ROBBER";
    checkWinCondition();
    statusLog.textContent = `${player.name} played a Knight. Move the Robber.`;
    updateUI();
    renderBoard();
    OnlineNet.syncNow();
    scheduleAITurn();
  } else if (card.type === "road_building") {
    state.freeRoadsRemaining = Math.min(2, 15 - state.edges.filter((e) => e.owner === player.id).length);
    state.buildMode = null;
    if (state.freeRoadsRemaining === 0) {
      refreshAfterAction(`${player.name} played Road Building, but has no roads available to place.`);
      return;
    }
    statusLog.textContent = `${player.name}: Place ${state.freeRoadsRemaining} free Road(s).`;
    refreshAfterAction();
  } else if (card.type === "year_of_plenty") {
    const options = RESOURCE_TYPES.map((r) => `<button class="btn primary" onclick="window.pickYearOfPlenty('${r}', 2)">${RESOURCE_ICONS[r]} ${r}</button>`).join(" ");
    openModal("Year of Plenty: Choose your first resource", options, false);
  } else if (card.type === "monopoly") {
    const options = RESOURCE_TYPES.map((r) => `<button class="btn primary" onclick="window.executeMonopoly('${r}')">${RESOURCE_ICONS[r]} ${r}</button>`).join(" ");
    openModal("Monopoly: Choose a resource", options, false);
  }
  OnlineNet.syncNow();
}
window.playDevCard = playDevCard;

window.pickYearOfPlenty = function pickYearOfPlenty(resource, picksLeft = 2) {
  const player = state.players[state.currentPlayer];
  if (!player || !RESOURCE_TYPES.includes(resource) || ![1, 2].includes(picksLeft)) return;
  player.res[resource] += 1;
  if (picksLeft === 2) {
    const options = RESOURCE_TYPES.map((r) => `<button class="btn primary" onclick="window.pickYearOfPlenty('${r}', 1)">${RESOURCE_ICONS[r]} ${r}</button>`).join(" ");
    openModal("Year of Plenty: Choose your second resource", options, false);
  } else {
    modalBackdrop.classList.add("hidden");
    refreshAfterAction(`${player.name} played Year of Plenty and gained 2 resources.`);
  }
};

window.executeSteal = function executeSteal(victimId) {
  const player = state.players[state.currentPlayer];
  const victim = state.players[victimId];
  if (!victim || victimId === player.id || getTotalResourceCount(victim) < 1) return;
  const pool = RESOURCE_TYPES.flatMap((r) => Array(victim.res[r]).fill(r));
  const stolen = pool[Math.floor(Math.random() * pool.length)];
  victim.res[stolen] -= 1;
  player.res[stolen] += 1;
  modalBackdrop.classList.add("hidden");
  refreshAfterAction(`${player.name} stole 1 ${stolen} from ${victim.name}.`);
};

function openStealModal(victimIds) {
  const buttons = victimIds.map((id) => `<button class="btn primary" onclick="window.executeSteal(${id})">${state.players[id].name}</button>`).join(" ");
  openModal("Choose a player to steal from", buttons, false);
}

window.executeMonopoly = function executeMonopoly(resource) {
  if (!RESOURCE_TYPES.includes(resource)) return;
  const player = state.players[state.currentPlayer];
  let total = 0;
  for (let id = 1; id <= 4; id++) {
    if (id === player.id) continue;
    const amount = state.players[id].res[resource];
    state.players[id].res[resource] = 0;
    total += amount;
  }
  player.res[resource] += total;
  modalBackdrop.classList.add("hidden");
  refreshAfterAction(`${player.name} collected ${total} ${resource} card(s) with Monopoly.`);
};

window.executeBankTrade = function executeBankTrade(giveRes, getRes, rate) {
  const player = state.players[state.currentPlayer];
  const validRate = getPlayerTradeRate(player.id, giveRes);
  if (!RESOURCE_TYPES.includes(giveRes) || !RESOURCE_TYPES.includes(getRes) || giveRes === getRes || rate !== validRate || player.res[giveRes] < validRate) return;
  player.res[giveRes] -= validRate;
  player.res[getRes] += 1;
  modalBackdrop.classList.add("hidden");
  refreshAfterAction(`${player.name} traded ${validRate} ${giveRes} for 1 ${getRes}.`);
};

function openTradeModal() {
  const player = state.players[state.currentPlayer];
  if (!player || player.isAI || state.phase !== "MAIN") return;
  const giveOptions = RESOURCE_TYPES.map((r) => `<option value="${r}">${r} (${player.res[r]})</option>`).join("");
  const getOptions = RESOURCE_TYPES.map((r) => `<option value="${r}">${r}</option>`).join("");
  openModal(
    "Trade with the Bank",
    `
    <label>Give <select id="bank-give">${giveOptions}</select></label>
    <label>Receive <select id="bank-get">${getOptions}</select></label>
    <p id="bank-rate"></p>
    <button class="btn primary" onclick="window.submitBankTrade()">Trade</button>
  `,
  );
  window.submitBankTrade = () => {
    const give = document.getElementById("bank-give").value;
    const get = document.getElementById("bank-get").value;
    window.executeBankTrade(give, get, getPlayerTradeRate(player.id, give));
  };
  const updateRate = () => {
    const give = document.getElementById("bank-give").value;
    document.getElementById("bank-rate").textContent = `Exchange rate: ${getPlayerTradeRate(player.id, give)}:1`;
  };
  document.getElementById("bank-give").addEventListener("change", updateRate);
  updateRate();
}

function openPlayerTradeModal() {
  const player = state.players[state.currentPlayer];
  if (!player || player.isAI || state.phase !== "MAIN") return;
  const partners = [1, 2, 3, 4]
    .filter((id) => id !== player.id)
    .map((id) => `<option value="${id}">${state.players[id].name}</option>`)
    .join("");
  const resources = RESOURCE_TYPES.map((r) => `<option value="${r}">${r}</option>`).join("");
  openModal(
    "Offer a Player Trade",
    `
    <label>Trade with <select id="trade-partner">${partners}</select></label>
    <label>Give <select id="trade-give">${resources}</select></label>
    <label>Receive <select id="trade-get">${resources}</select></label>
    <button class="btn primary" onclick="window.submitPlayerTrade()">Send Offer</button>
  `,
  );
  window.submitPlayerTrade = () => {
    const partnerId = Number(document.getElementById("trade-partner").value);
    const give = document.getElementById("trade-give").value;
    const get = document.getElementById("trade-get").value;
    if (give === get || player.res[give] < 1) {
      statusLog.textContent = "Choose different resources and make sure you have the offered card.";
      return;
    }
    modalBackdrop.classList.add("hidden");
    OnlineNet.routePlayerTradeOffer(player.id, partnerId, give, get);
  };
}

function showIncomingTradePrompt(proposerId, partnerId, giveRes, getRes) {
  const proposer = state.players[proposerId];
  const partner = state.players[partnerId];
  if (!proposer || !partner) return;
  const safeGive = RESOURCE_TYPES.includes(giveRes) ? giveRes : "";
  const safeGet = RESOURCE_TYPES.includes(getRes) ? getRes : "";
  if (!safeGive || !safeGet || safeGive === safeGet) return;
  const guestDecision = OnlineNet.getMode() === "guest";
  openModal(
    "Trade Offer",
    `
    <div class="trade-summary"><strong>${proposer.name}</strong> offers you <strong>1 ${safeGive}</strong><br>in exchange for <strong>1 ${safeGet}</strong>.</div>
    <div class="trade-actions">
      <button class="btn primary" id="trade-accept-btn">Accept Trade</button>
      <button class="btn secondary" id="trade-decline-btn">Decline</button>
    </div>`,
    false,
  );
  document.getElementById("trade-accept-btn").addEventListener("click", () => {
    modalBackdrop.classList.add("hidden");
    if (guestDecision) OnlineNet.sendGuestTradeDecision(true, proposerId, partnerId, safeGive, safeGet);
    else window.acceptHumanTrade(proposerId, partnerId, safeGive, safeGet);
  });
  document.getElementById("trade-decline-btn").addEventListener("click", () => {
    modalBackdrop.classList.add("hidden");
    if (guestDecision) OnlineNet.sendGuestTradeDecision(false, proposerId, partnerId, safeGive, safeGet);
    else window.declineHumanTrade(proposerId, partnerId);
  });
}

window.acceptHumanTrade = function (proposerId, partnerId, giveRes, getRes) {
  const proposer = state.players[proposerId];
  const partner = state.players[partnerId];
  if (!proposer || !partner || proposer.res[giveRes] < 1 || partner.res[getRes] < 1) {
    window.declineHumanTrade(proposerId, partnerId);
    return;
  }
  proposer.res[giveRes] -= 1;
  proposer.res[getRes] += 1;
  partner.res[getRes] -= 1;
  partner.res[giveRes] += 1;
  modalBackdrop.classList.add("hidden");
  refreshAfterAction(`${partner.name} accepted ${proposer.name}'s trade.`);
  OnlineNet.syncNow();
};

window.declineHumanTrade = function (proposerId, partnerId) {
  modalBackdrop.classList.add("hidden");
  statusLog.textContent = `${state.players[partnerId]?.name || "Player"} declined the trade.`;
  updateUI();
  OnlineNet.syncNow();
};

/* ==========================================================================
   PART 5 OF 6: SMART AI BOT AUTOMATION, UI UPDATES & MATCH LAUNCH
   ========================================================================== */

function scheduleAITurn() {
  if (state.phase === "GAME_OVER" || state.phase === "LOBBY") return;
  const active = state.players[state.currentPlayer];
  if (!active.isAI) return;

  setTimeout(() => {
    if (state.phase === "GAME_OVER" || !state.players[state.currentPlayer].isAI) return;
    if (state.phase === "SETUP_SETTLEMENT") {
      const validV = state.vertices.filter((v) => isValidVertexSpot(v));
      validV.sort((a, b) => b.adjacentHexIds.length - a.adjacentHexIds.length);
      if (validV.length > 0) handleVertexClick(validV[0]);
    } else if (state.phase === "SETUP_ROAD") {
      const validE = state.edges.filter((e) => isValidEdgeSpot(e));
      if (validE.length > 0) handleEdgeClick(validE[Math.floor(Math.random() * validE.length)]);
    } else if (state.phase === "ROLL") {
      rollDice();
    } else if (state.phase === "MOVE_ROBBER") {
      const candidates = state.hexes.filter((h) => !h.hasRobber);
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      handleRobberMove(target);
    } else if (state.phase === "MAIN") {
      runAIMainPhase(active);
    }
  }, 550);
}

function runAIMainPhase(ai) {
  const knightIdx = ai.devCards.findIndex((c) => c.type === "knight" && !c.boughtThisTurn);
  if (!state.devPlayedThisTurn && knightIdx !== -1) {
    playDevCard(knightIdx);
    return;
  }

  RESOURCE_TYPES.forEach((giveRes) => {
    const rate = getPlayerTradeRate(ai.id, giveRes);
    if (ai.res[giveRes] >= rate + 1) {
      const scarcest = RESOURCE_TYPES.reduce((a, b) => (ai.res[a] < ai.res[b] ? a : b));
      if (scarcest !== giveRes) {
        ai.res[giveRes] -= rate;
        ai.res[scarcest] += 1;
      }
    }
  });

  if (canAfford(ai, BUILD_COSTS.city)) {
    state.buildMode = "city";
    const validCities = state.vertices.filter((v) => isValidVertexSpot(v));
    if (validCities.length > 0) {
      handleVertexClick(validCities[0]);
      return;
    }
    state.buildMode = null;
  }

  if (canAfford(ai, BUILD_COSTS.settlement)) {
    state.buildMode = "settlement";
    const validSettle = state.vertices.filter((v) => isValidVertexSpot(v));
    if (validSettle.length > 0) {
      handleVertexClick(validSettle[0]);
      return;
    }
    state.buildMode = null;
  }

  if (canAfford(ai, BUILD_COSTS.road) && Math.random() < 0.65) {
    state.buildMode = "road";
    const validRoads = state.edges.filter((e) => isValidEdgeSpot(e));
    if (validRoads.length > 0) {
      handleEdgeClick(validRoads[Math.floor(Math.random() * validRoads.length)]);
      return;
    }
    state.buildMode = null;
  }

  if (canAfford(ai, BUILD_COSTS.dev) && state.devDeck.length > 0 && Math.random() < 0.5) {
    buyDevCard();
  }
  endTurn();
}

function toggleBuildMode(mode) {
  if (state.phase !== "MAIN" || state.freeRoadsRemaining > 0 || state.players[state.currentPlayer].isAI) return;
  state.buildMode = state.buildMode === mode ? null : mode;
  updateUI();
  renderBoard();
}

function endTurn() {
  if (state.phase !== "MAIN" || state.freeRoadsRemaining > 0) return;
  const endingPlayer = state.players[state.currentPlayer];
  endingPlayer.devCards.forEach((c) => {
    c.boughtThisTurn = false;
  });
  state.buildMode = null;
  state.devPlayedThisTurn = false;
  state.currentPlayer = (state.currentPlayer % 4) + 1;
  state.phase = "ROLL";
  statusLog.textContent = `${state.players[state.currentPlayer].name}'s turn: Roll the dice!`;
  updateUI();
  renderBoard();
  scheduleAITurn();
}

function checkWinCondition() {
  const p = state.players[state.currentPlayer];
  const totalVp = getPlayerTotalVp(p);
  if (totalVp >= 10 && state.phase !== "GAME_OVER") {
    state.phase = "GAME_OVER";
    phaseBadge.textContent = "VICTORY!";
    statusLog.textContent = `🏆 ${p.name} reaches ${totalVp} Victory Points and wins Colonize!`;
    let standings = "";
    for (let id = 1; id <= 4; id++) {
      const pl = state.players[id];
      standings += `<div class="lobby-row"><span>${pl.name}</span><span>${getPlayerTotalVp(pl)} VP (${pl.knightsPlayed}⚔️ • Road ${pl.longestRoadLen})</span></div>`;
    }
    openModal(`🏆 ${p.name} Wins!`, `<p style="font-size:0.88rem;color:#f7dc99;">Reached ${totalVp} Victory Points!</p>${standings}<button class="btn primary" onclick="location.reload()" style="margin-top:8px;">Play Again</button>`, false);
  }
}

function updateUI() {
  const onlineMode = OnlineNet.getMode();
  const viewerSeat = onlineMode === "offline" ? state.currentPlayer : OnlineNet.getMySeat();

  for (let id = 1; id <= 4; id++) {
    const pl = state.players[id];
    const vp = id === viewerSeat || state.phase === "GAME_OVER" ? getPlayerTotalVp(pl) : getPlayerPublicVp(pl);
    const cards = getTotalResourceCount(pl);
    document.getElementById(`name-p${id}`).textContent = pl.name;
    document.getElementById(`stats-p${id}`).textContent = `${vp} VP • ${cards}🃏 • ${pl.knightsPlayed}⚔️`;
    document.getElementById(`pill-p${id}`).classList.toggle("active", state.currentPlayer === id);
  }

  const viewer = state.players[viewerSeat] || state.players[state.currentPlayer];
  RESOURCE_TYPES.forEach((r) => {
    document.getElementById(`qty-${r}`).textContent = viewer.res[r];
  });

  const ownedPorts = new Set();
  state.vertices.forEach((v) => {
    if (v.owner === viewer.id && v.harbor) {
      ownedPorts.add(v.harbor.type === "generic" ? "3:1" : `2:1 ${v.harbor.type}`);
    }
  });

  document.getElementById("active-ports").innerHTML = `⚓ Ports: <strong>${ownedPorts.size ? Array.from(ownedPorts).join(", ") : "4:1 Bank"}</strong>`;
  document.getElementById("dev-count").textContent = viewer.devCards.length;
  document.getElementById("award-road").innerHTML = `🛣️ Longest Road: <strong>${state.longestRoadOwner ? `P${state.longestRoadOwner} (${state.players[state.longestRoadOwner].longestRoadLen})` : "None"}</strong>`;
  document.getElementById("award-army").innerHTML = `⚔️ Largest Army: <strong>${state.largestArmyOwner ? `P${state.largestArmyOwner} (${state.players[state.largestArmyOwner].knightsPlayed})` : "None"}</strong>`;

  const active = state.players[state.currentPlayer];
  if (state.phase === "SETUP_SETTLEMENT") phaseBadge.textContent = `SETUP: ${active.name.toUpperCase()} SETTLEMENT`;
  else if (state.phase === "SETUP_ROAD") phaseBadge.textContent = `SETUP: ${active.name.toUpperCase()} ROAD`;
  else if (state.phase === "ROLL") phaseBadge.textContent = `${active.name.toUpperCase()}: ROLL DICE`;
  else if (state.phase === "MOVE_ROBBER") phaseBadge.textContent = `${active.name.toUpperCase()}: MOVE ROBBER`;
  else if (state.phase === "MAIN") phaseBadge.textContent = `${active.name.toUpperCase()}: BUILD & TRADE`;

  const isMyTurn = onlineMode === "offline" ? !active.isAI : state.currentPlayer === viewerSeat && !active.isAI;
  rollBtn.disabled = !isMyTurn || state.phase !== "ROLL";
  endTurnBtn.disabled = !isMyTurn || state.phase !== "MAIN" || state.freeRoadsRemaining > 0;

  const isMain = isMyTurn && state.phase === "MAIN" && state.freeRoadsRemaining === 0;
  btnRoad.disabled = !isMain || !canAfford(viewer, BUILD_COSTS.road);
  btnSettlement.disabled = !isMain || !canAfford(viewer, BUILD_COSTS.settlement);
  btnCity.disabled = !isMain || !canAfford(viewer, BUILD_COSTS.city);
  btnBuyDev.disabled = !isMain || !canAfford(viewer, BUILD_COSTS.dev) || state.devDeck.length === 0;
  btnOpenDev.disabled = !isMyTurn || (state.phase !== "MAIN" && state.phase !== "ROLL");
  btnOpenTrade.disabled = !isMain || RESOURCE_TYPES.every((r) => viewer.res[r] < getPlayerTradeRate(viewer.id, r));
  btnPlayerTrade.disabled = !isMain || getTotalResourceCount(viewer) === 0;

  btnRoad.classList.toggle("active-mode", state.buildMode === "road");
  btnSettlement.classList.toggle("active-mode", state.buildMode === "settlement");
  btnCity.classList.toggle("active-mode", state.buildMode === "city");
}

/* ==========================================================================
   SYNTHESIZED WEB AUDIO & TURN TIMER MODULE
   ========================================================================== */

const SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function init() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  function tone(freq, type, duration, delay = 0, vol = 0.14) {
    if (muted) return;
    init();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      tone(520, "triangle", 0.06, 0, 0.08);
    },
    dice() {
      for (let i = 0; i < 4; i++) {
        tone(180 + Math.random() * 140, "square", 0.05, i * 0.055, 0.07);
      }
    },
    build() {
      tone(220, "triangle", 0.12, 0, 0.16);
      tone(330, "triangle", 0.15, 0.08, 0.16);
    },
    resource() {
      tone(587.33, "sine", 0.12, 0, 0.1);
      tone(880, "sine", 0.18, 0.08, 0.1);
    },
    robber() {
      tone(146.83, "sawtooth", 0.25, 0, 0.14);
      tone(110, "sawtooth", 0.35, 0.18, 0.14);
    },
    tick() {
      tone(950, "sine", 0.04, 0, 0.06);
    },
    victory() {
      const notes = new Array(523.25, 659.25, 783.99, 1046.5);
      notes.forEach((f, idx) => tone(f, "triangle", 0.28, idx * 0.12, 0.18));
    },
  };
})();

const TurnClock = (() => {
  const timerEl = document.getElementById("turn-timer");
  let limitSec = 60;
  let remaining = 60;
  let intervalId = null;
  let lastTurnKey = "";

  function renderClock() {
    if (!timerEl) return;
    if (limitSec === 0) {
      timerEl.textContent = "⏱️ ∞";
      timerEl.classList.remove("urgent");
      return;
    }
    timerEl.textContent = `⏱️ ${remaining}s`;
    timerEl.classList.toggle("urgent", remaining <= 10 && state.phase !== "GAME_OVER" && state.phase !== "LOBBY");
  }

  function handleTimeout() {
    if (state.phase === "GAME_OVER" || state.phase === "LOBBY" || OnlineNet.getMode() === "guest") return;
    if (state.phase === "SETUP_SETTLEMENT") {
      const validV = state.vertices.filter((v) => isValidVertexSpot(v));
      if (validV.length > 0) handleVertexClick(validV[0]);
    } else if (state.phase === "SETUP_ROAD") {
      const validE = state.edges.filter((e) => isValidEdgeSpot(e));
      if (validE.length > 0) handleEdgeClick(validE[0]);
    } else if (state.phase === "ROLL") {
      rollDice();
    } else if (state.phase === "MOVE_ROBBER") {
      const candidates = state.hexes.filter((h) => !h.hasRobber);
      if (candidates.length > 0) handleRobberMove(candidates[0]);
    } else if (state.phase === "MAIN") {
      state.freeRoadsRemaining = 0;
      state.buildMode = null;
      modalBackdrop.classList.add("hidden");
      endTurn();
    }
  }

  function start() {
    limitSec = Number(document.getElementById("turn-limit")?.value ?? 60);
    remaining = limitSec;
    lastTurnKey = `${state.currentPlayer}_${state.setupStep}_${state.phase}`;
    renderClock();
    if (intervalId) clearInterval(intervalId);

    intervalId = setInterval(() => {
      if (state.phase === "LOBBY" || state.phase === "GAME_OVER") {
        timerEl?.classList.remove("urgent");
        return;
      }
      const currentKey = `${state.currentPlayer}_${state.setupStep}_${state.phase}`;
      if (currentKey !== lastTurnKey) {
        lastTurnKey = currentKey;
        remaining = limitSec;
        renderClock();
        return;
      }
      if (limitSec === 0 || state.players[state.currentPlayer].isAI) return;
      remaining -= 1;
      if (remaining <= 10 && remaining > 0) {
        SoundFX.tick();
      }
      renderClock();
      if (remaining <= 0) {
        remaining = limitSec;
        statusLog.textContent = `⏰ Time expired for ${state.players[state.currentPlayer].name}! Auto-advancing...`;
        handleTimeout();
      }
    }, 1000);
  }

  return { start };
})();
/* ==========================================================================
   PART 6 OF 6: RESPONSIVE AUTO-SCALER & ONLINE PEERJS MULTIPLAYER ENGINE
   ========================================================================== */

const ViewportScaler = (() => {
  const scaler = document.getElementById("board-scaler");
  const ocean = document.getElementById("ocean-border");
  const stage = document.getElementById("board-stage");

  function fit() {
    if (!scaler || !ocean || !stage) return;
    scaler.style.transform = "scale(1)";
    const isMobile = window.innerWidth <= 1050;
    const availW = stage.clientWidth - (isMobile ? 12 : 270);
    const availH = stage.clientHeight - (isMobile ? 75 : 16);
    const boardW = ocean.offsetWidth;
    const boardH = ocean.offsetHeight;
    if (boardW === 0 || boardH === 0) return;

    const scale = Math.min(availW / boardW, availH / boardH, 1.15);
    const clamped = Math.max(0.42, scale);
    scaler.style.transform = `scale(${clamped.toFixed(3)})`;
    if (isMobile) {
      scaler.style.height = `${Math.ceil(boardH * clamped)}px`;
    } else {
      scaler.style.height = "auto";
    }
  }

  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", () => setTimeout(fit, 150));
  return { fit };
})();

const OnlineNet = (() => {
  let mode = "offline";
  let peer = null;
  let hostConn = null;
  const guestConns = new Map();
  const readySeats = new Set();
  let mySeat = 1;
  let roomCode = "";
  let syncTimer = null;
  let stateRevision = 0;
  let lastAppliedRevision = -1;
  let snapshotRetryTimer = null;
  let heartbeatTimer = null;
  const pendingTrades = new Map();
  const MAX_GUESTS = 3;

  const PEER_CONFIG = {
    debug: 1,
    config: {
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }],
    },
  };

  const roomPill = document.getElementById("room-pill");
  const tabOffline = document.getElementById("tab-offline");
  const tabHost = document.getElementById("tab-host");
  const tabJoin = document.getElementById("tab-join");
  const panelSeats = document.getElementById("panel-seats");
  const panelJoin = document.getElementById("panel-join");
  const hostRoomBox = document.getElementById("host-room-box");
  const codeDisplay = document.getElementById("generated-room-code");
  const peersList = document.getElementById("connected-peers-list");
  const startBtn = document.getElementById("start-match-btn");

  function setTab(newMode) {
    mode = newMode;
    tabOffline?.classList.toggle("active", newMode === "offline");
    tabHost?.classList.toggle("active", newMode === "host");
    tabJoin?.classList.toggle("active", newMode === "join");
    panelSeats?.classList.toggle("hidden", newMode === "join" || newMode === "guest");
    panelJoin?.classList.toggle("hidden", newMode !== "join");
    hostRoomBox?.classList.toggle("hidden", newMode !== "host");

    if (newMode === "offline") {
      for (let s = 2; s <= 4; s++) {
        const sel = document.getElementById(`seat-${s}`);
        if (sel) sel.disabled = false;
      }
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = "Start Match";
      }
    } else if (newMode === "host") {
      updateHostLobbyUI();
      if (!peer || peer.destroyed) initHostPeer();
    }
  }

  function safeSend(conn, message) {
    if (!conn || !conn.open) return false;
    try {
      conn.send(message);
      return true;
    } catch (error) {
      console.warn("COLONIZE network send failed:", error);
      return false;
    }
  }

  function setNetworkStatus(message, isError = false) {
    const target = document.getElementById("join-status-msg");
    if (target && (mode === "join" || mode === "guest")) {
      target.textContent = message;
      target.style.color = isError ? "#ff9b9b" : "#f7dc99";
    }
    if (roomPill && (mode === "host" || mode === "guest")) {
      roomPill.title = message;
    }
  }

  function updateHostLobbyUI() {
    if (mode !== "host" || !peersList || !startBtn) return;
    const connectedCount = guestConns.size;
    let allReady = connectedCount > 0;
    const statusParts = ["P1: Host"];

    for (let seat = 2; seat <= 4; seat++) {
      if (guestConns.has(seat)) {
        const isReady = readySeats.has(seat);
        if (!isReady) allReady = false;
        statusParts.push(`P${seat}: ${isReady ? "Ready ✅" : "Not Ready ⏳"}`);
      } else {
        statusParts.push(`P${seat}: AI 🤖`);
      }
    }

    peersList.textContent = `${connectedCount}/3 guests connected · ${statusParts.join(" | ")}`;
    startBtn.disabled = !allReady;
    startBtn.textContent = allReady ? "Start Online Match" : "Waiting for connected players to ready up...";
    broadcastLobbyStatus();
  }

  function broadcastLobbyStatus() {
    if (!peersList) return;
    const summary = peersList.textContent;
    guestConns.forEach((conn, seat) => {
      safeSend(conn, { type: "LOBBY_UPDATE", summary, isReady: readySeats.has(seat) });
    });
  }

  function initHostPeer() {
    if (typeof Peer === "undefined") {
      if (codeDisplay) codeDisplay.textContent = "Loading network library...";
      setTimeout(() => {
        if (mode === "host" && !peer) initHostPeer();
      }, 500);
      return;
    }
    const randNum = Math.floor(1000 + Math.random() * 9000);
    roomCode = `COL-${randNum}`;
    if (codeDisplay) codeDisplay.textContent = "Connecting to PeerJS...";
    peer = new Peer(roomCode, PEER_CONFIG);

    peer.on("open", (id) => {
      roomCode = id;
      if (codeDisplay) codeDisplay.textContent = id;
      if (roomPill) {
        roomPill.textContent = `ROOM: ${id} (P1 HOST)`;
        roomPill.classList.remove("hidden");
      }
      updateHostLobbyUI();
    });

    peer.on("error", (err) => {
      console.error("PeerJS host error:", err);
      if (codeDisplay) codeDisplay.textContent = `Network error: ${err.type || "unknown"}`;
      setNetworkStatus(`Host network error: ${err.type || "unknown"}. Refresh and try again.`, true);
    });

    peer.on("connection", (conn) => attachGuestConnection(conn));
    peer.on("disconnected", () => {
      setNetworkStatus("Signaling server disconnected. Reconnecting...");
      try {
        peer.reconnect();
      } catch (error) {
        console.warn(error);
      }
    });
  }

  function attachGuestConnection(conn) {
    let assignedSeat = null;
    conn.on("open", () => {
      if (state.phase !== "LOBBY") {
        safeSend(conn, { type: "MATCH_IN_PROGRESS" });
        setTimeout(() => conn.close(), 250);
        return;
      }
      for (let seat = 2; seat <= 4; seat++) {
        if (!guestConns.has(seat)) {
          assignedSeat = seat;
          break;
        }
      }
      if (assignedSeat === null) {
        safeSend(conn, { type: "ROOM_FULL" });
        setTimeout(() => conn.close(), 250);
        return;
      }
      guestConns.set(assignedSeat, conn);
      const seatSelect = document.getElementById(`seat-${assignedSeat}`);
      if (seatSelect) {
        seatSelect.value = "human";
        seatSelect.disabled = true;
      }
      safeSend(conn, { type: "ASSIGN_SEAT", seat: assignedSeat, roomCode });
      updateHostLobbyUI();
    });

    conn.on("data", (msg) => {
      if (!msg || typeof msg !== "object") return;
      const senderSeat = [...guestConns.entries()].find(([, connection]) => connection === conn)?.[0];
      if (!senderSeat) return;

      if (msg.type === "REQUEST_SYNC") {
        if (state.phase !== "LOBBY") broadcastStateTo(conn);
        else safeSend(conn, { type: "LOBBY_UPDATE", summary: peersList?.textContent || "Waiting for players", isReady: readySeats.has(senderSeat) });
        return;
      }
      if (msg.type === "PONG") return;
      if (msg.type === "TOGGLE_READY") {
        if (msg.seat !== senderSeat || state.phase !== "LOBBY") return;
        if (readySeats.has(senderSeat)) readySeats.delete(senderSeat);
        else readySeats.add(senderSeat);
        updateHostLobbyUI();
        return;
      }
      if (msg.type === "TRADE_OFFER") {
        if (Number(msg.proposerId) !== senderSeat) return;
        routePlayerTradeOffer(senderSeat, Number(msg.partnerId), msg.giveRes, msg.getRes);
        scheduleHostSync(50);
        return;
      }
      if (msg.type === "TRADE_DECISION") {
        if (Number(msg.partnerId) !== senderSeat || !RESOURCE_TYPES.includes(msg.giveRes) || !RESOURCE_TYPES.includes(msg.getRes)) return;
        const proposerId = Number(msg.proposerId);
        const partnerId = senderSeat;
        const proposer = state.players[proposerId];
        const partner = state.players[partnerId];
        const pendingEntry = [...pendingTrades.entries()].find(([, trade]) => trade.proposerId === proposerId && trade.partnerId === partnerId && trade.giveRes === msg.giveRes && trade.getRes === msg.getRes);
        if (!proposer || !partner || proposer.id === partner.id || !pendingEntry) return;
        pendingTrades.delete(pendingEntry[0]);
        if (msg.accepted) window.acceptHumanTrade(proposer.id, partnerId, msg.giveRes, msg.getRes);
        else window.declineHumanTrade(proposer.id, partnerId);
        scheduleHostSync(80);
        return;
      }
      handleGuestAction({ ...msg, seat: senderSeat });
    });

    conn.on("close", () => {
      if (assignedSeat !== null && guestConns.get(assignedSeat) === conn) {
        guestConns.delete(assignedSeat);
        readySeats.delete(assignedSeat);
        const seatSelect = document.getElementById(`seat-${assignedSeat}`);
        if (seatSelect) seatSelect.disabled = false;
        updateHostLobbyUI();
      }
    });
    conn.on("error", (error) => console.warn("Guest connection error:", error));
  }

  function joinRoom() {
    const rawCode = document.getElementById("join-code-input")?.value.trim().toUpperCase() || "";
    const inputCode = rawCode.startsWith("COL-") ? rawCode : `COL-${rawCode}`;
    const msgEl = document.getElementById("join-status-msg");
    const connectBtn = document.getElementById("connect-room-btn");
    if (!/^COL-[A-Z0-9]{4,}$/.test(inputCode)) {
      if (msgEl) msgEl.textContent = "Enter a valid room code, such as COL-4821.";
      return;
    }
    if (typeof Peer === "undefined") {
      if (msgEl) msgEl.textContent = "PeerJS has not loaded. Check your internet connection and refresh.";
      return;
    }

    mode = "join";
    lastAppliedRevision = -1;
    hostConn = null;
    stopSnapshotRetry();
    if (connectBtn) connectBtn.disabled = true;
    if (msgEl) msgEl.textContent = `Connecting to ${inputCode}...`;
    if (peer && !peer.destroyed) peer.destroy();
    peer = new Peer(PEER_CONFIG);

    peer.on("error", (err) => {
      console.error("PeerJS guest error:", err);
      if (connectBtn) connectBtn.disabled = false;
      setNetworkStatus(err.type === "peer-unavailable" ? `Room ${inputCode} was not found. Confirm the host is online and the code is correct.` : `Connection error: ${err.type || "unknown"}. Try another network or browser.`, true);
    });

    peer.on("open", () => {
      hostConn = peer.connect(inputCode, { reliable: true });
      if (!hostConn) {
        if (connectBtn) connectBtn.disabled = false;
        setNetworkStatus("Could not create a connection to the host.", true);
        return;
      }
      let assigned = false;
      hostConn.on("open", () => {
        setNetworkStatus("Connected to host. Waiting for your player seat...");
        safeSend(hostConn, { type: "REQUEST_SYNC" });
      });
      hostConn.on("data", (data) => {
        if (!data || typeof data !== "object") return;
        if (data.type === "ROOM_FULL") {
          setNetworkStatus("Room is full (4/4 players).", true);
          if (connectBtn) connectBtn.disabled = false;
        } else if (data.type === "MATCH_IN_PROGRESS") {
          setNetworkStatus("The match has already started. Ask the host to create a new room.", true);
          if (connectBtn) connectBtn.disabled = false;
        } else if (data.type === "ASSIGN_SEAT") {
          assigned = true;
          mode = "guest";
          mySeat = Number(data.seat);
          roomCode = data.roomCode || inputCode;
          if (roomPill) {
            roomPill.textContent = `ROOM: ${roomCode} (YOU: P${mySeat})`;
            roomPill.classList.remove("hidden");
          }
          if (connectBtn) connectBtn.classList.add("hidden");
          if (msgEl) renderGuestReadyBox(msgEl);
          safeSend(hostConn, { type: "REQUEST_SYNC" });
          startSnapshotRetry();
        } else if (data.type === "LOBBY_UPDATE") {
          const lobbyText = document.getElementById("guest-lobby-summary");
          const readyBtn = document.getElementById("guest-ready-btn");
          if (lobbyText) lobbyText.textContent = data.summary;
          if (readyBtn) {
            readyBtn.textContent = data.isReady ? "✅ Ready! (Waiting for Host)" : "Click to Ready Up";
            readyBtn.classList.toggle("secondary", !!data.isReady);
            readyBtn.classList.toggle("primary", !data.isReady);
          }
        } else if (data.type === "INCOMING_TRADE") {
          showIncomingTradePrompt(data.proposerId, data.partnerId, data.giveRes, data.getRes);
        } else if (data.type === "SYNC_STATE") {
          mode = "guest";
          stopSnapshotRetry();
          applySyncedState(data.payload);
          safeSend(hostConn, { type: "SYNC_ACK", revision: data.payload?.revision ?? 0 });
        }
      });
      hostConn.on("close", () => {
        stopSnapshotRetry();
        setNetworkStatus("Disconnected from host. Return to the lobby and reconnect.", true);
      });
      hostConn.on("error", (error) => {
        console.error("Host connection error:", error);
        if (!assigned && connectBtn) connectBtn.disabled = false;
        setNetworkStatus("Connection to host failed. Check the network and retry.", true);
      });
    });
  }

  function startSnapshotRetry() {
    stopSnapshotRetry();
    let attempts = 0;
    snapshotRetryTimer = setInterval(() => {
      if (mode !== "guest" || !hostConn?.open || lastAppliedRevision >= 0) {
        stopSnapshotRetry();
        return;
      }
      attempts += 1;
      safeSend(hostConn, { type: "REQUEST_SYNC" });
      if (attempts >= 12) {
        setNetworkStatus("Connected, but no game snapshot arrived. Ask the host to sync or restart the room.", true);
        stopSnapshotRetry();
      }
    }, 1500);
  }

  function stopSnapshotRetry() {
    if (snapshotRetryTimer) clearInterval(snapshotRetryTimer);
    snapshotRetryTimer = null;
  }

  function renderGuestReadyBox(container) {
    container.innerHTML = `
      <div style="margin-top:8px;padding:10px;background:rgba(224,179,84,0.12);border:1px solid var(--gold-accent);border-radius:8px;">
        <div style="font-weight:900;color:var(--gold-accent);margin-bottom:4px;">Seated as Player ${mySeat}</div>
        <div id="guest-lobby-summary" style="font-size:0.75rem;color:#d6c3a5;margin-bottom:8px;">Connected. Waiting for lobby status...</div>
        <button class="btn primary" id="guest-ready-btn" style="width:100%;padding:10px;">Click to Ready Up</button>
      </div>`;
    document.getElementById("guest-ready-btn")?.addEventListener("click", () => {
      if (safeSend(hostConn, { type: "TOGGLE_READY", seat: mySeat })) {
        const button = document.getElementById("guest-ready-btn");
        if (button) button.textContent = "Ready status sent...";
      }
    });
  }

  function routePlayerTradeOffer(proposerId, partnerId, giveRes, getRes) {
    if (mode === "guest") {
      safeSend(hostConn, { type: "TRADE_OFFER", proposerId, partnerId, giveRes, getRes });
      return;
    }
    const proposer = state.players[proposerId];
    const partner = state.players[partnerId];
    if (!proposer || !partner || proposerId !== state.currentPlayer || proposerId === partnerId || !RESOURCE_TYPES.includes(giveRes) || !RESOURCE_TYPES.includes(getRes) || giveRes === getRes || proposer.res[giveRes] < 1 || state.phase !== "MAIN") return;
    if (partner.isAI) {
      const accepts = partner.res[getRes] >= 2 && partner.res[giveRes] <= 1;
      if (accepts) {
        proposer.res[giveRes] -= 1;
        proposer.res[getRes] += 1;
        partner.res[getRes] -= 1;
        partner.res[giveRes] += 1;
        statusLog.textContent = `${partner.name} accepted! Swapped 1 ${giveRes} for 1 ${getRes}.`;
      } else statusLog.textContent = `${partner.name} declined ${proposer.name}'s trade offer.`;
      updateUI();
      broadcastState();
      return;
    }
    const tradeId = `${proposerId}:${partnerId}:${Date.now()}`;
    pendingTrades.set(tradeId, { proposerId, partnerId, giveRes, getRes });
    if (partnerId === 1) showIncomingTradePrompt(proposerId, partnerId, giveRes, getRes);
    else {
      const conn = guestConns.get(partnerId);
      if (!safeSend(conn, { type: "INCOMING_TRADE", tradeId, proposerId, partnerId, giveRes, getRes })) {
        pendingTrades.delete(tradeId);
        statusLog.textContent = "That player is no longer connected.";
      }
    }
  }

  function sendGuestTradeDecision(accepted, proposerId, partnerId, giveRes, getRes) {
    if (mode === "guest") safeSend(hostConn, { type: "TRADE_DECISION", accepted, proposerId, partnerId, giveRes, getRes });
  }

  function buildSnapshot(viewerSeat = null) {
    try {
      const publicState = JSON.parse(JSON.stringify(state));
      // Resource types and development cards are private. Keep only opponents' card counts visible.
      if (viewerSeat !== null) {
        for (let seat = 1; seat <= 4; seat++) {
          if (seat === viewerSeat) continue;
          const player = publicState.players[seat];
          if (!player) continue;
          player.hiddenResourceCount = RESOURCE_TYPES.reduce((sum, resource) => sum + (player.res?.[resource] || 0), 0);
          player.res = { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 };
          player.hiddenDevCount = player.devCards?.length || 0;
          player.devCards = [];
          player.secretVp = 0;
        }
      }
      return {
        state: publicState,
        die1: die1El.textContent,
        die2: die2El.textContent,
        rollText: rollTotalEl.textContent,
        logText: statusLog.textContent,
        revision: ++stateRevision,
        sentAt: Date.now(),
      };
    } catch (error) {
      console.error("Could not serialize COLONIZE state:", error);
      return null;
    }
  }

  function broadcastStateTo(conn) {
    if (mode !== "host") return;
    const seat = [...guestConns.entries()].find(([, connection]) => connection === conn)?.[0] ?? null;
    const payload = buildSnapshot(seat);
    if (payload) safeSend(conn, { type: "SYNC_STATE", payload });
  }

  function broadcastState() {
    if (mode !== "host" || guestConns.size === 0) return;
    guestConns.forEach((conn, seat) => {
      const payload = buildSnapshot(seat);
      if (payload) safeSend(conn, { type: "SYNC_STATE", payload });
    });
  }

  function scheduleHostSync(delay = 60) {
    if (mode !== "host") return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      enforceSeatIsolation();
      broadcastState();
    }, delay);
  }

  function applySyncedState(payload) {
    if (!payload || !payload.state || !payload.state.players || !payload.state.hexes) return;
    const revision = Number.isFinite(payload.revision) ? payload.revision : 0;
    if (revision < lastAppliedRevision) return;
    lastAppliedRevision = revision;
    window.__colonizeRevision = revision;
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, payload.state);
    die1El.textContent = payload.die1 ?? "-";
    die2El.textContent = payload.die2 ?? "-";
    rollTotalEl.textContent = payload.rollText ?? "Roll";
    statusLog.textContent = payload.logText ?? "";
    updateUI();
    renderBoard();
    enforceSeatIsolation();
    ViewportScaler.fit();
    // Do not dismiss local trade/dev-card dialogs on routine sync packets.
    // Recreate the terminal result screen only when the host reports a win.
    if (state.phase === "GAME_OVER") {
      let standings = "";
      for (let id = 1; id <= 4; id++) {
        const player = state.players[id];
        standings += `<div class="lobby-row"><span>${player.name}</span><span>${getPlayerTotalVp(player)} VP</span></div>`;
      }
      openModal("🏆 Match Finished", `<p style="font-size:.88rem;color:#f7dc99;">${statusLog.textContent}</p>${standings}<button class="btn primary" onclick="location.reload()" style="margin-top:8px;">Play Again</button>`, false);
    }
  }

  function enforceSeatIsolation() {
    if (mode !== "guest" || state.phase === "LOBBY" || state.phase === "GAME_OVER") return;
    const myPlayer = state.players?.[mySeat];
    if (!myPlayer) return;
    RESOURCE_TYPES.forEach((resource) => {
      const el = document.getElementById(`qty-${resource}`);
      if (el) el.textContent = myPlayer.res[resource];
    });
    const devCount = document.getElementById("dev-count");
    if (devCount) devCount.textContent = myPlayer.devCards.length;
    const isMyTurn = state.currentPlayer === mySeat;
    if (!isMyTurn) {
      const activePlayer = state.players[state.currentPlayer];
      phaseBadge.textContent = `⏳ WAITING FOR ${activePlayer?.name || "PLAYER"}...`;
      [rollBtn, endTurnBtn, btnRoad, btnSettlement, btnCity, btnBuyDev, btnOpenDev, btnOpenTrade, btnPlayerTrade].filter(Boolean).forEach((button) => {
        button.disabled = true;
      });
      document.querySelectorAll(".valid-spot, .robber-target").forEach((el) => {
        el.classList.remove("valid-spot", "robber-target");
        el.style.pointerEvents = "none";
      });
    }
  }

  function handleGuestAction(msg) {
    if (mode !== "host" || Number(msg.seat) !== Number(state.currentPlayer)) return;
    if (msg.action === "ROLL") rollDice();
    else if (msg.action === "END_TURN") endTurn();
    else if (msg.action === "BUILD_MODE" && ["road", "settlement", "city"].includes(msg.mode)) toggleBuildMode(msg.mode);
    else if (msg.action === "BUY_DEV") buyDevCard();
    else if (msg.action === "VERTEX" && Number.isInteger(msg.id) && state.vertices[msg.id]) handleVertexClick(state.vertices[msg.id]);
    else if (msg.action === "EDGE" && Number.isInteger(msg.id) && state.edges[msg.id]) handleEdgeClick(state.edges[msg.id]);
    else if (msg.action === "ROBBER" && Number.isInteger(msg.id) && state.hexes[msg.id]) handleRobberMove(state.hexes[msg.id]);
    else if (msg.action === "BANK_TRADE") window.executeBankTrade(msg.giveRes, msg.getRes, msg.rate);
    else if (msg.action === "PLAY_DEV") playDevCard(msg.idx);
    else if (msg.action === "STEAL") window.executeSteal(msg.victimId);
    else if (msg.action === "YOP") window.pickYearOfPlenty(msg.res, msg.picksLeft);
    else if (msg.action === "MONOPOLY") window.executeMonopoly(msg.res);
    scheduleHostSync(80);
  }

  function sendGuestAction(action, extra = {}) {
    if (mode === "guest" && hostConn?.open) return safeSend(hostConn, { action, seat: mySeat, ...extra });
    return false;
  }

  // Keep guests from running local game logic. Their inputs are requests; only the host mutates state.
  boardCanvas.addEventListener(
    "click",
    (event) => {
      if (mode !== "guest" || state.currentPlayer !== mySeat) return;
      const vertex = event.target.closest(".vertex-slot.valid-spot");
      if (vertex) {
        event.stopImmediatePropagation();
        event.preventDefault();
        sendGuestAction("VERTEX", { id: Number(vertex.dataset.vertexId) });
        return;
      }
      const edge = event.target.closest(".edge-slot.valid-spot");
      if (edge) {
        event.stopImmediatePropagation();
        event.preventDefault();
        sendGuestAction("EDGE", { id: Number(edge.dataset.edgeId) });
        return;
      }
      const hex = event.target.closest(".robber-target");
      if (hex) {
        event.stopImmediatePropagation();
        event.preventDefault();
        sendGuestAction("ROBBER", { id: Number(hex.dataset.hexId) });
      }
    },
    true,
  );

  const originalBankTrade = window.executeBankTrade;
  window.executeBankTrade = function (giveRes, getRes, rate) {
    if (sendGuestAction("BANK_TRADE", { giveRes, getRes, rate })) {
      modalBackdrop.classList.add("hidden");
      return;
    }
    originalBankTrade(giveRes, getRes, rate);
    broadcastState();
  };
  const originalPlayDev = window.playDevCard;
  window.playDevCard = function (idx) {
    if (sendGuestAction("PLAY_DEV", { idx })) {
      modalBackdrop.classList.add("hidden");
      return;
    }
    originalPlayDev(idx);
    broadcastState();
  };
  const originalSteal = window.executeSteal;
  window.executeSteal = function (victimId) {
    if (sendGuestAction("STEAL", { victimId })) {
      modalBackdrop.classList.add("hidden");
      return;
    }
    originalSteal(victimId);
    broadcastState();
  };
  const originalYOP = window.pickYearOfPlenty;
  window.pickYearOfPlenty = function (res, picksLeft) {
    if (sendGuestAction("YOP", { res, picksLeft })) {
      if (picksLeft <= 1) modalBackdrop.classList.add("hidden");
      return;
    }
    originalYOP(res, picksLeft);
    broadcastState();
  };
  const originalMonopoly = window.executeMonopoly;
  window.executeMonopoly = function (res) {
    if (sendGuestAction("MONOPOLY", { res })) {
      modalBackdrop.classList.add("hidden");
      return;
    }
    originalMonopoly(res);
    broadcastState();
  };

  tabOffline?.addEventListener("click", () => setTab("offline"));
  tabHost?.addEventListener("click", () => setTab("host"));
  tabJoin?.addEventListener("click", () => setTab("join"));
  document.getElementById("connect-room-btn")?.addEventListener("click", joinRoom);
  roomPill?.addEventListener("click", () => {
    if (roomCode && navigator.clipboard?.writeText) navigator.clipboard.writeText(roomCode).catch(() => {});
  });

  rollBtn.addEventListener(
    "click",
    (event) => {
      if (sendGuestAction("ROLL")) event.stopImmediatePropagation();
      else
        setTimeout(() => {
          enforceSeatIsolation();
          broadcastState();
        }, 100);
    },
    true,
  );
  endTurnBtn.addEventListener(
    "click",
    (event) => {
      if (sendGuestAction("END_TURN")) event.stopImmediatePropagation();
      else
        setTimeout(() => {
          enforceSeatIsolation();
          broadcastState();
        }, 100);
    },
    true,
  );
  btnRoad.addEventListener(
    "click",
    (event) => {
      if (sendGuestAction("BUILD_MODE", { mode: "road" })) event.stopImmediatePropagation();
      else
        setTimeout(() => {
          enforceSeatIsolation();
          broadcastState();
        }, 100);
    },
    true,
  );
  btnSettlement.addEventListener(
    "click",
    (event) => {
      if (sendGuestAction("BUILD_MODE", { mode: "settlement" })) event.stopImmediatePropagation();
      else
        setTimeout(() => {
          enforceSeatIsolation();
          broadcastState();
        }, 100);
    },
    true,
  );
  btnCity.addEventListener(
    "click",
    (event) => {
      if (sendGuestAction("BUILD_MODE", { mode: "city" })) event.stopImmediatePropagation();
      else
        setTimeout(() => {
          enforceSeatIsolation();
          broadcastState();
        }, 100);
    },
    true,
  );
  btnBuyDev.addEventListener(
    "click",
    (event) => {
      if (sendGuestAction("BUY_DEV")) event.stopImmediatePropagation();
      else
        setTimeout(() => {
          enforceSeatIsolation();
          broadcastState();
        }, 100);
    },
    true,
  );

  // Periodic snapshots recover from missed UI events and keep every connected device aligned.
  heartbeatTimer = setInterval(() => {
    if (mode === "host" && state.phase !== "LOBBY") broadcastState();
    else if (mode === "guest" && hostConn?.open) safeSend(hostConn, { type: "PONG", seat: mySeat, at: Date.now() });
  }, 2500);

  const boardObserver = new MutationObserver(() => {
    ViewportScaler.fit();
    if (mode === "host" && state.phase !== "LOBBY") scheduleHostSync(80);
    if (mode === "guest") enforceSeatIsolation();
  });
  boardObserver.observe(boardCanvas, { childList: true, subtree: true });
  setTimeout(ViewportScaler.fit, 100);

  return {
    getMode: () => mode,
    getMySeat: () => mySeat,
    isSeatConnected: (seat) => guestConns.has(seat),
    syncNow: () => {
      if (mode === "host") {
        enforceSeatIsolation();
        broadcastState();
      }
    },
    scheduleSync: scheduleHostSync,
    routePlayerTradeOffer,
    sendGuestTradeDecision,
  };
})();

/* ==========================================================================
   WIRE ALL EVENT LISTENERS & INITIALIZE BOARD
   ========================================================================== */

document.getElementById("start-match-btn")?.addEventListener("click", () => {
  const labels = new Array("", "P1 (Red)", "P2 (Blue)", "P3 (Orange)", "P4 (White)");
  const isHostOnline = OnlineNet.getMode() === "host";
  for (let id = 1; id <= 4; id++) {
    const seatControl = document.getElementById(`seat-${id}`);
    let isAI = seatControl ? seatControl.value === "ai" : id !== 1;
    if (isHostOnline && id > 1 && !OnlineNet.isSeatConnected(id)) {
      isAI = true;
    }
    state.players[id] = createPlayer(id, isAI ? `${labels[id]} [AI]` : labels[id], isAI);
  }
  state.phase = "SETUP_SETTLEMENT";
  modalBackdrop.classList.add("hidden");
  statusLog.textContent = `${state.players[1].name}: Place your first Settlement.`;
  SoundFX.build();
  TurnClock.start();
  updateUI();
  renderBoard();
  OnlineNet.syncNow();
  scheduleAITurn();
});

document.getElementById("mute-btn")?.addEventListener("click", (e) => {
  const isMuted = SoundFX.toggleMute();
  e.currentTarget.textContent = isMuted ? "🔇" : "🔊";
  e.currentTarget.classList.toggle("muted", isMuted);
});

rollBtn.addEventListener("click", () => {
  rollDice();
  SoundFX.dice();
  setTimeout(() => {
    if (state.phase === "MOVE_ROBBER") SoundFX.robber();
    else if (statusLog.textContent.startsWith("Produced:")) SoundFX.resource();
  }, 60);
});

endTurnBtn.addEventListener("click", endTurn);
btnRoad.addEventListener("click", () => toggleBuildMode("road"));
btnSettlement.addEventListener("click", () => toggleBuildMode("settlement"));
btnCity.addEventListener("click", () => toggleBuildMode("city"));
btnBuyDev.addEventListener("click", buyDevCard);
btnOpenDev.addEventListener("click", openDevModal);
btnOpenTrade.addEventListener("click", openTradeModal);
btnPlayerTrade.addEventListener("click", openPlayerTradeModal);
modalClose.addEventListener("click", closeModal);

boardCanvas.addEventListener("click", (e) => {
  if (e.target.classList.contains("valid-spot")) SoundFX.build();
  else if (e.target.closest(".robber-target")) SoundFX.robber();
});

document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.id !== "roll-btn") SoundFX.click();
  });
});

const victoryObserver = new MutationObserver(() => {
  if (state.phase === "GAME_OVER") SoundFX.victory();
});
victoryObserver.observe(phaseBadge, { childList: true });

initBoardGeometry();
updateUI();
renderBoard();
