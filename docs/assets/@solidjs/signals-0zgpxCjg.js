//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/error.js
var NotReadyError = class extends Error {
	source;
	constructor(r) {
		const o = Error;
		const t = o.stackTraceLimit;
		if (t !== void 0) o.stackTraceLimit = 0;
		super();
		if (t !== void 0) o.stackTraceLimit = t;
		this.source = r;
	}
};
var StatusError = class extends Error {
	source;
	constructor(r, o) {
		super(o instanceof Error ? o.message : String(o), { cause: o });
		this.source = r;
	}
};
function unwrapStatusError(r) {
	return r instanceof StatusError ? r.cause : r;
}
var NoOwnerError = class extends Error {
	constructor() {
		super("");
	}
};
var ContextNotFoundError = class extends Error {
	constructor() {
		super("");
	}
};

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/constants.js
var REACTIVE_MANUAL_WRITE = 1024;
var REACTIVE_REASK = 2048;
var REACTIVE_MISSED_WAKE = 4096;
var CONFIG_HAS_LANE = 1024;
var CONFIG_CHILD_COMPANIONS = 2048;
var CONFIG_FW_CHILDREN = 4096;
var CONFIG_AUTHORITATIVE_READ = 8192;
var CONFIG_AUTHORITATIVE_OBSERVED = 16384;
var CONFIG_DIRECT_COMMIT = 32768;
var CONFIG_FRESH_READ = 65536;
var CONFIG_HELD_TRUTH = 1 << 17;
var CONFIG_SLOT_NODE = 1 << 18;
var CONFIG_OVERRIDE_SUPERSEDED = 1 << 19;
var CONFIG_INPUTS_PUBLISHED = 1 << 21;
var NOT_PENDING = {};
var NO_SNAPSHOT = {};
var OVERRIDE_UNDEFINED = {};
function unwrapOverride(E) {
	return E === OVERRIDE_UNDEFINED ? void 0 : E;
}
var SUPPORTS_PROXY = typeof Proxy === "function";
var defaultContext = {};
var $REFRESH = Symbol("refresh");

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/lanes.js
var activeLanes = /* @__PURE__ */ new Set();
function findLane(n) {
	while (n.rn) n = n.rn;
	return n;
}
function mergeLanes(n, e) {
	n = findLane(n);
	e = findLane(e);
	if (n === e) return n;
	e.rn = n;
	for (const i of e.he) n.he.add(i);
	e.he.clear();
	n.tn[0].push(...e.tn[0]);
	n.tn[1].push(...e.tn[1]);
	e.tn[0].length = 0;
	e.tn[1].length = 0;
	return n;
}
function resolveLane(n) {
	const e = n.o?.Oe;
	if (!e) return void 0;
	const i = findLane(e);
	if (activeLanes.has(i)) return i;
	if (n.o !== null) n.o.Oe = void 0;
}
function resolveTransition(n) {
	if (hasActiveOverride(n) && n.o?.Ot) {
		const e = ext(n).Ot = currentTransition(n.o?.Ot);
		if (e.ft !== true) return e;
		if (n.o !== null) n.o.Ot = null;
	}
	return resolveLane(n)?.ge ?? n.ge;
}
function hasActiveOverride(n) {
	const e = n.o;
	return e !== null && e.be !== void 0 && e.be !== NOT_PENDING;
}
function assignOrMergeLane(n, e) {
	const i = findLane(e);
	const t = n.o?.Oe;
	if (t) {
		if (t.rn) {
			ext(n).Oe = e;
			n.T |= CONFIG_HAS_LANE;
			return;
		}
		const r = findLane(t);
		if (activeLanes.has(r)) {
			if (r !== i && !hasActiveOverride(n)) {
				if (i.an && findLane(i.an) === r) {
					ext(n).Oe = e;
					n.T |= CONFIG_HAS_LANE;
				} else if (r.an && findLane(r.an) === i);
				else mergeLanes(i, r);
			}
			return;
		}
	}
	ext(n).Oe = e;
	n.T |= CONFIG_HAS_LANE;
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/scheduler.js
var transitions = /* @__PURE__ */ new Set();
var dirtyQueue = {
	eE: new Array(2e3).fill(void 0),
	tE: false,
	Ke: 0,
	EE: 0
};
var zombieQueue = {
	eE: new Array(2e3).fill(void 0),
	tE: false,
	Ke: 0,
	EE: 0
};
function cancelZombieRecompute(e) {
	if (e.ie & 16) e.ie &= -12;
	else {
		deleteFromHeap(e, zombieQueue);
		e.ie &= -4;
	}
}
var clock = 0;
var activeTransition = null;
var scheduled = false;
var halted = false;
var haltNotified = false;
var syncDepth = 0;
var projectionWriteActive = false;
var actionStepDepth = 0;
var transientStoreNodes = /* @__PURE__ */ new Set();
function canUseSimpleSyncFlush(e) {
	const t = e.m;
	return transitions.size === 0 && activeLanes.size === 0 && e.Xt.length === 0 && t.it.length === 0 && t.A.length === 0 && t.En.size === 0 && transientStoreNodes.size === 0;
}
function sweepTransientStoreNodes() {
	if (transientStoreNodes.size === 0) return;
	for (const e of transientStoreNodes) {
		if (e.u !== null) {
			transientStoreNodes.delete(e);
			continue;
		}
		if (e.Ge !== NOT_PENDING) continue;
		if (e.o?.be !== void 0 && e.o?.be !== NOT_PENDING) continue;
		if (e.o?.t) continue;
		transientStoreNodes.delete(e);
		if (e.T & 262144) slotUnobservedHook(e);
		else e.o?.Ct?.();
	}
}
function createBatch() {
	return {
		_e: clock,
		$t: [],
		Re: /* @__PURE__ */ new Map(),
		it: [],
		A: [],
		En: /* @__PURE__ */ new Set(),
		ue: [],
		ei: {
			ti: [[], []],
			Xt: []
		},
		ft: false,
		lt: /* @__PURE__ */ new Set(),
		Et: null
	};
}
function mergeTransitionState(e, t) {
	t.ft = e;
	e.ue.push(...t.ue);
	for (const i of activeLanes) if (i.ge === t) i.ge = e;
	if (t.it.length) {
		e.it.push(...t.it);
		t.it.length = 0;
	}
	if (t.A.length) {
		e.A.push(...t.A);
		t.A.length = 0;
	}
	for (const i of t.En) e.En.add(i);
	for (const [i, n] of t.Re) {
		let t = e.Re.get(i);
		if (!t) e.Re.set(i, t = /* @__PURE__ */ new Set());
		for (const e of n) t.add(e);
	}
	for (const i of t.lt) e.lt.add(i);
	if (t.Et) (e.Et ??= []).push(...t.Et);
}
function schedule() {
	if (halted) {
		notifyHalted();
		return;
	}
	if (scheduled) return;
	scheduled = true;
	if (!syncDepth && !globalQueue.sn && !projectionWriteActive) queueMicrotask(flush);
}
function haltReactivity(e) {
	if (halted) return;
	halted = true;
	let t = "[REACTIVITY_HALTED]";
	const i = e !== void 0 && globalThis.reportError;
	i || e === void 0 ? console.error(t) : console.error(t, e);
	i && i(e);
}
function notifyHalted() {
	if (haltNotified) return;
	haltNotified = true;
	console.error("[REACTIVITY_HALTED]");
}
var queueRunToken = 0;
var Queue = class {
	qe = null;
	ti = [[], []];
	Xt = [];
	ii = 0;
	created = clock;
	addChild(e) {
		this.Xt.push(e);
		e.qe = this;
	}
	removeChild(e) {
		const t = this.Xt.indexOf(e);
		if (t >= 0) {
			this.Xt.splice(t, 1);
			e.qe = null;
		}
	}
	notify(e, t, i, n) {
		if (this.qe) return this.qe.notify(e, t, i, n);
		return false;
	}
	run(e) {
		if (this.ti[e - 1].length) {
			const t = this.ti[e - 1];
			this.ti[e - 1] = [];
			runQueue(t, e);
		}
		const t = this.Xt;
		const i = ++queueRunToken;
		for (let n = 0; n < t.length;) {
			const r = t[n];
			if (r.ii !== i) {
				r.ii = i;
				r.run?.(e);
				if (t[n] !== r) {
					n = 0;
					continue;
				}
			}
			n++;
		}
	}
	enqueue(e, t) {
		if (e) {
			if (currentOptimisticLane) findLane(currentOptimisticLane).tn[e - 1].push(t);
			else this.ti[e - 1].push(t);
		}
		schedule();
	}
	stashQueues(e) {
		e.ti[0].push(...this.ti[0]);
		e.ti[1].push(...this.ti[1]);
		this.ti = [[], []];
		for (let t = 0; t < this.Xt.length; t++) {
			let i = this.Xt[t];
			let n = e.Xt[t];
			if (!n) {
				n = {
					ti: [[], []],
					Xt: []
				};
				e.Xt[t] = n;
			}
			i.stashQueues(n);
		}
	}
	restoreQueues(e) {
		this.ti[0].push(...e.ti[0]);
		this.ti[1].push(...e.ti[1]);
		for (let t = 0; t < e.Xt.length; t++) {
			const i = e.Xt[t];
			let n = this.Xt[t];
			if (n) n.restoreQueues(i);
		}
	}
};
var GlobalQueue = class GlobalQueue extends Queue {
	sn = false;
	m = createBatch();
	static Fe;
	static We;
	static ct;
	static ni = null;
	static p = null;
	static G = null;
	static M = null;
	static N = null;
	static kt = null;
	static Lt = null;
	static pe = null;
	static Ne = null;
	static ke = null;
	static un = null;
	static wt = null;
	static Wt = null;
	static jt = null;
	static st = null;
	static k = null;
	static ri = null;
	static si = null;
	static Bt = null;
	static fn = null;
	static cn = null;
	static dn = null;
	static In = null;
	static ln = null;
	static Zt = null;
	static qt = null;
	static Mt = null;
	static Kt = null;
	static nt = null;
	static ot = null;
	static Qt = null;
	static ut = null;
	static ye = null;
	static Yt = null;
	static zt = null;
	static Nn = null;
	flush() {
		if (this.sn) return;
		if (activeTransition === null && dirtyQueue.EE < dirtyQueue.Ke && this.ti[0].length === 0 && this.ti[1].length === 0 && this.Xt.length === 0 && canUseSimpleSyncFlush(this)) {
			this.sn = true;
			try {
				sweepDormant();
				commitPendingNodes();
			} finally {
				this.sn = false;
			}
			clock++;
			scheduled = dirtyQueue.EE >= dirtyQueue.Ke || this.ti[0].length !== 0 || this.ti[1].length !== 0 || this.m.$t.length !== 0;
			return;
		}
		this.sn = true;
		try {
			sweepDormant();
			runHeap(dirtyQueue, GlobalQueue.Fe);
			if (activeTransition) {
				if (!transitionComplete(activeTransition)) {
					const e = activeTransition;
					runHeap(zombieQueue, this.m === e ? cancelZombieRecompute : GlobalQueue.Fe);
					if (this.m === e) currentBatch = this.m = createBatch();
					if (activeLanes.size) {
						GlobalQueue.In(1);
						GlobalQueue.In(2);
					}
					this.stashQueues(e.ei);
					clock++;
					scheduled = dirtyQueue.EE >= dirtyQueue.Ke || this.m.$t.length > 0;
					reassignPendingTransition(e.$t);
					activeTransition = null;
					finalizePureQueue(null, true);
					return;
				}
				const t = activeTransition;
				const i = this.m;
				i !== t && i.$t.push(...t.$t);
				this.restoreQueues(t.ei);
				transitions.delete(t);
				activeTransition = null;
				reassignPendingTransition(i.$t);
				finalizePureQueue(t);
				if (i === t) {
					const e = createBatch();
					e.$t = i.$t;
					e.it = i.it;
					e.A = i.A;
					e.En = i.En;
					currentBatch = this.m = e;
				}
			} else if (canUseSimpleSyncFlush(this)) {
				commitPendingNodes();
				if (dirtyQueue.EE >= dirtyQueue.Ke) {
					runHeap(dirtyQueue, GlobalQueue.Fe);
					commitPendingNodes();
				}
			} else {
				if (transitions.size) runHeap(zombieQueue, GlobalQueue.Fe);
				finalizePureQueue();
			}
			clock++;
			scheduled = dirtyQueue.EE >= dirtyQueue.Ke || activeTransition !== null;
			activeLanes.size && GlobalQueue.In(1);
			this.run(1);
			activeLanes.size && GlobalQueue.In(2);
			this.run(2);
		} finally {
			this.sn = false;
		}
	}
	notify(e, t, i, n) {
		if (t & 1) {
			if (i & 1) {
				const t = n ?? e.o?._;
				if (t?.l) return true;
				if (t) {
					if (!activeTransition && !e.ge && currentBatch.$t.length) this.initTransition();
					if (activeTransition) {
						const i = t.source;
						let n = activeTransition.Re.get(i);
						if (!n) activeTransition.Re.set(i, n = /* @__PURE__ */ new Set());
						const r = n.size;
						n.add(e);
						if (n.size !== r) {
							schedule();
							GlobalQueue.si?.(activeTransition);
						}
					}
				}
			}
			return true;
		}
		return false;
	}
	initTransition(e) {
		if (e) {
			e = currentTransition(e);
			if (e.ft === true || e === activeTransition) return;
		}
		if (!e && activeTransition && activeTransition._e === clock) return;
		if (!activeTransition) activeTransition = e ?? createBatch();
		else if (e) {
			const t = activeTransition;
			mergeTransitionState(e, t);
			this.restoreQueues(t.ei);
			transitions.delete(t);
			activeTransition = e;
		}
		transitions.add(activeTransition);
		activeTransition._e = clock;
		const t = this.m;
		if (t !== activeTransition) {
			for (let e = 0; e < t.$t.length; e++) {
				const i = t.$t[e];
				i.ge = activeTransition;
				activeTransition.$t.push(i);
			}
			for (let e = 0; e < t.it.length; e++) {
				const i = t.it[e];
				i.ge = activeTransition;
				activeTransition.it.push(i);
			}
			if (t.A.length) activeTransition.A.push(...t.A);
			for (const e of t.En) activeTransition.En.add(e);
			if (t.lt.size) {
				for (const e of t.lt) activeTransition.lt.add(e);
				t.lt.clear();
			}
			currentBatch = this.m = activeTransition;
		}
		for (const e of activeLanes) if (!e.ge) e.ge = activeTransition;
		schedule();
	}
};
function queuePendingNode(e) {
	currentBatch.$t.push(e);
}
var reaskArmed = false;
var notifyEpoch = 0;
function bumpNotifyEpoch() {
	notifyEpoch++;
}
var origin = 0;
function setOrigin(e) {
	const t = origin;
	origin = e;
	return t;
}
function insertSubs(e, t = false) {
	e.At = notifyEpoch;
	const i = e.T;
	const n = (i & 1024 ? e.o?.Oe : void 0) || currentOptimisticLane;
	const r = (i & 512) !== 0 && e.o?.ze !== void 0;
	const s = reaskArmed;
	for (let i = e.u; i !== null; i = i.Te) {
		const e = i.Ie;
		if (s) e.ie &= ~REACTIVE_REASK;
		if (e.ie & 4 && i.yt === e.tt && i !== e.et) e.ie |= REACTIVE_MISSED_WAKE;
		if (r && e.T & 8) {
			e.ie |= 256;
			continue;
		}
		if (t && n) {
			e.ie |= 128;
			assignOrMergeLane(e, n);
		} else if (t) {
			e.ie |= 128;
			if (e.o) e.o.Oe = void 0;
		}
		enqueueSub(e);
	}
}
function commitPendingNode(e) {
	const t = e;
	if (!t.oe) {
		if (e.Ge !== NOT_PENDING) {
			e.me = e.Ge;
			e.Ge = NOT_PENDING;
		}
		if (e.T & 256) GlobalQueue.un(e);
		return;
	}
	if (e.Ge !== NOT_PENDING) {
		e.me = e.Ge;
		e.Ge = NOT_PENDING;
		if (e.Ce && e.Ce !== 3) e.He = true;
		if (e.o) e.o.Ue = false;
	}
	t.Ae = false;
	t.ie &= ~REACTIVE_MANUAL_WRITE;
	if (!(t.S & 1)) t.S &= ~4;
	else e.T |= CONFIG_INPUTS_PUBLISHED;
	if (t.o != null && (t.o.Xe !== null || t.o.Je !== null)) GlobalQueue.We(t, false, true);
	if (e.T & 256) GlobalQueue.un(e);
}
var storeCommitHook = null;
var heldRevealed = [];
function commitPendingNodes() {
	const e = currentBatch.$t;
	for (let t = 0; t < e.length; t++) {
		const i = e[t];
		commitPendingNode(i);
		i.ge = null;
		if (i.T & 131072) {
			i.T &= ~CONFIG_HELD_TRUTH;
			heldRevealed.push(i);
		}
	}
	e.length = 0;
	storeCommitHook?.();
}
function finalizePureQueue(e = null, t = false) {
	const i = currentBatch;
	const n = !t;
	if (n) commitPendingNodes();
	if (!t && globalQueue.Xt.length) checkBoundaryChildren(globalQueue);
	const r = e?.Et;
	const s = n && (e ?? i).it.length !== 0;
	if (r && !s) {
		for (const e of r) if (!(e.ie & 64)) enqueueSub(e);
	}
	const o = dirtyQueue.EE >= dirtyQueue.Ke;
	if (o) runHeap(dirtyQueue, GlobalQueue.Fe);
	if (n) {
		if (currentBatch !== i) {
			if (e === null || e === i) return;
		} else if (o) commitPendingNodes();
		const t = e ?? i;
		if (t.it.length) GlobalQueue.fn(t.it);
		if (r && s) {
			for (const e of r) if (!(e.ie & 64)) enqueueSub(e);
			schedule();
		}
		if (t.lt.size) {
			for (const e of t.lt) {
				if (e.ie & 64) continue;
				enqueueSub(e);
			}
			t.lt.clear();
			schedule();
		}
		if (t.A.length) {
			GlobalQueue.G(t.A);
			if (globalQueue.Xt.length) checkBoundaryChildren(globalQueue);
		}
		if (t.En.size) GlobalQueue.ni(t.En, e);
		if (heldRevealed.length !== 0) {
			while (heldRevealed.length) insertSubs(heldRevealed.pop());
			if (dirtyQueue.EE >= dirtyQueue.Ke) {
				runHeap(dirtyQueue, GlobalQueue.Fe);
				commitPendingNodes();
			}
		}
		sweepTransientStoreNodes();
		if (activeLanes.size) GlobalQueue.dn(e);
	}
}
function checkBoundaryChildren(e) {
	for (const t of e.Xt) {
		t.se?.();
		checkBoundaryChildren(t);
	}
}
function reassignPendingTransition(e) {
	for (let t = 0; t < e.length; t++) e[t].ge = activeTransition;
}
var globalQueue = new GlobalQueue();
var currentBatch = globalQueue.m;
function flush(e) {
	if (actionStepDepth > 0) return e ? e() : void 0;
	if (e) {
		syncDepth++;
		try {
			return e();
		} finally {
			try {
				flush();
			} finally {
				syncDepth--;
			}
		}
	}
	if (globalQueue.sn) return;
	if (halted) return;
	while (scheduled || activeTransition) globalQueue.flush();
	origin = 0;
}
function runQueue(e, t) {
	for (let i = 0; i < e.length; i++) e[i](t);
}
function reporterBlocksSource(e, t) {
	if (e.ie & (32 | 64)) return false;
	if (e.o?.le?.has(t)) return true;
	for (let i = e.fe; i; i = i.ae) {
		let e = i.Se;
		while (e) {
			if (e === t || e.ce === t) return true;
			e = e.o?.Gt;
		}
	}
	return !!(e.S & 1 && e.o?._ instanceof NotReadyError && e.o?._.source === t);
}
function transitionComplete(e) {
	if (e.ft) return true;
	if (e.ue.length) return false;
	let t = true;
	for (const [i, n] of e.Re) {
		let r = false;
		for (const e of n) {
			if (reporterBlocksSource(e, i)) {
				r = true;
				break;
			}
			n.delete(e);
		}
		if (!r) e.Re.delete(i);
		else if (i.S & 1 && i.o?._?.source === i) {
			t = false;
			break;
		}
	}
	if (t && GlobalQueue.cn?.(e)) t = false;
	t && (e.ft = true);
	return t;
}
function currentTransition(e) {
	while (e.ft && typeof e.ft === "object") e = e.ft;
	return e;
}
function waitingTransition(e) {
	for (const t of transitions) if (t.Re.has(e)) return t;
	return null;
}
function runInTransition(e, t) {
	const i = activeTransition;
	try {
		activeTransition = currentTransition(e);
		return t();
	} finally {
		activeTransition = i;
	}
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/heap.js
function queueFor(e) {
	return e.ie & 32 ? zombieQueue : dirtyQueue;
}
function enqueueSub(e) {
	const E = queueFor(e);
	if (E.Ke > e.Be) E.Ke = e.Be;
	insertIntoHeap(e, E);
}
function actualInsertIntoHeap(e, E) {
	const t = (e.qe?.gt ? e.qe.bt?.Be : e.qe?.Be) ?? -1;
	if (t >= e.Be) e.Be = t + 1;
	const n = e.Be;
	const I = E.eE[n];
	if (I === void 0) E.eE[n] = e;
	else {
		const E = I.Tt;
		E.Nt = e;
		e.Tt = E;
		I.Tt = e;
	}
	if (n > E.EE) E.EE = n;
}
function insertIntoHeap(e, E) {
	let t = e.ie;
	if (t & (8 | 4 | 1024)) return;
	if (t & 1) e.ie = t & -4 | 2 | 8;
	else {
		e.ie = t | 8;
		if (E.tE) markNode(e);
	}
	if (!(t & 16)) actualInsertIntoHeap(e, E);
}
function insertIntoHeapHeight(e, E) {
	let t = e.ie;
	if (t & (8 | 4 | 16 | 1024)) return;
	e.ie = t | 16;
	actualInsertIntoHeap(e, E);
}
function deleteFromHeap(e, E) {
	const t = e.ie;
	if (!(t & (8 | 16))) return;
	e.ie = t & -25;
	const n = e.Be;
	if (e.Tt === e) E.eE[n] = void 0;
	else {
		const t = e.Nt;
		const I = E.eE[n];
		const o = t ?? I;
		if (e === I) E.eE[n] = t;
		else e.Tt.Nt = t;
		o.Tt = e.Tt;
	}
	e.Tt = e;
	e.Nt = void 0;
}
function markHeap(e) {
	if (e.tE) return;
	e.tE = true;
	for (let E = 0; E <= e.EE; E++) for (let t = e.eE[E]; t !== void 0; t = t.Nt) if (t.ie & 8) markNode(t);
}
function markNode(e, E = 2) {
	const t = e.ie;
	if ((t & (1 | 2)) >= E) return;
	e.ie = t & -4 | E;
	for (let E = e.u; E !== null; E = E.Te) markNode(E.Ie, 1);
	if (e.T & 4096) for (let E = e.o.i; E !== null; E = E.Ee) for (let e = E.u; e !== null; e = e.Te) markNode(e.Ie, 1);
}
function runHeap(e, E) {
	e.tE = false;
	for (e.Ke = 0; e.Ke <= e.EE; e.Ke++) {
		let t = e.eE[e.Ke];
		while (t !== void 0) {
			if (t.ie & 8) E(t);
			else adjustHeight(t, e);
			t = e.eE[e.Ke];
		}
	}
	e.EE = 0;
}
function adjustHeight(e, E) {
	deleteFromHeap(e, E);
	let t = e.Be;
	for (let E = e.fe; E; E = E.ae) {
		const e = E.Se;
		const n = e.ce || e;
		if (n.oe && n.Be >= t) t = n.Be + 1;
	}
	if (e.Be !== t) {
		e.Be = t;
		for (let E = e.u; E !== null; E = E.Te) insertIntoHeapHeight(E.Ie, queueFor(E.Ie));
	}
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/owner.js
function markDisposal(e) {
	let t = e.Ye;
	while (t) {
		const e = t.ie;
		t.ie = e | 32;
		if (e & (8 | 16)) {
			deleteFromHeap(t, e & 32 ? zombieQueue : dirtyQueue);
			if (e & 8) insertIntoHeap(t, zombieQueue);
			else insertIntoHeapHeight(t, zombieQueue);
		}
		markDisposal(t);
		t = t.Ze;
	}
}
function disposeChildren(e, t = false, n) {
	const i = e.ie;
	if (i & 64) return;
	if (t) {
		e.ie = i | 64;
		const t = e;
		if (t.o?.Le || t.o?.Qe) GlobalQueue.un(t);
	}
	if (t && e.oe && e.o !== null) e.o.Pe = null;
	let o = n ? e.o?.Xe ?? null : e.Ye;
	while (o) {
		const e = o.Ze;
		const t = o;
		t.T &= ~32;
		deleteFromHeap(t, queueFor(t));
		clearDeps(t);
		disposeChildren(o, true);
		o = e;
	}
	if (n) {
		if (e.o !== null) e.o.Xe = null;
	} else {
		e.Ye = null;
		e.$e = 0;
	}
	if (t && !n && !(i & 32) && e.qe !== null && !(e.qe.ie & 64)) {
		const t = e.St;
		const n = e.Ze;
		if (t !== null) t.Ze = n;
		else e.qe.Ye = n;
		if (n !== null) n.St = t;
		e.St = null;
	}
	runDisposal(e, n);
	if (t && e.Ht) {
		const t = e.Ht;
		e.Ht = void 0;
		t();
	}
}
function runDisposal(e, t) {
	let n = t ? e.o?.Je : e.we;
	if (!n) return;
	if (Array.isArray(n)) for (let e = 0; e < n.length; e++) {
		const t = n[e];
		t.call(t);
	}
	else n.call(n);
	if (t) {
		if (e.o !== null) e.o.Je = null;
	} else e.we = null;
}
function childId(e, t) {
	let n = e;
	while (n.T & 4 && n.qe) n = n.qe;
	if (n.id != null) return formatId(n.id, t ? n.$e++ : n.$e);
	throw new Error("");
}
function getNextChildId(e) {
	return childId(e, true);
}
function inheritId(e, t, n) {
	return e?.id ?? (t ? n?.id : n?.id != null ? getNextChildId(n) : void 0);
}
function formatId(e, t) {
	const n = t.toString(36), i = n.length - 1;
	return e + (i ? String.fromCharCode(64 + i) : "") + n;
}
function getOwner() {
	return context;
}
function cleanup(e) {
	if (!context) return e;
	if (!context.we) context.we = e;
	else if (Array.isArray(context.we)) context.we.push(e);
	else context.we = [context.we, e];
	return e;
}
function disposeRootSelf(e = true) {
	disposeChildren(this, e);
}
function createOwner(e) {
	const t = context;
	const n = e?.transparent ?? false;
	const i = {
		id: inheritId(e, n, t),
		T: n ? 4 : 0,
		gt: true,
		bt: t?.gt ? t.bt : t,
		Ye: null,
		Ze: null,
		St: null,
		we: null,
		C: t?.C ?? globalQueue,
		xe: t?.xe || defaultContext,
		$e: 0,
		o: null,
		qe: t,
		dispose: disposeRootSelf
	};
	if (t) {
		const e = t.Ye;
		if (e === null) t.Ye = i;
		else {
			i.Ze = e;
			e.St = i;
			t.Ye = i;
		}
	}
	return i;
}
function createRoot(e, t) {
	const n = createOwner(t);
	return runWithOwner(n, () => e(() => n.dispose()));
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/graph.js
function unlinkSubs(e) {
	const n = e.Se;
	const l = e.ae;
	const o = e.Te;
	const s = e.en;
	if (o !== null) o.en = s;
	else n.dt = s;
	if (s !== null) s.Te = o;
	else {
		n.u = o;
		if (o === null) {
			if (n.T & 262144) slotUnobservedHook(n);
			else n.o?.Ct?.();
			const e = n;
			e.oe && e.T & 32 && !(e.ie & 32) && !(e.S & 1) && unobserved(e);
		}
	}
	return l;
}
function trimStaleDeps(e) {
	const n = e.et;
	let l = n !== null ? n.ae : e.fe;
	if (l !== null) {
		do
			l = unlinkSubs(l);
		while (l !== null);
		if (n !== null) n.ae = null;
		else e.fe = null;
	}
}
function clearDeps(e) {
	let n = e.fe;
	if (!n) return;
	do
		n = unlinkSubs(n);
	while (n !== null);
	e.fe = null;
	e.et = null;
}
function unobserved(e) {
	deleteFromHeap(e, queueFor(e));
	clearDeps(e);
	disposeChildren(e, true);
}
var dormantNodes = /* @__PURE__ */ new Set();
function sweepDormant() {
	if (dormantNodes.size === 0) return;
	for (const e of dormantNodes) if (!e.u && e.T & 32 && !(e.S & 1) && !(e.ie & (64 | 32))) unobserved(e);
	dormantNodes.clear();
}
function link(e, n, l = false) {
	const o = n.et;
	if (o !== null && o.Se === e) {
		o.je &&= l;
		return;
	}
	let s = null;
	const t = n.ie & 4;
	if (t) {
		s = o !== null ? o.ae : n.fe;
		if (s !== null && s.Se === e) {
			s.yt = n.tt;
			n.et = s;
			s.je = l;
			return;
		}
	}
	const r = e.dt;
	if (r !== null && r.Ie === n && (!t || r.yt === n.tt)) {
		if (t) r.je &&= l;
		else r.je = l;
		return;
	}
	const u = n.et = e.dt = {
		Se: e,
		Ie: n,
		ae: s,
		en: r,
		Te: null,
		yt: n.tt,
		je: l
	};
	if (o !== null) o.ae = u;
	else n.fe = u;
	if (r !== null) r.Te = u;
	else e.u = u;
	bumpNotifyEpoch();
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/async.js
function addPendingSource(e, n) {
	if (e.o?.le?.has(n)) return false;
	(ext(e).le ??= /* @__PURE__ */ new Set()).add(n);
	return true;
}
function removePendingSource(e, n) {
	const t = e.o?.le;
	if (!t?.delete(n)) return false;
	if (!t.size) e.o.le = void 0;
	return true;
}
function clearPendingSources(e) {
	if (e.o !== null) e.o.le = void 0;
}
function retryReaches(e, n) {
	for (let t = e.fe; t; t = t.ae) {
		const e = t.Se.ce || t.Se;
		if (e === n || e.o?.le?.has(n)) return true;
	}
	return false;
}
function parkLoadingWindow(e, n) {
	ext(e).de = true;
	if (n.source) addPendingSource(e, n.source);
	if (!(e.S & 2)) setPendingError(e, n.source, n);
}
function setPendingError(e, n, t) {
	if (!n) {
		if (e.o !== null) e.o._ = null;
		return;
	}
	if (t instanceof NotReadyError && t.source === n) {
		ext(e)._ = t;
		return;
	}
	const r = e.o?._;
	if (!(r instanceof NotReadyError) || r.source !== n) ext(e)._ = new NotReadyError(n);
}
function forEachDependent(e, n) {
	for (let t = e.u; t !== null; t = t.Te) n(t.Ie, t);
	for (let t = e.o?.i ?? null; t !== null; t = t.Ee) for (let e = t.u; e !== null; e = e.Te) n(e.Ie, e);
}
function releaseIfSettledUnobserved(e) {
	e.oe && e.T & 32 && !e.u && !(e.ie & 32) && !(e.S & 1) && unobserved(e);
}
function releaseSettledDependents(e) {
	let n;
	const t = /* @__PURE__ */ new Set();
	const visit = (e) => {
		if (t.has(e)) return;
		t.add(e);
		if (!e.u && e.T & 32) (n ??= []).push(e);
		forEachDependent(e, visit);
	};
	forEachDependent(e, visit);
	if (n) for (const e of n) releaseIfSettledUnobserved(e);
}
function settleErroredDependents(e, n) {
	let t = false;
	const r = /* @__PURE__ */ new Set();
	const visit = (e) => {
		if (r.has(e)) return;
		r.add(e);
		if (e.o?._ === n) {
			enqueueSub(e);
			t = true;
		}
		forEachDependent(e, visit);
	};
	forEachDependent(e, visit);
	if (t) schedule();
}
function settlePendingSource(e, n = e) {
	removePendingSource(e, n);
	let t = false;
	let r;
	const o = /* @__PURE__ */ new Set();
	const i = GlobalQueue.Ne;
	const settle = (s) => {
		if (o.has(s)) return;
		if (n !== e && retryReaches(s, n)) return;
		if (!removePendingSource(s, n)) return;
		o.add(s);
		s._e = clock;
		const l = s.o?.le?.values().next().value;
		const u = s.S & 2;
		if (l) {
			if (!u) setPendingError(s, l);
			i?.(s);
		} else {
			s.S &= ~1;
			if (!u) setPendingError(s);
			i?.(s);
			if (s.o?.de) {
				enqueueSub(s);
				t = true;
			}
			if (s.o !== null) s.o.de = false;
			if (!s.u && s.T & 32) (r ??= []).push(s);
		}
		forEachDependent(s, settle);
	};
	forEachDependent(e, settle);
	if (r) for (const e of r) releaseIfSettledUnobserved(e);
	if (t) schedule();
}
function isThenable(e) {
	return e != null && typeof e === "object" && typeof e.then === "function";
}
function releaseFlightTeardown(e) {
	const n = e.o?.De;
	if (n != null) {
		e.o.De = null;
		n();
	}
}
function handleAsync(e, n, t) {
	let r = false;
	let o = false;
	if (typeof n === "object" && n !== null) untrack(() => {
		r = n[Symbol.asyncIterator];
		o = !r && isThenable(n);
	});
	if (!o && !r) {
		if (e.o !== null) e.o.Pe = null;
		e.Ae = false;
		return n;
	}
	ext(e).Pe = n;
	const i = origin;
	let s;
	const settleTransition = () => {
		let n = resolveTransition(e);
		if (e.o?.Oe) n = waitingTransition(e) ?? n;
		if (n && e.S & 4 && !currentTransition(n).Re.has(e)) {
			e.ge = null;
			return;
		}
		globalQueue.initTransition(n);
	};
	const handleError = (t) => {
		if (e.o?.Pe !== n) return;
		let r = t instanceof NotReadyError;
		if (r && e.Ae) {
			if (e.o !== null) e.o.Pe = null;
			parkLoadingWindow(e, t);
			e._e = clock;
			return;
		}
		settleTransition();
		notifyStatus(e, r ? 1 : 2, t);
		if (r) settlePendingSource(e);
		e._e = clock;
		if (!r) releaseSettledDependents(e);
	};
	const asyncWrite = (r, o) => {
		if (e.o?.Pe !== n) return;
		if (e.ie & (2 | 128)) return;
		setOrigin(i);
		settleTransition();
		const s = !!(e.S & 4);
		const l = e.o?.Ue;
		trimStaleDeps(e);
		clearStatus(e);
		if (l) e.o.Ue = true;
		const u = resolveLane(e);
		if (u) u.he.delete(e);
		if (t) {
			try {
				t(r);
			} catch (e) {
				handleError(e);
				return;
			}
			if (s) clearStatus(e, true);
		} else if (e.o?.be !== void 0) {
			if (e.Ge === NOT_PENDING) queuePendingNode(e);
			e.Ge = r;
			GlobalQueue.pe?.(e, r);
			if (!hasActiveOverride(e)) insertSubs(e);
			else GlobalQueue.ye(e, r);
			e._e = clock;
		} else if (u) {
			const n = e.Ce;
			const t = e.me;
			const o = e.ve;
			try {
				if (!n && s || !o || !o(r, t)) {
					e.me = r;
					e._e = clock;
					GlobalQueue.pe?.(e, r);
					insertSubs(e, true);
				}
			} catch (n) {
				notifyStatus(e, 2, n);
			}
		} else try {
			setSignal(e, () => r);
		} catch (n) {
			notifyStatus(e, 2, n);
		}
		if (e.Ge === NOT_PENDING) {
			e.Ae = false;
			if (l) e.o.Ue = false;
		}
		settlePendingSource(e);
		schedule();
		flush();
		o?.();
	};
	const settleAutodispose = () => {
		if (e.T & 32 && !e.u && !(e.S & 1)) {
			unobserved(e);
			return true;
		}
		return false;
	};
	const consumeIterator = (t, r) => {
		const o = t[Symbol.asyncIterator]();
		let i = false;
		let l = false;
		let u = !r;
		const close = () => {
			if (l) return;
			l = true;
			try {
				const e = o.return?.();
				if (isThenable(e)) e.then(void 0, () => {});
			} catch {}
		};
		r ? r(close) : cleanup(close);
		ext(e).De = close;
		const iterateOrRelease = () => {
			if (!settleAutodispose()) iterate();
		};
		const iterate = () => {
			let t, r, f = false, a = false, c = true;
			const S = o.next();
			(isThenable(S) ? S : { then: (e) => void e(S) }).then((r) => {
				if (c && u) {
					t = r;
					f = true;
					if (r.done) l = true;
				} else if (e.o?.Pe !== n) return;
				else if (!r.done) {
					i = true;
					asyncWrite(r.value, iterateOrRelease);
				} else {
					l = true;
					if (i) {
						schedule();
						flush();
					} else asyncWrite(void 0);
					settleAutodispose();
				}
			}, (t) => {
				if (c && u) {
					r = t;
					a = true;
				} else if (e.o?.Pe === n) {
					l = true;
					handleError(t);
					settleAutodispose();
				}
			});
			c = false;
			if (a) {
				l = true;
				handleError(r);
				if (u) throw r;
				return true;
			}
			if (f && !t.done) {
				s = t.value;
				i = true;
				return iterate();
			}
			return f && t.done;
		};
		const f = iterate();
		u = false;
		return i || f;
	};
	let l = null;
	const flattenIfIterable = (e, n) => {
		let t = false;
		if (typeof e === "object" && e !== null) untrack(() => {
			t = e[Symbol.asyncIterator];
		});
		if (!t) return false;
		const r = consumeIterator(e, n);
		if (!n) l = r;
		return true;
	};
	if (o) {
		let t = false, r = false, o, i = true;
		const registerDeferredClose = (n) => {
			if (!e.we) e.we = n;
			else if (Array.isArray(e.we)) e.we.push(n);
			else e.we = [e.we, n];
		};
		n.then((r) => {
			if (i) {
				s = r;
				t = true;
			} else if (e.o?.Pe === n && !(e.ie & 64) && flattenIfIterable(r, registerDeferredClose));
			else {
				asyncWrite(r);
				settleAutodispose();
			}
		}, (e) => {
			if (i) {
				o = e;
				r = true;
			} else {
				handleError(e);
				settleAutodispose();
			}
		});
		i = false;
		if (r) {
			handleError(o);
			throw o;
		} else if (!t) {
			if (e.Ae) return e.me;
			globalQueue.initTransition(resolveTransition(e));
			throw new NotReadyError(context);
		} else if (!flattenIfIterable(s)) e.Ae = false;
	}
	if (r) flattenIfIterable(n);
	if (l !== null) {
		if (!l) {
			if (e.Ae) return e.me;
			globalQueue.initTransition(resolveTransition(e));
			throw new NotReadyError(context);
		}
		e.Ae = false;
	}
	return s;
}
function clearStatus(e, n = false) {
	if (e.o?.le) clearPendingSources(e);
	if (e.o?.de) {
		if (e.o !== null) e.o.de = false;
	}
	if (e.o !== null) e.o.Ue = false;
	e.S = n ? 0 : e.S & 4;
	if (e.o?._) setPendingError(e);
	if (e.o?.Le || e.o?.Qe) GlobalQueue.Ne(e);
	if (e.o?.i && e.T & 2048 && GlobalQueue.ke !== null) GlobalQueue.ke(e);
	const t = statusNotifierOf(e);
	if (t) t.call(e);
}
function notifyStatus(e, n, t, r, o) {
	if (n === 2 && !(t instanceof StatusError) && !(t instanceof NotReadyError)) t = new StatusError(e, t);
	const i = n === 1 && t instanceof NotReadyError ? t.source : void 0;
	const s = i === e;
	const l = n === 1 && e.o?.be !== void 0 && !s;
	const u = l && hasActiveOverride(e);
	if (!r) {
		if (n === 1 && i) {
			addPendingSource(e, i);
			if (!(e.S & 1)) e.T &= ~CONFIG_INPUTS_PUBLISHED;
			e.S = 1 | e.S & 4;
			setPendingError(e, i, t);
		} else {
			clearPendingSources(e);
			e.S = n | (n !== 2 ? e.S & 4 : 0);
			ext(e)._ = t;
		}
		GlobalQueue.Ne?.(e);
		if (e.o?.i && e.T & 2048 && GlobalQueue.ke !== null) GlobalQueue.ke(e);
	}
	if (o && !r) assignOrMergeLane(e, o);
	const f = r || u;
	const a = r || l ? void 0 : o;
	const c = statusNotifierOf(e);
	if (c) {
		if (r && n === 1) return;
		if (f) c.call(e, n, t);
		else c.call(e);
		return;
	}
	forEachDependent(e, (e, r) => {
		e._e = clock;
		if (n === 1 && i && !e.o?.le?.has(i) || n !== 1 && (e.o?._ !== t || e.o?.le)) {
			if (r.je && n !== 1 && !(t instanceof NotReadyError)) {
				enqueueSub(e);
				schedule();
				return;
			}
			if (!f && !e.ge) queuePendingNode(e);
			notifyStatus(e, n, t, f, a);
		}
	});
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/core.js
GlobalQueue.Fe = (e) => {
	if (e.Ce === 3) {
		deleteFromHeap(e, queueFor(e));
		e.He = true;
		e.C.enqueue(2, e.Ve);
	} else recompute(e);
};
GlobalQueue.We = disposeChildren;
var tracking = false;
var stale = false;
var pendingCheckActive = false;
var latestReadActive = false;
var context = null;
var currentOptimisticLane = null;
var snapshotCaptureActive = false;
var snapshotSources = null;
function ownerInSnapshotScope(e) {
	while (e) {
		if (e.Me) return true;
		e = e.qe;
	}
	return false;
}
function recompute(e, t = false) {
	bumpNotifyEpoch();
	const n = e.Ce;
	if (!t) {
		if (e.ge && (!n || activeTransition) && activeTransition !== e.ge) globalQueue.initTransition(e.ge);
		deleteFromHeap(e, queueFor(e));
		if (e.o !== null) {
			e.o.Pe = null;
			releaseFlightTeardown(e);
		}
		if (e.ge || n === 3) disposeChildren(e);
		else if (e.Ye !== null || e.we !== null) {
			markDisposal(e);
			const t = ext(e);
			t.Je = e.we;
			t.Xe = e.Ye;
			e.we = null;
			e.Ye = null;
			e.$e = 0;
		}
	}
	let i = !!(e.ie & 128);
	const l = (e.T & 128) !== 0 && e.o?.be !== NOT_PENDING && e.o?.be !== void 0;
	const u = !!(e.S & 4);
	const o = e.S & 2 ? e.o?._ : void 0;
	const s = e.S & 1 ? e.o?.le : void 0;
	const a = e.o?.le?.has(e);
	const r = (e.ie & REACTIVE_REASK) !== 0;
	const c = e.Ae;
	const _ = context;
	context = e;
	e.et = null;
	e.tt++;
	e.ie = 4;
	e._e = clock;
	let f = e.Ge === NOT_PENDING ? e.me : e.Ge;
	let E = e.Be;
	let I = false;
	let N = tracking;
	let T = currentOptimisticLane;
	tracking = true;
	const d = latestReadActive;
	latestReadActive = false;
	if (i) {
		const t = GlobalQueue.nt(e, true);
		if (t) currentOptimisticLane = t;
		else if (t === false) i = false;
	} else if (activeTransition && !t && activeTransition.it.length) {
		const t = GlobalQueue.nt(e, false);
		if (t) {
			i = true;
			currentOptimisticLane = t;
		}
	}
	const S = n && n !== 2;
	const A = stale;
	if (S) stale = true;
	if (n && activeTransition !== null && activeTransition.lt.size) activeTransition.lt.delete(e);
	try {
		if (e.T & 64) {
			f = e.oe(f);
			if (e.o !== null) e.o.Pe = null;
			e.Ae = false;
		} else {
			const t = e.o?.Pe;
			const n = e.oe(f);
			const i = typeof n === "object" && n !== null;
			const l = e.o?.Pe !== t;
			f = l || !i ? n : handleAsync(e, n);
			if (!l && !i) {
				if (e.o !== null) e.o.Pe = null;
				e.Ae = false;
			}
		}
		if (e.S !== 0 || e.o !== null) clearStatus(e, t);
		if (e.T & 1024 && e.o?.Oe) GlobalQueue.ut(e);
	} catch (t) {
		const n = t instanceof NotReadyError;
		if (n && e.Ae) parkLoadingWindow(e, t);
		else {
			if (n && currentOptimisticLane) GlobalQueue.ot(e);
			let i = false;
			if (n) {
				ext(e).de = true;
				if (GlobalQueue.st !== null) i = GlobalQueue.st(e, r);
			}
			notifyStatus(e, n ? 1 : 2, t, void 0, n ? e.o?.Oe : void 0);
			if (n && a && !e.o?.Pe) settlePendingSource(e);
			if (i) GlobalQueue.k(e);
		}
	} finally {
		tracking = N;
		latestReadActive = d;
		if (S) stale = A;
		I = (e.ie & REACTIVE_MISSED_WAKE) !== 0;
		e.ie = 0 | (t ? e.ie & 256 : 0);
		context = _;
	}
	if (!e.o?._) {
		trimStaleDeps(e);
		const r = l ? unwrapOverride(e.o?.be) : i || e.Ge === NOT_PENDING ? e.me : e.Ge;
		let _ = false;
		try {
			_ = !n && u || !e.ve || !e.ve(r, f);
		} catch (t) {
			notifyStatus(e, 2, t);
		}
		if (n && _) {
			e.He = !e.o?._;
			if (!t) {
				e.C.enqueue(n, e.rt ??= GlobalQueue.ct.bind(null, e));
				let t = e._t;
				if (t !== activeTransition) {
					e._t = activeTransition;
					if (t !== null && (t = currentTransition(t)) !== activeTransition && !t.ft) {
						(t.Et ??= []).push(e);
						if (activeTransition !== null) (activeTransition.Et ??= []).push(e);
					}
				}
			}
		}
		if (e.o?._);
		else if (_) {
			const u = l ? e.o?.be : void 0;
			if (t || n && (activeTransition !== e.ge || activeTransition === null || e.T & 32768) || i) {
				e.me = f;
				if (l && i) {
					ext(e).be = f === void 0 ? OVERRIDE_UNDEFINED : f;
					e.Ge = NOT_PENDING;
				}
			} else {
				e.Ge = f;
				if (c) e.Ae = true;
				if ((activeTransition || e.ge) && GlobalQueue.pe !== null) GlobalQueue.pe(e, f);
			}
			if (e.u !== null && (!l || i || e.o?.be !== u)) insertSubs(e, i || l);
			else if (l && !i && e.o.It !== clock) GlobalQueue.ye(e, f);
		} else if (l) {
			if (e.Ge === NOT_PENDING) queuePendingNode(e);
			e.Ge = f;
			if (c) e.Ae = true;
			GlobalQueue.ye(e, f);
		} else if (e.Be != E) for (let t = e.u; t !== null; t = t.Te) insertIntoHeapHeight(t.Ie, queueFor(t.Ie));
		if (!_ && !e.o?._) {
			if (o !== void 0) settleErroredDependents(e, o);
			if (s) {
				for (const t of s) if (t !== e) settlePendingSource(e, t);
			}
		}
		if (a && !(e.S & (1 | 4))) settlePendingSource(e);
	}
	currentOptimisticLane = T;
	(e.Ge !== NOT_PENDING || e.o !== null && (e.o.Xe !== null || e.o.Je !== null) || (e.S & (1 | 4)) !== 0) && (!t || e.S & 1) && (!e.ge || l) && queuePendingNode(e);
	e.ge && n && activeTransition !== e.ge && runInTransition(e.ge, () => recompute(e));
	if (I) {
		enqueueSub(e);
		schedule();
	}
}
function updateIfNecessary(e) {
	if (e.ie & (4 | 64)) return;
	if (e.ie & 1) for (let t = e.fe; t; t = t.ae) {
		const n = t.Se;
		const i = n.ce || n;
		if (i.oe) updateIfNecessary(i);
		if (e.ie & 2) break;
	}
	if (e.ie & (2 | 128) || e.o?._ && e._e < clock && !e.o?.Pe) recompute(e);
	e.ie = e.ie & (256 | 8 | 16);
}
function computed(e, t) {
	const n = t?.transparent ?? false;
	const i = t !== null && typeof t === "object" && "loadingValue" in t;
	const l = {
		id: inheritId(t, n, context),
		T: (n ? 4 : 0) | (t?.ownedWrite ? 1 : 0) | (!context || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.H ? 2 : 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		ve: t?.equals ?? isEqual,
		we: null,
		C: context?.C ?? globalQueue,
		xe: context?.xe ?? defaultContext,
		$e: 0,
		oe: e,
		me: i ? t.loadingValue : void 0,
		Be: 0,
		Nt: void 0,
		Tt: null,
		fe: null,
		et: null,
		tt: 0,
		u: null,
		dt: null,
		qe: context,
		Ze: null,
		St: null,
		Ye: null,
		ie: t?.lazy ? 512 : 0,
		S: i ? 0 : 4,
		_e: clock,
		Ge: NOT_PENDING,
		ge: null,
		At: -1,
		Ae: i,
		o: null
	};
	if (t?.unobserved) ext(l).Ct = t.unobserved;
	setupComputedNode(l, t);
	return l;
}
function ext(e) {
	return e.o ??= {
		be: void 0,
		Ot: void 0,
		It: 0,
		Rt: 0,
		Oe: void 0,
		Le: void 0,
		Qe: void 0,
		Gt: void 0,
		t: 0,
		Pe: null,
		De: null,
		_: void 0,
		de: void 0,
		le: void 0,
		h: void 0,
		Ue: false,
		i: null,
		Ct: void 0,
		ze: void 0,
		Je: null,
		Xe: null,
		Dt: void 0
	};
}
function createEffectNode(e, t, n, i, l) {
	const u = l?.transparent ?? false;
	const o = {
		id: inheritId(l, u, context),
		T: (u ? 4 : 0) | (l?.ownedWrite ? 1 : 0) | (l?.sync ? 64 : 0) | (l?.Pt ?? 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		ve: false,
		we: null,
		C: context?.C ?? globalQueue,
		xe: context?.xe ?? defaultContext,
		$e: 0,
		oe: e,
		me: void 0,
		Be: 0,
		Nt: void 0,
		Tt: null,
		fe: null,
		et: null,
		tt: 0,
		u: null,
		dt: null,
		qe: context,
		Ze: null,
		St: null,
		Ye: null,
		ie: 512,
		S: 4,
		_e: clock,
		Ge: NOT_PENDING,
		ge: null,
		At: -1,
		Ae: false,
		He: false,
		Ft: void 0,
		ht: t,
		vt: n,
		Ht: void 0,
		Ce: i,
		_t: null,
		o: null
	};
	if (l?.unobserved) ext(o).Ct = l.unobserved;
	setupComputedNode(o, lazyOptions);
	return o;
}
var effectStatusNotify = null;
function setEffectStatusNotify(e) {
	effectStatusNotify = e;
}
function statusNotifierOf(e) {
	const t = e.o?.h;
	if (t !== void 0) return t;
	return e.Ce ? effectStatusNotify ?? void 0 : void 0;
}
var lazyOptions = { lazy: true };
function setupComputedNode(e, t) {
	e.Tt = e;
	const n = context?.gt ? context.bt : context;
	if (context) {
		const t = context.Ye;
		if (t === null) context.Ye = e;
		else {
			e.Ze = t;
			t.St = e;
			context.Ye = e;
		}
	}
	if (n) e.Be = n.Be + 1;
	if (GlobalQueue.kt !== null) GlobalQueue.kt(e);
	!t?.lazy && recompute(e, true);
	if (snapshotCaptureActive && !t?.lazy) {
		if (!(e.S & 1) && !(e.T & 2)) {
			ext(e).ze = e.me === void 0 ? NO_SNAPSHOT : e.me;
			e.T |= 512;
			snapshotSources.add(e);
		}
	}
}
function signal(e, t, n = null) {
	const i = {
		ve: t?.equals ?? isEqual,
		T: (t?.ownedWrite ? 1 : 0) | (t?.H ? 2 : 0),
		me: e,
		u: null,
		dt: null,
		_e: clock,
		ce: n,
		Ee: n?.o?.i || null,
		Vt: null,
		Ge: NOT_PENDING,
		ge: null,
		At: -1,
		o: null
	};
	if (t?.unobserved) ext(i).Ct = t.unobserved;
	if (n) linkFirewallChild(n, i);
	if (snapshotCaptureActive && !(i.T & 2) && !((n?.S ?? 0) & 1)) {
		ext(i).ze = e === void 0 ? NO_SNAPSHOT : e;
		i.T |= 512;
		snapshotSources.add(i);
	}
	return i;
}
var slotUnobservedHook;
function linkFirewallChild(e, t) {
	const n = t.Ee;
	if (n !== null) n.Vt = t;
	ext(e).i = t;
	e.T |= CONFIG_FW_CHILDREN;
}
function isEqual(e, t) {
	return e === t;
}
function untrack(e, t) {
	if (GlobalQueue.Lt === null && !tracking && true) return e();
	const n = tracking;
	tracking = false;
	try {
		if (GlobalQueue.Lt !== null) return GlobalQueue.Lt(e);
		return e();
	} finally {
		tracking = n;
	}
}
function prepareComputed(e, t) {
	if (e.ie & 512) {
		e.ie &= ~512;
		recompute(e, true);
	} else if (e.ie & 64) {
		if (e.T & 32) recompute(e, true);
	} else if (t) updateIfNecessary(e);
}
function heldFromStale(e, t) {
	const n = e.ge;
	if (n === null || n === activeTransition) return false;
	const i = currentTransition(n);
	const l = t._t;
	if (l == null || currentTransition(l) !== i) i.lt.add(t);
	return true;
}
function read(e) {
	if (latestReadActive) return GlobalQueue.wt(e);
	let t = context;
	if (t?.gt) t = t.bt;
	const n = e;
	const i = e.ce;
	const l = i || e;
	if (pendingCheckActive) GlobalQueue.Wt(e, t, l, i);
	else if (typeof n.oe === "function") prepareComputed(e, false);
	if (!n.oe && l === e && e.o?.be === void 0 && e.o?.ze === void 0 && activeTransition === null && currentOptimisticLane === null && !snapshotCaptureActive && true) {
		if (t && tracking) link(e, t);
		return !t || e.Ge === NOT_PENDING || t.T & 16 || stale && heldFromStale(e, t) ? e.me : e.Ge;
	}
	if (t && tracking) {
		link(e, t, pendingCheckActive);
		if (l.oe) {
			const n = queueFor(e);
			if (l.Be >= n.Ke) {
				markNode(t);
				markHeap(n);
				updateIfNecessary(l);
			} else if (t.T & 65536) updateIfNecessary(l);
			const i = l.Be;
			if (i >= t.Be && e.qe !== t) t.Be = i + 1;
		}
	}
	if (l.S & 1) {
		if (t && !(stale && !(l.S & 4) && !(l.T & 2097152) && !(l.T & 1024 && GlobalQueue.Mt(l)) && heldFromStale(l, t))) {
			if (currentOptimisticLane === null || GlobalQueue.qt(l)) {
				if (!tracking && e !== t) link(e, t);
				throw l.o?._;
			}
		} else if (!t && l.S & 4) throw l.o?._;
	}
	if (l.oe && l.S & 2) {
		if (tracking && !pendingCheckActive && l._e < clock) {
			recompute(l);
			return read(e);
		} else throw l.o?._;
	}
	if (snapshotCaptureActive && t && t.T & 8) {
		const n = e.o?.ze;
		if (n !== void 0) {
			const i = n === NO_SNAPSHOT ? void 0 : n;
			if ((e.Ge !== NOT_PENDING ? e.Ge : e.me) !== i) t.ie |= 256;
			return i;
		}
	}
	if (e.o?.be !== void 0 && e.o?.be !== NOT_PENDING) {
		if (!(t && t.T & 8192)) {
			if (t && e.T & 524288) return GlobalQueue.Yt(e);
			return unwrapOverride(e.o?.be);
		}
		e.T |= CONFIG_AUTHORITATIVE_OBSERVED;
	}
	if (currentOptimisticLane !== null && activeTransition !== null && t !== null && GlobalQueue.Zt(e, l, t)) return e.me;
	const u = !t || currentOptimisticLane !== null && GlobalQueue.Kt(e, l, t) || e.Ge === NOT_PENDING || t.T & 16 || stale && heldFromStale(e, t) || e.T & 131072 && !latestReadActive && !(t.T & 8192) ? e.me : e.Ge;
	if (pendingCheckActive) GlobalQueue.jt(e, u);
	if (!t && l === e && typeof n.oe === "function" && e.T & 32 && !(l.S & 1) && !e.u) {
		dormantNodes.add(e);
		schedule();
	}
	return u;
}
function setSignal(e, t) {
	if (e.ge && activeTransition !== e.ge) globalQueue.initTransition(e.ge);
	if (e.T & 128) {
		if (!projectionWriteActive) return GlobalQueue.Bt(e, t);
		const n = e.o?.be;
		if (n !== void 0 && n !== NOT_PENDING) return GlobalQueue.zt(e, t);
	}
	const n = e.Ge === NOT_PENDING ? e.me : e.Ge;
	if (typeof t === "function") t = t(n);
	if (!(!!(e.S & 4) || !e.ve || !e.ve(n, t))) return t;
	const l = e.Ge !== NOT_PENDING;
	if (!l) queuePendingNode(e);
	e.Ge = t;
	e.T & 256 && GlobalQueue.pe !== null && GlobalQueue.pe(e, t);
	if (e.oe !== void 0) e._e = clock;
	if (l && e.At === notifyEpoch && currentOptimisticLane === null && !reaskArmed) return t;
	insertSubs(e);
	schedule();
	return t;
}
function suppressComputedRecompute(e) {
	deleteFromHeap(e, queueFor(e));
	if (!(e.ie & 1024) && e.Ge === NOT_PENDING) {
		queuePendingNode(e);
		schedule();
	}
	e.ie = e.ie & -4 | REACTIVE_MANUAL_WRITE;
	e.Jt = clock;
}
function setMemo(e, t) {
	const n = setSignal(e, t);
	suppressComputedRecompute(e);
	return n;
}
function runWithOwner(e, t) {
	const n = context;
	const i = tracking;
	context = e;
	tracking = false;
	try {
		return t();
	} finally {
		context = n;
		tracking = i;
	}
}
function staleValues(e, t = true) {
	const n = stale;
	stale = t;
	try {
		return e();
	} finally {
		stale = n;
	}
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/context.js
function createContext(e, t) {
	return {
		id: Symbol(t),
		defaultValue: e
	};
}
function getContext(e, t = getOwner()) {
	if (!t) throw new NoOwnerError();
	let r = t.xe[e.id];
	if (r === void 0) r = e.defaultValue;
	if (r === void 0) throw new ContextNotFoundError();
	return r;
}
function setContext(e, t, r = getOwner()) {
	if (!r) throw new NoOwnerError();
	r.xe = {
		...r.xe,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/core/effect.js
function effect(t, e, E, r) {
	const n = !!r?.user;
	const f = createEffectNode(t, e, E, n ? 2 : 1, r);
	recompute(f, true);
	!r?.defer && (f.Ce === 2 || r?.schedule ? f.C.enqueue(f.Ce, runEffect.bind(null, f)) : runEffect(f, 4));
}
function notifyEffectStatus(t, e) {
	const E = t !== void 0 ? t : this.S;
	const r = e !== void 0 ? e : this.o?._;
	if (E & 2) {
		this.C.notify(this, 1, 0);
		if (this.Ce === 2) {
			if (this.S & 2) {
				this.He = true;
				this.C.enqueue(this.Ce, this.rt ??= runEffect.bind(null, this));
			}
			return;
		}
		if (!this.C.notify(this, 2, 2)) {
			haltReactivity(unwrapStatusError(r));
			throw r;
		}
	} else if (this.Ce === 1) this.C.notify(this, 1 | 2, E, r);
}
function runEffect(t, e) {
	if (!t.He || t.ie & 64) return;
	if (t._t !== null && !currentTransition(t._t).ft && (e & 4 ? !t.o?.Oe : activeTransition !== null)) {
		t.C.enqueue(t.Ce, t.rt);
		return;
	}
	if (t.S & 2 && t.Ce === 2) {
		const e = unwrapStatusError(t.o?._);
		t.Ft = t.me;
		t.He = false;
		try {
			t.vt ? t.vt(e, () => {
				const e = t.Ht;
				t.Ht = void 0;
				e?.();
			}) : console.error(e);
		} catch (e) {
			if (!t.C.notify(t, 2, 2)) {
				haltReactivity(e);
				throw e;
			}
		}
		return;
	}
	const E = t.Ht;
	t.Ht = void 0;
	try {
		E?.();
		t.Ht = t.ht(t.me, t.Ft);
	} catch (e) {
		ext(t)._ = new StatusError(t, e);
		t.S |= 2;
		if (!t.C.notify(t, 2, 2)) {
			haltReactivity(e);
			throw e;
		}
	} finally {
		t.Ft = t.me;
		t.He = false;
	}
}
GlobalQueue.ct = runEffect;
function trackedEffect(t, e) {
	const run = () => {
		if (!E.He || E.ie & 64) return;
		try {
			E.He = false;
			recompute(E);
		} finally {}
	};
	const E = computed(() => {
		const e = E.Ht;
		E.Ht = void 0;
		e?.();
		const r = staleValues(t);
		E.Ht = r;
	}, {
		...e,
		lazy: true
	});
	E.Ht = void 0;
	E.T = E.T & ~32 | 16;
	E.He = true;
	E.Ce = 3;
	E.Ve = run;
	enqueueSub(E);
	schedule();
}
setEffectStatusNotify(notifyEffectStatus);

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/signals.js
function onCleanup(e) {
	return cleanup(e);
}
function accessor(e) {
	const t = read.bind(null, e);
	t[$REFRESH] = e;
	return t;
}
function createSignal(e, t) {
	if (typeof e === "function") {
		const n = computed(e, t);
		n.T &= ~32;
		return [accessor(n), setMemo.bind(null, n)];
	}
	const n = signal(e, t);
	return [accessor(n), setSignal.bind(null, n)];
}
function createMemo(e, t) {
	return accessor(computed(e, t));
}
function createEffect(e, t, n) {
	effect(e, t.effect || t, t.error, {
		user: true,
		...n
	});
}
function createRenderEffect(e, t, n) {
	effect(e, t, void 0, n);
}
function onSettled(e) {
	const t = getOwner();
	t && !(t.T & 16) ? trackedEffect(() => untrack(e), void 0) : globalQueue.enqueue(2, () => {
		e();
	});
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/store/store.js
var $TRACK = Symbol(0);
var $PROXY = Symbol(0);
function ownEnumerableKeys(e) {
	return Reflect.ownKeys(e).filter((t) => Object.prototype.propertyIsEnumerable.call(e, t));
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/map.js
function mapArray(t, s, i) {
	const e = typeof i?.keyed === "function" ? i.keyed : void 0;
	const r = s.length > 1;
	const n = s;
	const o = {
		ts: createOwner(),
		ss: 0,
		es: t,
		rs: [],
		ns: n,
		hs: [],
		fs: [],
		xt: e,
		cs: e || i?.keyed === false ? [] : void 0,
		ls: r && i?.keyed !== false ? [] : void 0,
		us: i?.keyed === false,
		ps: i?.fallback
	};
	const h = computed(updateKeyedMap.bind(o), void 0);
	o.ts.bt = h;
	h.T &= ~32;
	return accessor(h);
}
var pureOptions = { ownedWrite: true };
function trySmallMove(t, s, i, e) {
	const r = t.rs;
	const n = t.ss - 1;
	const o = [];
	const h = [];
	const f = [];
	let c = 256;
	let a = e;
	let l = e;
	let u = false;
	while (a <= n && l <= i - 1) {
		const t = r[a];
		const e = s[l];
		if (t === e) {
			if (!u) {
				f.push(a, l, 0);
				u = true;
			}
			f[f.length - 1]++;
			a++;
			l++;
			continue;
		}
		u = false;
		let p = -1;
		let d = Math.min(32 - o.length, n - a, c);
		for (let t = 1; t <= d; t++) if (r[a + t] === e) {
			p = t;
			break;
		}
		c -= p === -1 ? d : p;
		let w = -1;
		d = Math.min(32 - h.length, i - 1 - l, c);
		for (let i = 1; i <= d; i++) if (s[l + i] === t) {
			w = i;
			break;
		}
		c -= w === -1 ? d : w;
		if (p !== -1 && (w === -1 || p <= w)) {
			while (p-- > 0) o.push(a++);
			continue;
		}
		if (w !== -1) {
			while (w-- > 0) h.push(l++);
			continue;
		}
		if (c <= 0 || o.length === 32 || h.length === 32) return false;
		o.push(a++);
		h.push(l++);
	}
	for (; a <= n; a++) {
		if (o.length === 32) return false;
		o.push(a);
	}
	for (; l <= i - 1; l++) {
		if (h.length === 32) return false;
		h.push(l);
	}
	return commitSmallMove(t, s, i, o, h, f);
}
function commitSmallMove(t, s, i, e, r, n) {
	const o = t.rs;
	let h;
	let f;
	let c;
	if (r.length !== 0) {
		c = new Array(e.length);
		for (f = 0; f < r.length; f++) {
			let t = -1;
			for (h = 0; h < e.length; h++) if (!c[h] && o[e[h]] === s[r[f]]) {
				t = h;
				break;
			}
			if (t === -1) return false;
			c[t] = true;
			r[f] = r[f] << 6 | t;
		}
	}
	if (e.length !== 0 || r.length !== 0) {
		const t = /* @__PURE__ */ new Set();
		for (h = 0; h < e.length; h++) t.add(o[e[h]]);
		for (f = 0; f < r.length; f++) t.add(s[r[f] >> 6]);
		for (let s = 0; s < n.length; s += 3) {
			const i = n[s];
			for (let e = 0, r = n[s + 2]; e < r; e++) if (t.has(o[i + e])) return false;
		}
	}
	const a = t.hs;
	const l = t.fs;
	const u = a.slice(0, i);
	const p = l.slice(0, i);
	for (let t = 0; t < n.length; t += 3) {
		const s = n[t];
		const i = n[t + 1];
		if (s !== i) for (let e = 0; e < n[t + 2]; e++) {
			u[i + e] = a[s + e];
			p[i + e] = l[s + e];
		}
	}
	for (f = 0; f < r.length; f++) {
		const t = r[f] >> 6;
		const s = e[r[f] & 63];
		u[t] = a[s];
		p[t] = l[s];
	}
	t.hs = u;
	t.fs = p;
	t.ss = i;
	t.rs = s.slice(0);
	for (h = 0; h < e.length; h++) if (c === void 0 || !c[h]) l[e[h]].dispose();
	return true;
}
function updateKeyedMap() {
	const t = this.es() || [], s = t.length;
	t[$TRACK];
	runWithOwner(this.ts, () => {
		let i, e, r, n, o = this.cs ? this.us ? () => {
			r[e] = signal(t[e], pureOptions);
			return this.ns(accessor(r[e]), e);
		} : () => {
			r[e] = signal(t[e], pureOptions);
			n && (n[e] = signal(e, pureOptions));
			return this.ns(accessor(r[e]), n ? accessor(n[e]) : void 0);
		} : this.ls ? () => {
			const s = t[e];
			n[e] = signal(e, pureOptions);
			return this.ns(s, accessor(n[e]));
		} : () => {
			const s = t[e];
			return this.ns(s);
		};
		if (s === 0) {
			if (this.ss !== 0) {
				this.ts.dispose(false);
				this.fs = [];
				this.rs = [];
				this.hs = [];
				this.ss = 0;
				this.cs && (this.cs = []);
				this.ls && (this.ls = []);
			}
			if (this.ps && !this.hs[0]) {
				this.fs[0]?.dispose();
				this.hs[0] = runWithOwner(this.fs[0] = createOwner(), this.ps);
			}
		} else if (this.ss === 0) {
			const h = new Array(s);
			const f = new Array(s);
			r = this.cs && new Array(s);
			n = this.ls && new Array(s);
			try {
				for (e = 0; e < s; e++) h[e] = runWithOwner(f[e] = createOwner(), o);
			} catch (t) {
				for (i = 0; i <= e; i++) f[i]?.dispose();
				throw t;
			}
			if (this.fs[0]) this.fs[0].dispose();
			this.hs = h;
			this.fs = f;
			r && (this.cs = r);
			n && (this.ls = n);
			this.rs = t.slice(0);
			this.ss = s;
		} else {
			let h, f, c, a, l, u, p, d, w;
			for (h = 0, f = Math.min(this.ss, s); h < f && (this.rs[h] === t[h] || this.cs && compare(this.xt, this.rs[h], t[h])); h++) if (this.cs) setSignal(this.cs[h], t[h]);
			for (f = this.ss - 1, c = s - 1; f >= h && c >= h && (this.rs[f] === t[c] || this.cs && compare(this.xt, this.rs[f], t[c])); f--, c--);
			if (h === s && this.ss === s) {
				this.rs = t.slice(0);
				return;
			}
			if (s <= this.ss && f - h > 64 && this.cs === void 0 && this.ls === void 0) {
				const i = h + (c - h >> 1);
				const e = t[i];
				const r = Math.min(f, i + 32);
				let n = Math.max(h, i - 32);
				while (n <= r && this.rs[n] !== e) n++;
				if (n <= r && trySmallMove(this, t, s, h)) return;
			}
			const _ = s - this.ss;
			const y = new Array(s);
			const A = new Array(s);
			r = this.cs ? new Array(s) : void 0;
			n = this.ls ? new Array(s) : void 0;
			u = /* @__PURE__ */ new Map();
			p = new Array(c + 1);
			for (e = c; e >= h; e--) {
				a = t[e];
				l = this.xt ? this.xt(a) : a;
				i = u.get(l);
				p[e] = i === void 0 ? -1 : i;
				u.set(l, e);
			}
			for (i = h; i <= f; i++) {
				a = this.rs[i];
				l = this.xt ? this.xt(a) : a;
				e = u.get(l);
				if (e !== void 0 && e !== -1) {
					y[e] = this.hs[i];
					A[e] = this.fs[i];
					r && (r[e] = this.cs[i]);
					n && (n[e] = this.ls[i]);
					e = p[e];
					u.set(l, e);
				} else (d ??= []).push(this.fs[i]);
			}
			try {
				for (e = h; e <= c; e++) {
					if (A[e] !== void 0) continue;
					(w ??= []).push(A[e] = createOwner());
					y[e] = runWithOwner(A[e], o);
				}
			} catch (t) {
				if (w) for (i = 0; i < w.length; i++) w[i].dispose();
				throw t;
			}
			for (i = 0; i < h; i++) {
				y[i] = this.hs[i];
				A[i] = this.fs[i];
				r && (r[i] = this.cs[i]);
				n && (n[i] = this.ls[i]);
			}
			for (e = h; e <= c; e++) {
				if (r) setSignal(r[e], t[e]);
				if (n) setSignal(n[e], e);
			}
			for (e = c + 1; e < s; e++) {
				y[e] = this.hs[e - _];
				A[e] = this.fs[e - _];
				if (r) {
					r[e] = this.cs[e - _];
					setSignal(r[e], t[e]);
				}
				if (n) {
					n[e] = this.ls[e - _];
					if (_ !== 0) setSignal(n[e], e);
				}
			}
			this.hs = y;
			this.fs = A;
			r && (this.cs = r);
			n && (this.ls = n);
			this.ss = s;
			this.rs = t.slice(0);
			if (d) for (i = 0; i < d.length; i++) d[i].dispose();
		}
	});
	return this.hs;
}
function compare(t, s, i) {
	return t ? t(s) === t(i) : true;
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/boundaries.js
function boundaryComputed(e, t) {
	const r = computed(e, { lazy: true });
	ext(r).h = (e, t) => {
		const n = e !== void 0 ? e : r.S;
		const s = t !== void 0 ? t : r.o?._;
		r.S &= ~r.R;
		const i = r.C.notify(r, 1 | 2, n, s);
		const o = n & ~r.R & (1 | 2);
		if (o) {
			r.S &= ~o;
			if (r.o?._ === s && !(r.S & (1 | 2))) {
				if (r.o !== null) r.o._ = void 0;
			}
		}
		if (!i && n & 2) {
			haltReactivity(unwrapStatusError(s));
			throw s;
		}
	};
	r.R = t;
	r.T &= ~32;
	recompute(r, true);
	return r;
}
function createBoundChildren(e, t, r, n) {
	const s = e.C;
	s.addChild(e.C = r);
	cleanup(() => s.removeChild(e.C));
	return runWithOwner(e, () => {
		const e = computed(t);
		return boundaryComputed(() => flatten(read(e)), n);
	});
}
var ON_INIT = Symbol();
var RevealControllerContext = /* @__PURE__ */ createContext(null);
var _revealUsed = false;
var CollectionQueue = class extends Queue {
	ee;
	v = /* @__PURE__ */ new Set();
	te;
	U = true;
	D = signal(false, {
		ownedWrite: true,
		H: true
	});
	_;
	P = signal(false, {
		ownedWrite: true,
		H: true
	});
	W;
	L = false;
	re;
	ne = ON_INIT;
	constructor(e) {
		super();
		this.ee = e;
	}
	run(e) {
		if (!e || read(this.D) && (!_revealUsed || read(this.P))) return;
		return super.run(e);
	}
	notify(e, t, r, n) {
		if (!(t & this.ee)) return super.notify(e, t, r, n);
		if (this.L && this.re) {
			const e = untrack(() => {
				try {
					return this.re();
				} catch {
					return ON_INIT;
				}
			});
			if (e !== this.ne) {
				this.ne = e;
				this.L = false;
				this.v.clear();
			}
		}
		if (this.ee & 1 && this.L) return super.notify(e, t, r, n);
		if (r & this.ee) {
			this.U = true;
			const t = n?.source || e.o?._?.source;
			if (t) {
				const e = this.v.size === 0;
				this.v.add(t);
				if (e) setSignal(this.D, true);
				if (this.ee & 2) setSignal(this._, unwrapStatusError(t.o?._));
			}
		}
		t &= ~this.ee;
		return t ? super.notify(e, t, r, n) : true;
	}
	se() {
		for (const e of this.v) if (e.ie & 64 || !e.o?.t && !(e.S & this.ee) && !(this.ee & 2 && e.S & 1)) this.v.delete(e);
		if (!this.v.size) {
			if (this.ee & 1 && this.U && !this.L && this.te) this.U = !!(this.te.S & this.ee);
			else this.U = false;
			if (!this.U) {
				setSignal(this.D, false);
				if (this.re) try {
					this.ne = untrack(() => this.re());
				} catch {}
			}
		}
		if (_revealUsed) this.W?.B();
	}
};
function createCollectionBoundary(e, t, r, n) {
	const s = createOwner();
	if (_revealUsed) setContext(RevealControllerContext, null, s);
	const i = new CollectionQueue(e);
	if (e === 2) i._ = signal(void 0, {
		ownedWrite: true,
		H: true
	});
	if (n) i.re = n;
	const o = i.te = createBoundChildren(s, t, i, e);
	untrack(() => {
		let t = false;
		try {
			read(o);
		} catch (e) {
			if (e instanceof NotReadyError) t = true;
			else throw e;
		}
		i.U = t || !!(o.S & e) || o.o?._ instanceof NotReadyError;
	});
	const l = _revealUsed && e === 1 ? getContext(RevealControllerContext) : null;
	if (l) {
		i.W = l;
		l.Z(i);
		cleanup(() => l.$(i));
	}
	return accessor(computed(() => {
		if (!read(i.D)) {
			const e = read(o);
			if (!untrack(() => read(i.D))) return i.L = true, e;
		}
		if (_revealUsed && read(i.P)) return void 0;
		return r(i);
	}, { H: true }));
}
function createErrorBoundary(e, t) {
	return createCollectionBoundary(2, e, (e) => t(accessor(e._), () => {
		for (const t of e.v) if (t.oe !== void 0) recompute(t);
		schedule();
	}));
}
function flatten(e, t) {
	if (typeof e === "function" && !e.length) {
		if (t?.doNotUnwrap) return e;
		do
			e = e();
		while (typeof e === "function" && !e.length);
	}
	if (t?.skipNonRendered && (e == null || e === true || e === false || e === "")) return;
	if (Array.isArray(e)) {
		let r = [];
		if (flattenArray(e, r, t)) return () => {
			let e = [];
			flattenArray(r, e, {
				...t,
				doNotUnwrap: false
			});
			return e;
		};
		return r;
	}
	return e;
}
function flattenArray(e, t = [], r) {
	let n = null;
	let s = false;
	for (let i = 0; i < e.length; i++) try {
		let n = e[i];
		if (typeof n === "function" && !n.length) {
			if (r?.doNotUnwrap) {
				t.push(n);
				s = true;
				continue;
			}
			do
				n = n();
			while (typeof n === "function" && !n.length);
		}
		if (Array.isArray(n)) s = flattenArray(n, t, r) || s;
		else if (r?.skipNonRendered && (n == null || n === true || n === false || n === "")) {} else t.push(n);
	} catch (e) {
		if (!(e instanceof NotReadyError)) throw e;
		n = e;
	}
	if (n) throw n;
	return s;
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.8/node_modules/@solidjs/signals/dist/prod/store/utils.js
function trueFn() {
	return true;
}
var propTraps = {
	get(e, r, t) {
		if (r === $PROXY) return t;
		return e.get(r);
	},
	has(e, r) {
		if (r === $PROXY) return true;
		return e.has(r);
	},
	set: trueFn,
	deleteProperty: trueFn,
	getOwnPropertyDescriptor(e, r) {
		return {
			configurable: true,
			enumerable: true,
			get() {
				return e.get(r);
			},
			set: trueFn,
			deleteProperty: trueFn
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function resolveSource(e) {
	return !(e = typeof e === "function" ? e() : e) ? {} : e;
}
var $SOURCES = Symbol(0);
function mergeSources(e) {
	return e != null && e[$PROXY] === e ? e[$SOURCES] : void 0;
}
function merge(...e) {
	if (e.length === 1 && typeof e[0] !== "function") return e[0];
	let r = false;
	const t = [];
	for (let n = 0; n < e.length; n++) {
		const o = e[n];
		r = r || !!o && $PROXY in o;
		const u = !!o && o[$SOURCES];
		if (u) for (let e = 0; e < u.length; e++) t.push(u[e]);
		else t.push(typeof o === "function" ? (r = true, createMemo(o)) : o);
	}
	if (SUPPORTS_PROXY && r) return new Proxy({
		get(e) {
			if (e === $SOURCES) return t;
			for (let r = t.length - 1; r >= 0; r--) {
				const n = resolveSource(t[r]);
				if (e in n) return n[e];
			}
		},
		has(e) {
			for (let r = t.length - 1; r >= 0; r--) if (e in resolveSource(t[r])) return true;
			return false;
		},
		keys() {
			const e = /* @__PURE__ */ new Set();
			for (let r = 0; r < t.length; r++) {
				const n = ownEnumerableKeys(resolveSource(t[r]));
				for (let r = 0; r < n.length; r++) e.add(n[r]);
			}
			return [...e];
		}
	}, propTraps);
	const n = Object.create(null);
	let o = false;
	let u = t.length - 1;
	for (let e = u; e >= 0; e--) {
		const r = t[e];
		if (!r) {
			e === u && u--;
			continue;
		}
		const c = Object.getOwnPropertyNames(r);
		for (let t = c.length - 1; t >= 0; t--) {
			const s = c[t];
			if (s === "__proto__" || s === "constructor") continue;
			if (!n[s]) {
				o = o || e !== u;
				const t = Object.getOwnPropertyDescriptor(r, s);
				n[s] = t.get ? {
					enumerable: true,
					configurable: true,
					get: t.get.bind(r)
				} : t;
			}
		}
	}
	if (!o) return t[u];
	const c = {};
	const s = Object.keys(n);
	for (let e = s.length - 1; e >= 0; e--) {
		const r = s[e], t = n[r];
		if (t.get) Object.defineProperty(c, r, t);
		else c[r] = t.value;
	}
	c[$SOURCES] = t;
	return c;
}
function omit(e, ...r) {
	if (SUPPORTS_PROXY && $PROXY in e) return new Proxy({
		get(t) {
			return t === $SOURCES || r.includes(t) ? void 0 : e[t];
		},
		has(t) {
			return t !== $SOURCES && !r.includes(t) && t in e;
		},
		keys() {
			return ownEnumerableKeys(e).filter((e) => !r.includes(e));
		}
	}, propTraps);
	const t = {};
	const n = Object.getOwnPropertyNames(e);
	const o = r.length > 4 && n.length > r.length ? new Set(r) : void 0;
	for (const u of n) if (o ? !o.has(u) : !r.includes(u)) {
		const r = Object.getOwnPropertyDescriptor(e, u);
		!r.get && !r.set && r.enumerable && r.writable && r.configurable ? t[u] = r.value : Object.defineProperty(t, u, r);
	}
	return t;
}

//#endregion
export { untrack as _, flatten as a, flush as b, createEffect as c, createSignal as d, onCleanup as f, runWithOwner as g, setContext as h, createErrorBoundary as i, createMemo as l, getContext as m, mergeSources as n, mapArray as o, onSettled as p, omit as r, $PROXY as s, merge as t, createRenderEffect as u, createRoot as v, getOwner as y };