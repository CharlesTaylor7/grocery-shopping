//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/error.js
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
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/constants.js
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
var CONFIG_HELD_CHILDREN = 1 << 20;
var CONFIG_INPUTS_PUBLISHED = 1 << 21;
var CONFIG_PROMOTED = 1 << 22;
var CONFIG_ADOPTED_UNFLUSHED = 1 << 24;
var CONFIG_DERIVED_OVERRIDE = 1 << 23;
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
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/lanes.js
var activeLanes = /* @__PURE__ */ new Set();
function findLane(n) {
	while (n.cn) n = n.cn;
	return n;
}
function mergeLanes(n, e) {
	n = findLane(n);
	e = findLane(e);
	if (n === e) return n;
	e.cn = n;
	for (const i of e.ye) n.ye.add(i);
	e.ye.clear();
	n.fn[0].push(...e.fn[0]);
	n.fn[1].push(...e.fn[1]);
	e.fn[0].length = 0;
	e.fn[1].length = 0;
	return n;
}
function resolveLane(n) {
	const e = n.o?.Ue;
	if (!e) return void 0;
	const i = findLane(e);
	if (activeLanes.has(i)) return i;
	if (n.o !== null) n.o.Ue = void 0;
}
function resolveTransition(n) {
	if (hasActiveOverride(n) && n.o?.Ft) {
		const e = ext(n).Ft = currentTransition(n.o?.Ft);
		if (e.Tt !== true) return e;
		if (n.o !== null) n.o.Ft = null;
	}
	return resolveLane(n)?.Ge ?? n.Ge;
}
function assignOrMergeLane(n, e) {
	const i = findLane(e);
	const t = n.o?.Ue;
	if (t) {
		const r = findLane(t);
		if (activeLanes.has(r)) {
			if (r !== i && (!hasActiveOverride(n) || n.T & 8388608)) {
				if (i.Ln && findLane(i.Ln) === r) {
					ext(n).Ue = e;
					n.T |= CONFIG_HAS_LANE;
				} else if (r.Ln && findLane(r.Ln) === i);
				else mergeLanes(i, r);
			}
			return;
		}
	}
	ext(n).Ue = e;
	n.T |= CONFIG_HAS_LANE;
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/scheduler.js
var transitions = /* @__PURE__ */ new Set();
var dirtyQueue = {
	eE: new Array(2e3).fill(void 0),
	tE: false,
	et: 0,
	EE: 0
};
var zombieQueue = {
	eE: new Array(2e3).fill(void 0),
	tE: false,
	et: 0,
	EE: 0
};
function cancelZombieRecompute(e) {
	if (e.ue & 128) return GlobalQueue.We(e);
	if (e.ue & 16) e.ue &= -12;
	else {
		deleteFromHeap(e, zombieQueue);
		e.ue &= -4;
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
	return transitions.size === 0 && activeLanes.size === 0 && e.hn.length === 0 && t.rt.length === 0 && t.A.length === 0 && t.dn.size === 0 && transientStoreNodes.size === 0;
}
function sweepTransientStoreNodes() {
	if (transientStoreNodes.size === 0) return;
	for (const e of transientStoreNodes) {
		if (e.u !== null) {
			transientStoreNodes.delete(e);
			continue;
		}
		if (e.ve !== NOT_PENDING) continue;
		if (e.o?.Ce !== void 0 && e.o?.Ce !== NOT_PENDING) continue;
		if (e.o?.t) continue;
		transientStoreNodes.delete(e);
		if (e.T & 262144) slotUnobservedHook(e);
		else e.o?.Pt?.();
	}
}
function createBatch() {
	return {
		Pe: clock,
		Ot: [],
		oe: /* @__PURE__ */ new Map(),
		rt: [],
		A: [],
		dn: /* @__PURE__ */ new Set(),
		pe: [],
		Sn: {
			mn: [[], []],
			hn: []
		},
		Tt: false,
		ct: /* @__PURE__ */ new Set(),
		St: null
	};
}
function mergeTransitionState(e, t) {
	t.Tt = e;
	e.pe.push(...t.pe);
	e.he ||= t.he;
	for (const n of activeLanes) if (n.Ge === t) n.Ge = e;
	if (t.rt.length) {
		e.rt.push(...t.rt);
		t.rt.length = 0;
	}
	if (t.A.length) {
		e.A.push(...t.A);
		t.A.length = 0;
	}
	for (const n of t.dn) e.dn.add(n);
	for (const [n, i] of t.oe) {
		let t = e.oe.get(n);
		if (!t) e.oe.set(n, t = /* @__PURE__ */ new Set());
		for (const e of i) t.add(e);
	}
	for (const n of t.ct) e.ct.add(n);
	if (t.St) (e.St ??= []).push(...t.St);
}
function schedule() {
	if (halted) {
		notifyHalted();
		return;
	}
	if (scheduled) return;
	scheduled = true;
	if (!syncDepth && !globalQueue.Kt && !projectionWriteActive) queueMicrotask(flush);
}
var wokenTransitions = [];
function wakeParked() {
	for (const e of transitions) wokenTransitions.includes(e) || wokenTransitions.push(e);
	schedule();
}
var batchJoins = [];
var ROOT_ERROR_HOOK = Symbol.for("solid-js/root-error-hook");
function haltReactivity(e) {
	if (halted) return;
	halted = true;
	let t = "[REACTIVITY_HALTED]";
	const n = e !== void 0 && globalThis.reportError;
	n || e === void 0 ? console.error(t) : console.error(t, e);
	n && n(e);
}
function notifyHalted() {
	if (haltNotified) return;
	haltNotified = true;
	console.error("[REACTIVITY_HALTED]");
}
var queueRunToken = 0;
var Queue = class {
	_parent = null;
	mn = [[], []];
	hn = [];
	An = 0;
	created = clock;
	addChild(e) {
		this.hn.push(e);
		e._parent = this;
	}
	removeChild(e) {
		const t = this.hn.indexOf(e);
		if (t >= 0) {
			this.hn.splice(t, 1);
			e._parent = null;
		}
	}
	notify(e, t, n, i) {
		if (this._parent) return this._parent.notify(e, t, n, i);
		return false;
	}
	run(e) {
		if (this.mn[e - 1].length) {
			const t = this.mn[e - 1];
			this.mn[e - 1] = [];
			runQueue(t, e);
		}
		const t = this.hn;
		const n = ++queueRunToken;
		for (let i = 0; i < t.length;) {
			const s = t[i];
			if (s.An !== n) {
				s.An = n;
				s.run?.(e);
				if (t[i] !== s) {
					i = 0;
					continue;
				}
			}
			i++;
		}
	}
	enqueue(e, t) {
		if (e) {
			if (currentOptimisticLane) findLane(currentOptimisticLane).fn[e - 1].push(t);
			else this.mn[e - 1].push(t);
		}
		schedule();
	}
	stashQueues(e) {
		e.mn[0].push(...this.mn[0]);
		e.mn[1].push(...this.mn[1]);
		this.mn = [[], []];
		for (let t = 0; t < this.hn.length; t++) {
			let n = this.hn[t];
			let i = e.hn[t];
			if (!i) {
				i = {
					mn: [[], []],
					hn: []
				};
				e.hn[t] = i;
			}
			n.stashQueues(i);
		}
	}
	restoreQueues(e) {
		this.mn[0].push(...e.mn[0]);
		this.mn[1].push(...e.mn[1]);
		for (let t = 0; t < e.hn.length; t++) {
			const n = e.hn[t];
			let i = this.hn[t];
			if (i) i.restoreQueues(n);
		}
	}
};
var GlobalQueue = class GlobalQueue extends Queue {
	Kt = false;
	m = createBatch();
	static We;
	static Be;
	static Et;
	static Cn = null;
	static p = null;
	static G = null;
	static M = null;
	static N = null;
	static wt = null;
	static Yt = null;
	static me = null;
	static Oe = null;
	static Me = null;
	static En = null;
	static zt = null;
	static Jt = null;
	static nn = null;
	static Nt = null;
	static k = null;
	static pn = null;
	static vn = null;
	static ln = null;
	static On = null;
	static Nn = null;
	static Rn = null;
	static _n = null;
	static In = null;
	static tn = null;
	static $t = null;
	static Xt = null;
	static Bt = null;
	static st = null;
	static _t = null;
	static Zt = null;
	static ft = null;
	static we = null;
	static Tn = null;
	static en = null;
	static Ve = null;
	static jt = false;
	static un = null;
	static Dn = null;
	flush() {
		if (this.Kt) return;
		if (activeTransition === null && dirtyQueue.EE < dirtyQueue.et && this.mn[0].length === 0 && this.mn[1].length === 0 && this.hn.length === 0 && !wokenTransitions.length && !batchJoins.length && canUseSimpleSyncFlush(this)) {
			this.Kt = true;
			try {
				resyncUnflushedCompanions();
				sweepDormant();
				commitPendingNodes();
			} finally {
				this.Kt = false;
			}
			clock++;
			scheduled = dirtyQueue.EE >= dirtyQueue.et || this.mn[0].length !== 0 || this.mn[1].length !== 0 || this.m.Ot.length !== 0;
			return;
		}
		this.Kt = true;
		resyncUnflushedCompanions();
		try {
			while (batchJoins.length) this.initTransition(batchJoins.pop());
			sweepDormant();
			runHeap(dirtyQueue, GlobalQueue.We);
			if (activeTransition) {
				if (GlobalQueue.Tn?.(activeTransition)) runHeap(dirtyQueue, GlobalQueue.We);
				if (!transitionComplete(activeTransition)) {
					const e = activeTransition;
					heldTrims.length = 0;
					runHeap(zombieQueue, this.m === e ? cancelZombieRecompute : GlobalQueue.We);
					if (this.m === e) currentBatch = this.m = createBatch();
					if (activeLanes.size) {
						GlobalQueue._n(1);
						GlobalQueue._n(2);
					}
					this.stashQueues(e.Sn);
					clock++;
					scheduled = dirtyQueue.EE >= dirtyQueue.et || this.m.Ot.length > 0;
					reassignPendingTransition(e.Ot);
					activeTransition = null;
					finalizePureQueue(null, true);
					return;
				}
				const t = activeTransition;
				const n = this.m;
				n !== t && n.Ot.push(...t.Ot);
				this.restoreQueues(t.Sn);
				transitions.delete(t);
				activeTransition = null;
				reassignPendingTransition(n.Ot);
				finalizePureQueue(t);
				if (n === t) {
					const e = createBatch();
					e.Ot = n.Ot;
					e.rt = n.rt;
					e.A = n.A;
					e.dn = n.dn;
					currentBatch = this.m = e;
				}
			} else if (canUseSimpleSyncFlush(this)) {
				commitPendingNodes();
				if (dirtyQueue.EE >= dirtyQueue.et) {
					runHeap(dirtyQueue, GlobalQueue.We);
					commitPendingNodes();
				}
			} else {
				if (transitions.size) runHeap(zombieQueue, GlobalQueue.We);
				finalizePureQueue();
			}
			clock++;
			scheduled = dirtyQueue.EE >= dirtyQueue.et || activeTransition !== null;
			activeLanes.size && GlobalQueue._n(1);
			this.run(1);
			activeLanes.size && GlobalQueue._n(2);
			this.run(2);
		} finally {
			while (!scheduled && !activeTransition && wokenTransitions.length) this.initTransition(wokenTransitions.pop());
			this.Kt = false;
		}
	}
	notify(e, t, n, i) {
		if (t & 1) {
			if (n & 1) {
				const t = i ?? e.o?._;
				if (t?.l) return true;
				if (t) {
					if (!activeTransition && !e.Ge && currentBatch.Ot.length) this.initTransition();
					if (activeTransition) {
						const n = t.source;
						let i = activeTransition.oe.get(n);
						if (!i) activeTransition.oe.set(n, i = /* @__PURE__ */ new Set());
						const s = i.size;
						i.add(e);
						if (i.size !== s) {
							schedule();
							GlobalQueue.vn?.(activeTransition);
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
			if (e.Tt === true || e === activeTransition) return;
		}
		if (!e && activeTransition && activeTransition.Pe === clock) return;
		if (!activeTransition) activeTransition = e ?? createBatch();
		else if (e) {
			const t = activeTransition;
			mergeTransitionState(e, t);
			this.restoreQueues(t.Sn);
			transitions.delete(t);
			activeTransition = e;
		}
		transitions.add(activeTransition);
		activeTransition.Pe = clock;
		const t = this.m;
		if (t !== activeTransition) {
			const e = this.Kt ? 0 : CONFIG_ADOPTED_UNFLUSHED;
			for (let n = 0; n < t.Ot.length; n++) {
				const i = t.Ot[n];
				if (i.Ge === null && i.ve !== NOT_PENDING && (!i.ce || i.ue & 1024 && !(i.S & 4)) && i.Fe && i.Fe(i.Qe, i.ve)) {
					i.ve = NOT_PENDING;
					commitPendingNode(i);
					continue;
				}
				i.Ge = activeTransition;
				i.T |= e;
				activeTransition.Ot.push(i);
			}
			for (let e = 0; e < t.rt.length; e++) {
				const n = t.rt[e];
				n.Ge = activeTransition;
				activeTransition.rt.push(n);
			}
			if (t.A.length) activeTransition.A.push(...t.A);
			for (const e of t.dn) activeTransition.dn.add(e);
			if (t.ct.size) {
				for (const e of t.ct) activeTransition.ct.add(e);
				t.ct.clear();
			}
			currentBatch = this.m = activeTransition;
		}
		for (const e of activeLanes) if (!e.Ge) e.Ge = activeTransition;
		schedule();
	}
};
function queuePendingNode(e) {
	currentBatch.Ot.push(e);
	if (!globalQueue.Kt) markUnflushedStaged();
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
	e.ht = notifyEpoch;
	const n = e.T;
	const i = (n & 1024 ? e.o?.Ue : void 0) || currentOptimisticLane;
	const s = (n & 512) !== 0 && e.o?.nt !== void 0;
	const r = reaskArmed;
	for (let n = e.u; n !== null; n = n.Ne) {
		const e = n._e;
		if (r) e.ue &= ~REACTIVE_REASK;
		if (e.ue & 4 && n.qe === e.Ze && n !== e.ot) e.ue |= REACTIVE_MISSED_WAKE;
		if (s && e.T & 8) {
			e.ue |= 256;
			continue;
		}
		if (t && i) {
			e.ue |= 128;
			assignOrMergeLane(e, i);
		} else if (t) {
			e.ue |= 128;
			if (e.o) e.o.Ue = void 0;
		}
		enqueueSub(e);
	}
}
function commitPendingNode(e) {
	const t = e;
	if (!t.ce) {
		if (e.ve !== NOT_PENDING) {
			e.Qe = e.ve;
			e.ve = NOT_PENDING;
		}
		if (e.T & 256) GlobalQueue.En(e);
		return;
	}
	if (e.ve !== NOT_PENDING) {
		e.Qe = e.ve;
		e.ve = NOT_PENDING;
		t.S &= ~4;
		if (e.Le && e.Le !== 3) e.Ye = true;
		if (e.o) e.o.be = false;
	}
	t.ge = false;
	t.ue &= ~REACTIVE_MANUAL_WRITE;
	if (t.o?._ == null) trimStaleDeps(t);
	t.T &= ~CONFIG_HELD_CHILDREN;
	if (!(t.S & 1)) t.S &= ~4;
	else e.T |= CONFIG_INPUTS_PUBLISHED;
	if (t.o != null && (t.o.lt !== null || t.o.it !== null)) GlobalQueue.Be(t, false, true);
	if (e.T & 256) GlobalQueue.En(e);
}
var storeCommitHook = null;
var heldRevealed = [];
var heldTrims = [];
function commitPendingNodes() {
	while (heldTrims.length) trimStaleDeps(heldTrims.pop());
	const e = currentBatch.Ot;
	for (let t = 0; t < e.length; t++) {
		const n = e[t];
		commitPendingNode(n);
		n.Ge = null;
		if (n.T & 131072) {
			n.T &= ~CONFIG_HELD_TRUTH;
			heldRevealed.push(n);
		}
	}
	e.length = 0;
	storeCommitHook?.();
}
function finalizePureQueue(e = null, t = false) {
	const n = currentBatch;
	const i = !t;
	if (i) commitPendingNodes();
	if (!t && globalQueue.hn.length) checkBoundaryChildren(globalQueue);
	const s = e?.St;
	const r = i && (e ?? n).rt.length !== 0;
	if (s && !r) {
		for (const e of s) if (!(e.ue & 64)) enqueueSub(e);
	}
	const o = dirtyQueue.EE >= dirtyQueue.et;
	if (o) runHeap(dirtyQueue, GlobalQueue.We);
	if (i) {
		if (currentBatch !== n) {
			if (e === null || e === n) return;
		} else if (o) commitPendingNodes();
		const t = e ?? n;
		if (t.rt.length) GlobalQueue.On(t.rt);
		if (s && r) {
			for (const e of s) if (!(e.ue & 64)) enqueueSub(e);
			schedule();
		}
		if (t.ct.size) {
			for (const e of t.ct) {
				if (e.ue & 64) continue;
				enqueueSub(e);
			}
			t.ct.clear();
			schedule();
		}
		if (t.A.length) {
			GlobalQueue.G(t.A);
			if (globalQueue.hn.length) checkBoundaryChildren(globalQueue);
		}
		if (t.dn.size) GlobalQueue.Cn(t.dn, e);
		if (heldRevealed.length !== 0) {
			while (heldRevealed.length) insertSubs(heldRevealed.pop());
			if (dirtyQueue.EE >= dirtyQueue.et) {
				runHeap(dirtyQueue, GlobalQueue.We);
				commitPendingNodes();
			}
		}
		sweepTransientStoreNodes();
		if (activeLanes.size) GlobalQueue.Rn(e);
	}
}
function checkBoundaryChildren(e) {
	for (const t of e.hn) {
		t.fe?.();
		checkBoundaryChildren(t);
	}
}
function reassignPendingTransition(e) {
	for (let t = 0; t < e.length; t++) {
		e[t].Ge = activeTransition;
		e[t].T &= ~CONFIG_ADOPTED_UNFLUSHED;
	}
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
	if (globalQueue.Kt) return;
	if (halted) return;
	while (scheduled || activeTransition) globalQueue.flush();
	origin = 0;
}
function runQueue(e, t) {
	for (let n = 0; n < e.length; n++) e[n](t);
}
function reporterBlocksSource(e, t, n) {
	const i = e.ue;
	if (i & 64) return false;
	if (i & 32) {
		let t = e;
		while (t && t.ue & 32) t = t._parent;
		let i = t && (t.Ge || (t.T & 1048576 ? activeTransition : null));
		if (!i || (i = currentTransition(i)).Tt === true || i === n) return false;
	}
	for (let t = e.C; t; t = t._parent) if (t.ee & 1 && !t.L) return false;
	if (e.o?.ae?.has(t)) return true;
	const s = e.ot;
	for (let n = s === null ? null : e.Se; n; n = n === s ? null : n.de) {
		let e = n.Ee;
		while (e) {
			if (e === t || e.Te === t || e.o?.ae?.has(t)) return true;
			e = e.o?.Ht;
		}
	}
	return !!(e.S & 1 && e.o?._ instanceof NotReadyError && e.o?._.source === t);
}
function sourceObserved(e, t, n) {
	const i = e.oe.get(t);
	let s = false;
	for (const e of i ?? []) {
		if (reporterBlocksSource(e, t, n)) return true;
		if (n && e.ue & 32) s = true;
		else i.delete(e);
	}
	if (!s) e.oe.delete(t);
	return false;
}
function transitionComplete(e) {
	if (e.Tt) return true;
	if (e.pe.length) return false;
	let t = true;
	for (const n of e.oe.keys()) if (sourceObserved(e, n, e) && n.o?.ae?.size) {
		t = false;
		break;
	}
	if (t && GlobalQueue.Nn?.(e)) t = false;
	t && (e.Tt = true);
	return t;
}
function currentTransition(e) {
	while (e.Tt && typeof e.Tt === "object") e = e.Tt;
	return e;
}
function waitingTransition(e) {
	for (const t of transitions) if (sourceObserved(t, e)) return t;
	return null;
}
function enterWaiting(e) {
	for (const t of transitions) if (sourceObserved(t, e)) globalQueue.initTransition(t);
}
function runInTransition(e, t) {
	const n = activeTransition;
	try {
		activeTransition = currentTransition(e);
		return t();
	} finally {
		activeTransition = n;
	}
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/heap.js
function queueFor(e) {
	return e.ue & 32 ? zombieQueue : dirtyQueue;
}
function enqueueSub(e) {
	const E = queueFor(e);
	if (E.et > e.tt) E.et = e.tt;
	insertIntoHeap(e, E);
}
function actualInsertIntoHeap(e, E) {
	const t = (e._parent?.xt ? e._parent.Qt?.tt : e._parent?.tt) ?? -1;
	if (t >= e.tt) e.tt = t + 1;
	const n = e.tt;
	const I = E.eE[n];
	if (I === void 0) E.eE[n] = e;
	else {
		const E = I.Rt;
		E.At = e;
		e.Rt = E;
		I.Rt = e;
	}
	if (n > E.EE) E.EE = n;
}
function insertIntoHeap(e, E) {
	let t = e.ue;
	if (t & (8 | 4 | 1024)) return;
	if (t & 1) e.ue = t & -4 | 2 | 8;
	else {
		e.ue = t | 8;
		if (E.tE) markNode(e);
	}
	if (!(t & 16)) actualInsertIntoHeap(e, E);
}
function insertIntoHeapHeight(e, E) {
	let t = e.ue;
	if (t & (8 | 4 | 16 | 1024)) return;
	e.ue = t | 16;
	actualInsertIntoHeap(e, E);
}
function deleteFromHeap(e, E) {
	const t = e.ue;
	if (!(t & (8 | 16))) return;
	e.ue = t & -25;
	const n = e.tt;
	if (e.Rt === e) E.eE[n] = void 0;
	else {
		const t = e.At;
		const I = E.eE[n];
		const o = t ?? I;
		if (e === I) E.eE[n] = t;
		else e.Rt.At = t;
		o.Rt = e.Rt;
	}
	e.Rt = e;
	e.At = void 0;
}
function markHeap(e) {
	if (e.tE) return;
	e.tE = true;
	for (let E = 0; E <= e.EE; E++) for (let t = e.eE[E]; t !== void 0; t = t.At) if (t.ue & 8) markNode(t);
}
function markNode(e, E = 2) {
	const t = e.ue;
	if ((t & (1 | 2)) >= E) return;
	e.ue = t & -4 | E;
	for (let E = e.u; E !== null; E = E.Ne) markNode(E._e, 1);
	if (e.T & 4096) for (let E = e.o.i; E !== null; E = E.De) for (let e = E.u; e !== null; e = e.Ne) markNode(e._e, 1);
}
function runHeap(e, E) {
	e.tE = false;
	for (e.et = 0; e.et <= e.EE; e.et++) {
		let t = e.eE[e.et];
		while (t !== void 0) {
			if (t.ue & 8) E(t);
			else adjustHeight(t, e);
			t = e.eE[e.et];
		}
	}
	e.EE = 0;
}
function adjustHeight(e, E) {
	deleteFromHeap(e, E);
	let t = e.tt;
	for (let E = e.Se; E; E = E.de) {
		const e = E.Ee;
		const n = e.Te || e;
		if (n.ce && n.tt >= t) t = n.tt + 1;
	}
	if (e.tt !== t) {
		e.tt = t;
		for (let E = e.u; E !== null; E = E.Ne) insertIntoHeapHeight(E._e, queueFor(E._e));
	}
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/owner.js
function markDisposal(e) {
	let t = e.Xe;
	while (t) {
		const e = t.ue;
		t.ue = e | 32;
		if (e & (8 | 16)) {
			deleteFromHeap(t, e & 32 ? zombieQueue : dirtyQueue);
			if (e & 8) insertIntoHeap(t, zombieQueue);
			else insertIntoHeapHeight(t, zombieQueue);
		}
		markDisposal(t);
		t = t.$e;
	}
}
function disposeChildren(e, t = false, n) {
	const i = e.ue;
	if (i & 64) return;
	if (t) {
		e.ue = i | 64;
		const t = e;
		if (t.o?.je || t.o?.xe) GlobalQueue.En(t);
		if (t.T & 2048) t.o.bt.forEach(GlobalQueue.En);
		const n = t.Ge;
		if (n && t.S & 1 && !wokenTransitions.includes(n)) wokenTransitions.push(n), schedule();
	}
	if (t && e.ce && e.o !== null) e.o.Re = null;
	let o = n ? e.o?.lt ?? null : e.Xe;
	while (o) {
		const e = o.$e;
		const t = o;
		t.T &= ~32;
		deleteFromHeap(t, queueFor(t));
		clearDeps(t);
		disposeChildren(o, true);
		o = e;
	}
	if (n) {
		if (e.o !== null) e.o.lt = null;
	} else {
		e.Xe = null;
		e.ut = 0;
	}
	if (t && !n && !(i & 32) && e._parent !== null && !(e._parent.ue & 64)) {
		const t = e.Dt;
		const n = e.$e;
		if (t !== null) t.$e = n;
		else e._parent.Xe = n;
		if (n !== null) n.Dt = t;
		e.Dt = null;
	}
	runDisposal(e, n);
	if (t && e.yt) {
		const t = e.yt;
		e.yt = void 0;
		t();
	}
}
function runDisposal(e, t) {
	let n = t ? e.o?.it : e.ke;
	if (!n) return;
	if (Array.isArray(n)) for (let e = 0; e < n.length; e++) {
		const t = n[e];
		t.call(t);
	}
	else n.call(n);
	if (t) {
		if (e.o !== null) e.o.it = null;
	} else e.ke = null;
}
function childId(e, t) {
	let n = e;
	while (n.T & 4 && n._parent) n = n._parent;
	if (n.id != null) return formatId(n.id, t ? n.ut++ : n.ut);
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
	if (!context.ke) context.ke = e;
	else if (Array.isArray(context.ke)) context.ke.push(e);
	else context.ke = [context.ke, e];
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
		xt: true,
		Qt: t?.xt ? t.Qt : t,
		Xe: null,
		$e: null,
		Dt: null,
		ke: null,
		C: t?.C ?? globalQueue,
		ze: t?.ze || defaultContext,
		ut: 0,
		o: null,
		_parent: t,
		dispose: disposeRootSelf
	};
	if (t) {
		const e = t.Xe;
		if (e === null) t.Xe = i;
		else {
			i.$e = e;
			e.Dt = i;
			t.Xe = i;
		}
	}
	return i;
}
function createRoot(e, t) {
	const n = createOwner(t);
	return runWithOwner(n, () => e(() => n.dispose()));
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/graph.js
function unlinkSubs(e) {
	const n = e.Ee;
	const l = e.de;
	const o = e.Ne;
	const s = e.rn;
	if (o !== null) o.rn = s;
	else n.Gt = s;
	if (s !== null) s.Ne = o;
	else {
		n.u = o;
		if (o === null) {
			if (n.T & 262144) slotUnobservedHook(n);
			else n.o?.Pt?.();
			const e = n;
			e.ce && e.T & 32 && !(e.ue & 32) && !(e.S & 1) && unobserved(e);
		}
	}
	return l;
}
function trimStaleDeps(e) {
	const n = e.ot;
	let l = n !== null ? n.de : e.Se;
	if (l !== null) {
		do
			l = unlinkSubs(l);
		while (l !== null);
		if (n !== null) n.de = null;
		else e.Se = null;
	}
}
function clearDeps(e) {
	let n = e.Se;
	if (!n) return;
	do
		n = unlinkSubs(n);
	while (n !== null);
	e.Se = null;
	e.ot = null;
}
function unobserved(e) {
	deleteFromHeap(e, queueFor(e));
	clearDeps(e);
	disposeChildren(e, true);
}
var dormantNodes = /* @__PURE__ */ new Set();
function sweepDormant() {
	if (dormantNodes.size === 0) return;
	for (const e of dormantNodes) if (!e.u && e.T & 32 && !(e.S & 1) && !(e.ue & (64 | 32))) unobserved(e);
	dormantNodes.clear();
}
function link(e, n, l = false) {
	const o = n.ot;
	if (o !== null && o.Ee === e) {
		o.He &&= l;
		return;
	}
	let s = null;
	const t = n.ue & 4;
	if (t) {
		s = o !== null ? o.de : n.Se;
		if (s !== null && s.Ee === e) {
			s.qe = n.Ze;
			n.ot = s;
			s.He = l;
			return;
		}
	}
	const r = e.Gt;
	if (r !== null && r._e === n && (!t || r.qe === n.Ze)) {
		if (t) r.He &&= l;
		else r.He = l;
		return;
	}
	const u = n.ot = e.Gt = {
		Ee: e,
		_e: n,
		de: s,
		rn: r,
		Ne: null,
		qe: n.Ze,
		He: l
	};
	if (o !== null) o.de = u;
	else n.Se = u;
	if (r !== null) r.Ne = u;
	else e.u = u;
	bumpNotifyEpoch();
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/async.js
function addPendingSource(e, n) {
	if (e.o?.ae?.has(n)) return false;
	(ext(e).ae ??= /* @__PURE__ */ new Set()).add(n);
	return true;
}
function removePendingSource(e, n) {
	const t = e.o?.ae;
	if (!t?.delete(n)) return false;
	if (!t.size) e.o.ae = void 0;
	return true;
}
function clearPendingSources(e) {
	if (e.o !== null) e.o.ae = void 0;
}
function retryReaches(e, n) {
	for (let t = e.Se; t; t = t.de) {
		const e = t.Ee.Te || t.Ee;
		if (e === n || e.o?.ae?.has(n)) return true;
	}
	return false;
}
function parkLoadingWindow(e, n) {
	ext(e).Ie = true;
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
	for (let t = e.u; t !== null; t = t.Ne) n(t._e, t);
	for (let t = e.o?.i ?? null; t !== null; t = t.De) for (let e = t.u; e !== null; e = e.Ne) n(e._e, e);
}
function releaseIfSettledUnobserved(e) {
	e.ce && e.T & 32 && !e.u && !(e.ue & 32) && !(e.S & 1) && unobserved(e);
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
	const i = /* @__PURE__ */ new Set();
	const o = GlobalQueue.Oe;
	const settle = (s) => {
		if (i.has(s)) return;
		if (n !== e && retryReaches(s, n)) return;
		if (!removePendingSource(s, n)) return;
		i.add(s);
		s.Pe = clock;
		const u = s.o?.ae?.values().next().value;
		const l = s.S & 2;
		if (u) {
			if (!l) setPendingError(s, u);
			o?.(s);
		} else {
			s.S &= ~1;
			if (!l) setPendingError(s);
			o?.(s);
			if (s.o?.Ie) {
				enqueueSub(s);
				t = true;
			}
			if (s.o !== null) s.o.Ie = false;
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
	const n = e.o?.Ae;
	if (n != null) {
		e.o.Ae = null;
		n();
	}
}
function handleAsync(e, n, t) {
	let r = false;
	let i = false;
	if (typeof n === "object" && n !== null) untrack(() => {
		r = n[Symbol.asyncIterator];
		i = !r && isThenable(n);
	});
	if (!i && !r) {
		if (e.o !== null) e.o.Re = null;
		e.ge = false;
		return n;
	}
	ext(e).Re = n;
	e.o.ae = void 0;
	const o = origin;
	let s;
	const settleTransition = () => {
		let n = resolveTransition(e);
		if (e.o?.Ue) n = waitingTransition(e) ?? n;
		if (n && e.S & 4 && !currentTransition(n).oe.has(e)) {
			e.Ge = null;
			return;
		}
		globalQueue.initTransition(n);
		enterWaiting(e);
	};
	const handleError = (t) => {
		if (e.o?.Re !== n) return;
		let r = t instanceof NotReadyError;
		if (r && e.ge) {
			if (e.o !== null) e.o.Re = null;
			parkLoadingWindow(e, t);
			e.Pe = clock;
			return;
		}
		settleTransition();
		notifyStatus(e, r ? 1 : 2, t);
		if (r) settlePendingSource(e);
		e.Pe = clock;
		if (!r) releaseSettledDependents(e);
	};
	const asyncWrite = (r, i) => {
		if (e.o?.Re !== n) return;
		if (e.ue & (2 | 128)) return;
		setOrigin(o);
		settleTransition();
		const s = !!(e.S & 4);
		const u = e.o?.be;
		landStatus(e);
		if (u) e.o.be = true;
		const l = resolveLane(e);
		if (l) l.ye.delete(e);
		if (t) {
			try {
				t(r);
			} catch (e) {
				handleError(e);
				return;
			}
			if (s) landStatus(e, true);
		} else if (e.o?.Ce !== void 0 && !(l && e.T & 8388608)) {
			if (e.ve === NOT_PENDING) queuePendingNode(e);
			e.ve = r;
			GlobalQueue.me?.(e, r);
			if (!hasActiveOverride(e)) insertSubs(e);
			else GlobalQueue.we(e, r);
			e.Pe = clock;
		} else if (l) {
			const n = e.Le;
			const t = hasActiveOverride(e) ? unwrapOverride(e.o.Ce) : e.Qe;
			const i = e.Fe;
			try {
				if (!n && s || !i || !i(r, t)) {
					if (n) e.Qe = r;
					else GlobalQueue.Ve(e, r, l);
					e.Pe = clock;
					GlobalQueue.me?.(e, r);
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
		if (e.ve === NOT_PENDING) {
			e.ge = false;
			if (u) e.o.be = false;
			trimStaleDeps(e);
		}
		settlePendingSource(e);
		schedule();
		flush();
		i?.();
	};
	const settleAutodispose = () => {
		if (e.T & 32 && !e.u && !(e.S & 1)) {
			unobserved(e);
			return true;
		}
		return false;
	};
	const consumeIterator = (t, r) => {
		const i = t[Symbol.asyncIterator]();
		let o = false;
		let u = false;
		let l = !r;
		const close = () => {
			if (u) return;
			u = true;
			try {
				const e = i.return?.();
				if (isThenable(e)) e.then(void 0, () => {});
			} catch {}
		};
		r ? r(close) : cleanup(close);
		ext(e).Ae = close;
		const iterateOrRelease = () => {
			if (!settleAutodispose()) iterate();
		};
		const iterate = () => {
			let t, r, f = false, a = false, c = true;
			const S = i.next();
			(isThenable(S) ? S : { then: (e) => void e(S) }).then((r) => {
				if (c && l) {
					t = r;
					f = true;
					if (r.done) u = true;
				} else if (e.o?.Re !== n) return;
				else if (!r.done) {
					o = true;
					asyncWrite(r.value, iterateOrRelease);
				} else {
					u = true;
					if (o) {
						schedule();
						flush();
					} else asyncWrite(void 0);
					settleAutodispose();
				}
			}, (t) => {
				if (c && l) {
					r = t;
					a = true;
				} else if (e.o?.Re === n) {
					u = true;
					handleError(t);
					settleAutodispose();
				}
			});
			c = false;
			if (a) {
				u = true;
				handleError(r);
				if (l) throw r;
				return true;
			}
			if (f && !t.done) {
				s = t.value;
				o = true;
				return iterate();
			}
			return f && t.done;
		};
		const f = iterate();
		l = false;
		return o || f;
	};
	let u = null;
	const flattenIfIterable = (e, n) => {
		let t = false;
		if (typeof e === "object" && e !== null) untrack(() => {
			t = e[Symbol.asyncIterator];
		});
		if (!t) return false;
		const r = consumeIterator(e, n);
		if (!n) u = r;
		return true;
	};
	if (i) {
		let t = false, r = false, i, o = true;
		const registerDeferredClose = (n) => {
			if (!e.ke) e.ke = n;
			else if (Array.isArray(e.ke)) e.ke.push(n);
			else e.ke = [e.ke, n];
		};
		n.then((r) => {
			if (o) {
				s = r;
				t = true;
			} else if (e.o?.Re === n && !(e.ue & 64) && flattenIfIterable(r, registerDeferredClose));
			else {
				asyncWrite(r);
				settleAutodispose();
			}
		}, (e) => {
			if (o) {
				i = e;
				r = true;
			} else {
				handleError(e);
				settleAutodispose();
			}
		});
		o = false;
		if (r) {
			handleError(i);
			throw i;
		} else if (!t) {
			if (e.ge) return e.Qe;
			globalQueue.initTransition(resolveTransition(e));
			throw new NotReadyError(context);
		} else if (!flattenIfIterable(s)) e.ge = false;
	}
	if (r) flattenIfIterable(n);
	if (u !== null) {
		if (!u) {
			if (e.ge) return e.Qe;
			globalQueue.initTransition(resolveTransition(e));
			throw new NotReadyError(context);
		}
		e.ge = false;
	}
	return s;
}
function clearStatus(e, n = false) {
	if (e.o?.ae) clearPendingSources(e);
	if (e.o?.Ie) {
		if (e.o !== null) e.o.Ie = false;
	}
	if (e.o !== null) e.o.be = false;
	e.S = n ? 0 : e.S & 4;
	if (e.o?._) setPendingError(e);
	if (e.o?.je || e.o?.xe) GlobalQueue.Oe(e);
	if (e.o?.i && e.T & 2048 && GlobalQueue.Me !== null) GlobalQueue.Me(e);
	const t = statusNotifierOf(e);
	if (t) t.call(e);
}
function landStatus(e, n = false) {
	const t = e.o?.ae;
	if (t && (t.delete(e), t.size)) {
		e.o.Ie = false;
		if (n) e.S = 1;
		setPendingError(e, t.values().next().value);
	} else clearStatus(e, n);
}
function notifyStatus(e, n, t, r, i) {
	if (n === 2 && !(t instanceof StatusError) && !(t instanceof NotReadyError)) t = new StatusError(e, t);
	const o = n === 1 && t instanceof NotReadyError ? t.source : void 0;
	const s = o === e;
	const u = n === 1 && e.o?.Ce !== void 0 && !(e.T & 8388608) && !s;
	const l = u && hasActiveOverride(e);
	if (!r) {
		if (i) assignOrMergeLane(e, i);
		if (n === 1 && o) {
			addPendingSource(e, o);
			if (!(e.S & 1)) e.T &= ~CONFIG_INPUTS_PUBLISHED;
			e.S = 1 | e.S & 4;
			setPendingError(e, o, t);
		} else {
			clearPendingSources(e);
			e.S = n | (n !== 2 ? e.S & 4 : 0);
			ext(e)._ = t;
		}
		GlobalQueue.Oe?.(e);
		if (e.o?.i && e.T & 2048 && GlobalQueue.Me !== null) GlobalQueue.Me(e);
	}
	const f = r || l;
	const a = r || u ? void 0 : i;
	const c = statusNotifierOf(e);
	if (c) {
		if (r && n === 1) return;
		if (f) c.call(e, n, t);
		else c.call(e);
		return;
	}
	forEachDependent(e, (e, r) => {
		e.Pe = clock;
		if (n === 1 && r.qe !== e.Ze) {
			enqueueSub(e);
			schedule();
			return;
		}
		if (n === 1 && o && !e.o?.ae?.has(o) || n !== 1 && (e.o?._ !== t || e.o?.ae)) {
			if (r.He && n !== 1 && !(t instanceof NotReadyError)) {
				enqueueSub(e);
				schedule();
				return;
			}
			if (!f) e.Ge ? o && !e.Le && (e.S & 1 || e.ve !== NOT_PENDING) && globalQueue.initTransition(e.Ge) : queuePendingNode(e);
			notifyStatus(e, n, t, f, a);
		}
	});
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/core.js
GlobalQueue.We = (e) => {
	if (e.Le === 3) {
		deleteFromHeap(e, queueFor(e));
		e.Ye = true;
		e.C.enqueue(2, e.Ke);
	} else recompute(e);
};
GlobalQueue.Be = disposeChildren;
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
		if (e.Je) return true;
		e = e._parent;
	}
	return false;
}
function recompute(e, t = false) {
	bumpNotifyEpoch();
	const n = e.Le;
	if (!t) {
		if (e.Ge && !n && activeTransition !== e.Ge) globalQueue.initTransition(e.Ge);
		deleteFromHeap(e, queueFor(e));
		if (e.o !== null) {
			e.o.Re = null;
			releaseFlightTeardown(e);
		}
		if (n === 3 || e.T & 1048576) disposeChildren(e);
		else if (e.Xe !== null || e.ke !== null) {
			markDisposal(e);
			const t = ext(e);
			t.it = e.ke;
			t.lt = e.Xe;
			e.ke = null;
			e.Xe = null;
			e.ut = 0;
		}
	}
	let i = !!(e.ue & 128);
	const l = (e.T & (128 | 8388608)) !== 0 && e.o?.Ce !== NOT_PENDING && e.o?.Ce !== void 0;
	const u = !!(e.S & 4);
	const o = e.S & 2 ? e.o?._ : void 0;
	const s = (e.S & 1) !== 0;
	const r = s ? e.o?.ae : void 0;
	const a = e.o?.ae?.has(e);
	const c = (e.ue & REACTIVE_REASK) !== 0;
	const f = e.ge;
	const _ = stagedEntry;
	stagedEntry = null;
	const N = context;
	context = e;
	e.ot = null;
	e.Ze++;
	e.ue = 4;
	e.Pe = clock;
	let d = e.ve === NOT_PENDING ? e.Qe : e.ve;
	let E = e.tt;
	let I = false;
	let T = tracking;
	let S = currentOptimisticLane;
	tracking = true;
	const O = latestReadActive;
	latestReadActive = false;
	if (!n) currentOptimisticLane = null;
	if (i) {
		const t = GlobalQueue.st(e, true);
		if (t) currentOptimisticLane = t;
		else if (t === false) i = false;
	} else if (e.T & 8388608) {
		const t = GlobalQueue.st(e, true);
		if (t) {
			i = true;
			currentOptimisticLane = t;
		}
	} else if (activeTransition && !t && activeTransition.rt.length) {
		const t = GlobalQueue.st(e, false);
		if (t) {
			i = true;
			currentOptimisticLane = t;
		}
	}
	const C = n && n !== 2;
	const A = stale;
	if (C) stale = true;
	if (n && activeTransition !== null && activeTransition.ct.size) activeTransition.ct.delete(e);
	try {
		if (e.T & 64) {
			d = e.ce(d);
			if (e.o !== null) e.o.Re = null;
			e.ge = false;
		} else {
			const t = e.o?.Re;
			const n = e.ce(d);
			const i = typeof n === "object" && n !== null;
			const l = e.o?.Re !== t;
			d = l || !i ? n : handleAsync(e, n);
			if (!l && !i) {
				if (e.o !== null) e.o.Re = null;
				e.ge = false;
			}
		}
		if (e.S !== 0 || e.o !== null) clearStatus(e, t && stagedEntry === null);
		if (e.T & 1024 && e.o?.Ue) GlobalQueue.ft(e);
	} catch (t) {
		const n = t instanceof NotReadyError;
		if (n && e.ge) parkLoadingWindow(e, t);
		else {
			if (n && currentOptimisticLane) GlobalQueue._t(e);
			let i = false;
			if (n) {
				ext(e).Ie = true;
				if (GlobalQueue.Nt !== null) i = GlobalQueue.Nt(e, c);
			}
			notifyStatus(e, n ? 1 : 2, t, void 0, n ? e.o?.Ue : void 0);
			if (n && a && !e.o?.Re) settlePendingSource(e);
			if (n && r) {
				for (const t of r) if (t !== e && !e.o?.ae?.has(t)) settlePendingSource(e, t);
			}
			if (i) GlobalQueue.k(e);
		}
	} finally {
		tracking = T;
		latestReadActive = O;
		if (C) stale = A;
		I = (e.ue & REACTIVE_MISSED_WAKE) !== 0;
		e.ue = 0 | (t ? e.ue & 256 : 0);
		context = N;
	}
	const p = stagedEntry;
	stagedEntry = _;
	if (!e.o?._) {
		const s = l ? unwrapOverride(e.o?.Ce) : i || e.ve === NOT_PENDING ? e.Qe : e.ve;
		let c = false;
		try {
			c = !n && u || !e.Fe || !e.Fe(s, d);
		} catch (t) {
			notifyStatus(e, 2, t);
		}
		if (n && c) {
			e.Ye = !e.o?._;
			if (!t) {
				e.C.enqueue(n, e.dt ??= GlobalQueue.Et.bind(null, e));
				let t = e.It;
				if (t !== activeTransition) {
					e.It = activeTransition;
					if (t !== null && (t = currentTransition(t)) !== activeTransition && !t.Tt) {
						(t.St ??= []).push(e);
						if (activeTransition !== null) (activeTransition.St ??= []).push(e);
					}
				}
			}
		}
		if (e.o?._);
		else if (c) {
			const u = l ? e.o?.Ce : void 0;
			if (t && p === null || n && p === null && (activeTransition !== e.Ge || activeTransition === null || e.T & 32768) || i) {
				if (i && !n && currentOptimisticLane !== null) GlobalQueue.Ve(e, d, currentOptimisticLane);
				else e.Qe = d;
				if (i) e.ve = NOT_PENDING;
			} else {
				e.ve = d;
				if (p !== null) {
					e.Ge = p;
					p.Ot.push(e);
					if (n) p.ct.add(e);
				}
				if (f) e.ge = true;
				if (e.T & 256 && GlobalQueue.me !== null) GlobalQueue.me(e, d);
			}
			if (e.u !== null && (!l || i || e.o?.Ce !== u)) insertSubs(e, i || l);
			else if (l && !i && e.o.Ct !== clock) GlobalQueue.we(e, d);
		} else if (l) {
			if (e.ve === NOT_PENDING) queuePendingNode(e);
			e.ve = d;
			if (f) e.ge = true;
			GlobalQueue.we(e, d);
		} else if (e.tt != E) for (let t = e.u; t !== null; t = t.Ne) insertIntoHeapHeight(t._e, queueFor(t._e));
		if (!c && !e.o?._) {
			if (o !== void 0) settleErroredDependents(e, o);
			if (r) {
				for (const t of r) if (t !== e) settlePendingSource(e, t);
			}
		}
		if (a && !(e.S & (1 | 4))) settlePendingSource(e);
	}
	const R = e.ot;
	if (n && (s && !(e.S & 1) || (R === null ? e.Se !== null : R.de !== null))) wakeParked();
	if (!e.o?._ && e.ve === NOT_PENDING && !(n && e.Ye)) {
		if (t || i || n === 3) trimStaleDeps(e);
		else if (e.ot?.de ?? e.Se) heldTrims.push(e);
	}
	currentOptimisticLane = S;
	let D = (e.ve !== NOT_PENDING || e.o !== null && (e.o.lt !== null || e.o.it !== null) || (e.S & (1 | 4)) !== 0) && (!t || p !== null || (e.S & 1) !== 0);
	if (D && (!e.Ge || l)) queuePendingNode(e);
	else if (D && activeTransition === null && !(e.S & (1 | 4))) {
		D = false;
		disposeChildren(e, false, true);
	}
	if (D) e.T |= CONFIG_HELD_CHILDREN;
	else e.T &= ~CONFIG_HELD_CHILDREN;
	if (e.Ge && n && activeTransition !== e.Ge && p === null) {
		const t = e.It;
		runInTransition(e.Ge, () => recompute(e));
		e.It = t;
	}
	if (I) {
		enqueueSub(e);
		schedule();
	}
}
function updateIfNecessary(e) {
	if (e.ue & (4 | 64)) return;
	if (e.ue & 1) for (let t = e.Se; t; t = t.de) {
		const n = t.Ee;
		const i = n.Te || n;
		if (i.ce) updateIfNecessary(i);
		if (e.ue & 2) break;
	}
	if (e.ue & (2 | 128) || e.o?._ && e.Pe < clock && !e.o?.Re) recompute(e);
	e.ue = e.ue & (256 | 8 | 16);
}
function computed(e, t) {
	const n = t?.transparent ?? false;
	const i = t !== null && typeof t === "object" && "loadingValue" in t;
	const l = {
		id: inheritId(t, n, context),
		T: (n ? 4 : 0) | (t?.ownedWrite ? 1 : 0) | (!context || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.Z ? 2 : 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		Fe: t?.equals ?? isEqual,
		ke: null,
		C: context?.C ?? globalQueue,
		ze: context?.ze ?? defaultContext,
		ut: 0,
		ce: e,
		Qe: i ? t.loadingValue : void 0,
		tt: 0,
		At: void 0,
		Rt: null,
		Se: null,
		ot: null,
		Ze: 0,
		u: null,
		Gt: null,
		_parent: context,
		$e: null,
		Dt: null,
		Xe: null,
		ue: t?.lazy ? 512 : 0,
		S: i ? 0 : 4,
		Pe: clock,
		ve: NOT_PENDING,
		Ge: null,
		ht: -1,
		ge: i,
		o: null
	};
	if (t?.unobserved) ext(l).Pt = t.unobserved;
	setupComputedNode(l, t);
	return l;
}
function ext(e) {
	return e.o ??= {
		Ce: void 0,
		Ft: void 0,
		Ct: 0,
		gt: NOT_PENDING,
		vt: 0,
		Ue: void 0,
		je: void 0,
		xe: void 0,
		Ht: void 0,
		t: 0,
		Re: null,
		Ae: null,
		_: void 0,
		Ie: void 0,
		ae: void 0,
		h: void 0,
		be: false,
		i: null,
		Pt: void 0,
		nt: void 0,
		it: null,
		lt: null,
		bt: void 0
	};
}
function createEffectNode(e, t, n, i, l) {
	const u = l?.transparent ?? false;
	const o = {
		id: inheritId(l, u, context),
		T: (u ? 4 : 0) | (l?.ownedWrite ? 1 : 0) | (l?.sync ? 64 : 0) | (l?.kt ?? 0) | (snapshotCaptureActive && ownerInSnapshotScope(context) ? 8 : 0),
		Fe: false,
		ke: null,
		C: context?.C ?? globalQueue,
		ze: context?.ze ?? defaultContext,
		ut: 0,
		ce: e,
		Qe: void 0,
		tt: 0,
		At: void 0,
		Rt: null,
		Se: null,
		ot: null,
		Ze: 0,
		u: null,
		Gt: null,
		_parent: context,
		$e: null,
		Dt: null,
		Xe: null,
		ue: 512,
		S: 4,
		Pe: clock,
		ve: NOT_PENDING,
		Ge: null,
		ht: -1,
		ge: false,
		Ye: false,
		Ut: void 0,
		Lt: t,
		Vt: n,
		yt: void 0,
		Le: i,
		It: null,
		o: null
	};
	if (l?.unobserved) ext(o).Pt = l.unobserved;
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
	return e.Le ? effectStatusNotify ?? void 0 : void 0;
}
var lazyOptions = { lazy: true };
function setupComputedNode(e, t) {
	e.Rt = e;
	const n = context?.xt ? context.Qt : context;
	if (context) {
		const t = context.Xe;
		if (t === null) context.Xe = e;
		else {
			e.$e = t;
			t.Dt = e;
			context.Xe = e;
		}
	}
	if (n) e.tt = n.tt + 1;
	if (GlobalQueue.wt !== null) GlobalQueue.wt(e);
	!t?.lazy && recompute(e, true);
	if (snapshotCaptureActive && !t?.lazy) {
		if (!(e.S & 1) && !(e.T & 2)) {
			ext(e).nt = e.Qe === void 0 ? NO_SNAPSHOT : e.Qe;
			e.T |= 512;
			snapshotSources.add(e);
		}
	}
}
function signal(e, t, n = null) {
	const i = {
		Fe: t?.equals ?? isEqual,
		T: (t?.ownedWrite ? 1 : 0) | (t?.Z ? 2 : 0),
		Qe: e,
		u: null,
		Gt: null,
		Pe: clock,
		Te: n,
		De: n?.o?.i || null,
		Mt: null,
		ve: NOT_PENDING,
		Ge: null,
		ht: -1,
		o: null
	};
	if (t?.unobserved) ext(i).Pt = t.unobserved;
	if (n) linkFirewallChild(n, i);
	if (snapshotCaptureActive && !(i.T & 2) && !((n?.S ?? 0) & 1)) {
		ext(i).nt = e === void 0 ? NO_SNAPSHOT : e;
		i.T |= 512;
		snapshotSources.add(i);
	}
	return i;
}
var slotUnobservedHook;
function linkFirewallChild(e, t) {
	const n = t.De;
	if (n !== null) n.Mt = t;
	ext(e).i = t;
	e.T |= CONFIG_FW_CHILDREN;
}
function isEqual(e, t) {
	return e === t;
}
function untrack(e, t) {
	if (GlobalQueue.Yt === null && !tracking && true) return e();
	const n = tracking;
	tracking = false;
	try {
		if (GlobalQueue.Yt !== null) return GlobalQueue.Yt(e);
		return e();
	} finally {
		tracking = n;
	}
}
var spectating = false;
function spectate(e) {
	const t = spectating;
	spectating = true;
	try {
		return untrack(e);
	} finally {
		spectating = t;
	}
}
function prepareComputed(e, t) {
	if (e.ue & 512) {
		e.ue &= ~512;
		recompute(e, true);
	} else if (e.ue & 64) {
		if (e.T & 32) recompute(e, true);
	} else if (t) updateIfNecessary(e);
}
function recordStaleReplay(e, t) {
	const n = t.It;
	if (n == null || currentTransition(n) !== e) e.ct.add(t);
}
function ownsHold(e) {
	return activeTransition !== null && currentTransition(e) === currentTransition(activeTransition);
}
function heldFromStale(e, t) {
	const n = e.Ge;
	if (n === null || ownsHold(n)) return false;
	const i = currentTransition(n);
	recordStaleReplay(i, t);
	const l = i.oe.get(e);
	if (l) l.add(t);
	else if (e.S & 1) runInTransition(i, () => t.C.notify(t, 1, 1, e.o._));
	return true;
}
var stagedEntry = null;
function enterStagedRead(e, t = e.Ge) {
	if (!t || t === activeTransition || pendingCheckActive) return;
	if (e?.o?.Ht || context?.o?.Ht) return;
	const n = context;
	if (activeTransition === null && !globalQueue.Kt) {
		if (GlobalQueue.jt) return;
		if (n.ue & 4 && !(n.T & 128) && (stagedEntry === null || stagedEntry === t)) {
			stagedEntry = t;
			return;
		}
	}
	globalQueue.initTransition(t);
}
function readerSeesCommitted(e, t, n, i) {
	return !!(!t || currentOptimisticLane !== null && GlobalQueue.Bt(e, n, t) || e.ve === NOT_PENDING || t.T & 16 || stale && !i && heldFromStale(e, t) || e.T & 131072 && !latestReadActive && !(t.T & 8192));
}
var unflushedStaged = false;
function markUnflushedStaged() {
	unflushedStaged = true;
}
function unflushedValue(e, t = e.Qe) {
	if (globalQueue.Kt || e.ve === NOT_PENDING || e.T & 4194304 || e.o?.Ht) return NOT_PENDING;
	if (e.Ge === null || e.T & 16777216) return t;
	return e.o === null ? NOT_PENDING : e.o.gt;
}
var unflushedRewrites = [];
var promotedWrites = [];
function unflushedOverride(e) {
	return !globalQueue.Kt && e.o?.Ct === clock && !e.o?.Ht;
}
function hasActiveOverride(e) {
	const t = e.o;
	return t !== null && t.Ce !== void 0 && t.Ce !== NOT_PENDING;
}
function visibleOverride(e) {
	return hasActiveOverride(e) && !unflushedOverride(e);
}
function markLateLinker(e) {
	e.ue |= REACTIVE_MISSED_WAKE;
	return true;
}
var unflushedCompanions = [];
function resyncUnflushedCompanions() {
	unflushedStaged = false;
	if (unflushedRewrites.length !== 0) {
		for (const e of unflushedRewrites) e.o.gt = NOT_PENDING;
		unflushedRewrites.length = 0;
	}
	if (promotedWrites.length !== 0) {
		for (const e of promotedWrites) e.T &= ~CONFIG_PROMOTED;
		promotedWrites.length = 0;
	}
	if (unflushedCompanions.length !== 0) {
		for (const e of unflushedCompanions) GlobalQueue.me(e, e.ve !== NOT_PENDING ? e.ve : e.Qe);
		unflushedCompanions.length = 0;
	}
}
function read(e) {
	if (latestReadActive) return GlobalQueue.zt(e);
	let t = context;
	if (t?.xt) t = t.Qt;
	const n = e;
	const i = e.Te;
	const l = i || e;
	if (pendingCheckActive) GlobalQueue.Jt(e, t, l, i);
	else if (typeof n.ce === "function") prepareComputed(e, false);
	if (!n.ce && l === e && e.o?.Ce === void 0 && e.o?.nt === void 0 && activeTransition === null && currentOptimisticLane === null && !snapshotCaptureActive && (!unflushedStaged || e.ve === NOT_PENDING) && true) {
		if (t && tracking) link(e, t);
		return !t || e.ve === NOT_PENDING || t.T & 16 || stale && heldFromStale(e, t) ? e.Qe : (enterStagedRead(e), e.ve);
	}
	if (t && tracking) {
		link(e, t, pendingCheckActive);
		if (l.ce) {
			const n = queueFor(e);
			if (l.tt >= n.et) {
				markNode(t);
				markHeap(n);
				updateIfNecessary(l);
			} else if (t.T & 65536) updateIfNecessary(l);
			const i = l.tt;
			if (i >= t.tt && e._parent !== t) t.tt = i + 1;
		}
	}
	if (l.S & 1) {
		if (t && !(stale && !(l.S & 4) && !(l.T & 2097152) && !(l.T & 1024 && GlobalQueue.Xt(l)) && heldFromStale(l, t))) {
			if (currentOptimisticLane === null || GlobalQueue.$t(l)) {
				if (!tracking && !spectating && e !== t) link(e, t);
				throw l.o?._;
			}
		} else if (!t && l.S & 4) throw l.o?._;
	}
	if (l.ce && l.S & 2) {
		if (tracking && !pendingCheckActive && l.Pe < clock) {
			recompute(l);
			return read(e);
		} else throw l.o?._;
	}
	if (snapshotCaptureActive && t && t.T & 8) {
		const n = e.o?.nt;
		if (n !== void 0) {
			const i = n === NO_SNAPSHOT ? void 0 : n;
			if ((e.ve !== NOT_PENDING ? e.ve : e.Qe) !== i) t.ue |= 256;
			return i;
		}
	}
	const u = serve(e, t, l, e.Qe);
	if (!t && l === e && typeof n.ce === "function" && e.T & 32 && !(l.S & 1) && !e.u && !visibleOverride(e)) {
		dormantNodes.add(e);
		schedule();
	}
	return u;
}
function serve(e, t, n, i) {
	if (hasActiveOverride(e)) {
		if (!(t && t.T & 8192) && !unflushedOverride(e)) {
			if (t && e.T & (1024 | 524288)) return GlobalQueue.en(e, t);
			return unwrapOverride(e.o?.Ce);
		}
		e.T |= CONFIG_AUTHORITATIVE_OBSERVED;
	}
	if (currentOptimisticLane !== null && activeTransition !== null && t !== null && GlobalQueue.tn(e, n, t)) return i;
	const l = e.ve !== NOT_PENDING && (e.S & 4) !== 0;
	if (l && !t) throw new NotReadyError(null);
	const u = t && unflushedStaged ? unflushedValue(e, i) : NOT_PENDING;
	if (u !== NOT_PENDING) {
		markLateLinker(t);
		if (pendingCheckActive) GlobalQueue.nn(e, u);
		return u;
	}
	const o = readerSeesCommitted(e, t, n, l) ? i : (enterStagedRead(e), e.ve);
	if (pendingCheckActive) GlobalQueue.nn(e, o);
	return o;
}
function stashHeldRewrite(e) {
	if (globalQueue.Kt) return;
	const t = ext(e);
	if (t.gt === NOT_PENDING) {
		t.gt = e.ve;
		unflushedRewrites.push(e);
		unflushedStaged = true;
	}
}
function notePromotedWrite(e) {
	if (globalQueue.Kt || e.T & 4194304) return;
	e.T |= CONFIG_PROMOTED;
	promotedWrites.push(e);
}
function setSignal(e, t) {
	if (e.Ge && activeTransition !== e.Ge) {
		if (globalQueue.Kt) globalQueue.initTransition(e.Ge);
		else {
			batchJoins.push(e.Ge);
			schedule();
		}
	}
	if (e.T & 128) {
		if (!projectionWriteActive) return GlobalQueue.ln(e, t);
		const n = e.o?.Ce;
		if (n !== void 0 && n !== NOT_PENDING) return GlobalQueue.un(e, t);
	}
	const n = e.ve === NOT_PENDING ? e.Qe : e.ve;
	if (typeof t === "function") t = t(n);
	if (!(!!(e.S & 4) || !e.Fe || !e.Fe(n, t))) return t;
	const l = e.ve !== NOT_PENDING;
	if (!l) queuePendingNode(e);
	else if (e.Ge !== null) stashHeldRewrite(e);
	e.ve = t;
	if (context !== null) notePromotedWrite(e);
	if (e.T & 256 && GlobalQueue.me !== null) {
		GlobalQueue.me(e, t);
		if (!globalQueue.Kt) unflushedCompanions.push(e);
	}
	if (e.ce !== void 0) e.Pe = clock;
	if (l && e.ht === notifyEpoch && currentOptimisticLane === null && !reaskArmed) return t;
	insertSubs(e);
	schedule();
	return t;
}
function suppressComputedRecompute(e) {
	deleteFromHeap(e, queueFor(e));
	if (!(e.ue & 1024) && e.ve === NOT_PENDING) {
		queuePendingNode(e);
		schedule();
	}
	e.ue = e.ue & -4 | REACTIVE_MANUAL_WRITE;
	e.sn = clock;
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
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/context.js
function createContext(e, t) {
	return {
		id: Symbol(t),
		defaultValue: e
	};
}
function getContext(e, t = getOwner()) {
	if (!t) throw new NoOwnerError();
	let r = t.ze[e.id];
	if (r === void 0) r = e.defaultValue;
	if (r === void 0) throw new ContextNotFoundError();
	return r;
}
function setContext(e, t, r = getOwner()) {
	if (!r) throw new NoOwnerError();
	r.ze = {
		...r.ze,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/effect.js
function effect(t, e, E, r) {
	const n = !!r?.user;
	const i = createEffectNode(t, e, E, n ? 2 : 1, r);
	recompute(i, true);
	!r?.defer && i.ve === NOT_PENDING && (i.Le === 2 || r?.schedule ? i.C.enqueue(i.Le, runEffect.bind(null, i)) : runEffect(i, 4));
}
function notifyEffectStatus(t, e) {
	const E = t !== void 0 ? t : this.S;
	const r = e !== void 0 ? e : this.o?._;
	if (E & 2) {
		this.C.notify(this, 1, 0);
		if (this.Le === 2) {
			if (this.S & 2) {
				this.Ye = true;
				this.C.enqueue(this.Le, this.dt ??= runEffect.bind(null, this));
			}
			return;
		}
		if (!this.C.notify(this, 2, 2)) {
			haltReactivity(unwrapStatusError(r));
			throw r;
		}
	} else if (this.Le === 1) this.C.notify(this, 1 | 2, E, r);
}
function runEffect(t, e) {
	if (!t.Ye || t.ue & 64) return;
	if (t.It !== null && !currentTransition(t.It).Tt && (e & 4 ? !t.o?.Ue : activeTransition !== null)) {
		t.C.enqueue(t.Le, t.dt);
		return;
	}
	if (t.S & 2 && t.Le === 2) {
		const e = unwrapStatusError(t.o?._);
		t.Ut = t.Qe;
		t.Ye = false;
		try {
			t.Vt ? t.Vt(e, () => {
				const e = t.yt;
				t.yt = void 0;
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
	const E = t.o?._ == null;
	const r = t.yt;
	t.yt = void 0;
	try {
		r?.();
		t.yt = t.Lt(t.Qe, t.Ut);
	} catch (e) {
		ext(t)._ = new StatusError(t, e);
		t.S |= 2;
		if (!t.C.notify(t, 2, 2)) {
			haltReactivity(e);
			throw e;
		}
	} finally {
		t.Ut = t.Qe;
		t.Ye = false;
		if (E) trimStaleDeps(t);
	}
}
GlobalQueue.Et = runEffect;
function trackedEffect(t, e) {
	const run = () => {
		if (!E.Ye || E.ue & 64) return;
		try {
			E.Ye = false;
			recompute(E);
		} finally {}
	};
	const E = computed(() => {
		const e = E.yt;
		E.yt = void 0;
		e?.();
		const r = staleValues(t);
		E.yt = r;
	}, {
		...e,
		lazy: true
	});
	E.yt = void 0;
	E.T = E.T & ~32 | 16;
	E.Ye = true;
	E.Le = 3;
	E.Ke = run;
	enqueueSub(E);
	schedule();
}
setEffectStatusNotify(notifyEffectStatus);

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/core/error-hooks.js
var ambientHook;
var reported = /* @__PURE__ */ new WeakSet();
function hookFor(e) {
	for (let n = e; n; n = n._parent) {
		const e = n[ROOT_ERROR_HOOK];
		if (e !== void 0) return e;
	}
	return ambientHook;
}
function labels(e) {
	const n = [];
	for (let o = e; o; o = o._parent) {
		const e = o._name;
		if (typeof e === "string" && e.length) n.push(e);
	}
	return n.length ? n.reverse() : void 0;
}
function reportClientError(e, n, o) {
	if (e !== null && (typeof e === "object" || typeof e === "function")) {
		if (reported.has(e)) return;
		reported.add(e);
	}
	const t = hookFor(n);
	if (t === void 0) return;
	const i = {};
	const f = labels(n);
	const c = labels(o) ?? f;
	if (c !== void 0) i.ownerPath = c;
	if (f !== void 0) i.boundaryPath = f;
	try {
		t(e, i);
	} catch (e) {
		console.error(e);
	}
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/signals.js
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
	t && !(t.T & 16) ? trackedEffect(() => untrack(e), void 0) : globalQueue.enqueue(2, function fire() {
		if (dirtyQueue.EE >= dirtyQueue.et) return globalQueue.enqueue(2, fire);
		e();
	});
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/store/store.js
var $TRACK = Symbol(0);
var $TARGET = Symbol(0);
var $PROXY = Symbol(0);
function ownEnumerableKeys(e) {
	return Reflect.ownKeys(e).filter((t) => Object.prototype.propertyIsEnumerable.call(e, t));
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/map.js
function mapArray(t, s, i) {
	const e = typeof i?.keyed === "function" ? i.keyed : void 0;
	const r = s.length > 1;
	const n = s;
	const o = {
		se: createOwner(),
		ts: 0,
		ss: t,
		es: [],
		rs: n,
		ns: [],
		hs: [],
		qt: e,
		fs: e || i?.keyed === false ? [] : void 0,
		cs: r && i?.keyed !== false ? [] : void 0,
		ls: i?.keyed === false,
		us: i?.fallback
	};
	const h = computed(updateKeyedMap.bind(o), void 0);
	o.se.Qt = h;
	h.T &= ~32;
	return accessor(h);
}
var pureOptions = { ownedWrite: true };
function trySmallMove(t, s, i, e) {
	const r = t.es;
	const n = t.ts - 1;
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
	const o = t.es;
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
	const a = t.ns;
	const l = t.hs;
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
	t.ns = u;
	t.hs = p;
	t.ts = i;
	t.es = s.slice(0);
	for (h = 0; h < e.length; h++) if (c === void 0 || !c[h]) l[e[h]].dispose();
	return true;
}
function updateKeyedMap() {
	const t = this.ss() || [], s = t.length;
	t[$TRACK];
	runWithOwner(this.se, () => {
		let i, e, r, n, o = this.fs ? this.ls ? () => {
			r[e] = signal(t[e], pureOptions);
			return this.rs(accessor(r[e]), e);
		} : () => {
			r[e] = signal(t[e], pureOptions);
			n && (n[e] = signal(e, pureOptions));
			return this.rs(accessor(r[e]), n ? accessor(n[e]) : void 0);
		} : this.cs ? () => {
			const s = t[e];
			n[e] = signal(e, pureOptions);
			return this.rs(s, accessor(n[e]));
		} : () => {
			const s = t[e];
			return this.rs(s);
		};
		if (s === 0) {
			if (this.ts !== 0) {
				this.se.dispose(false);
				this.hs = [];
				this.es = [];
				this.ns = [];
				this.ts = 0;
				this.fs && (this.fs = []);
				this.cs && (this.cs = []);
			}
			if (this.us && !this.ns[0]) {
				this.hs[0]?.dispose();
				this.ns[0] = runWithOwner(this.hs[0] = createOwner(), this.us);
			}
		} else if (this.ts === 0) {
			const h = new Array(s);
			const f = new Array(s);
			r = this.fs && new Array(s);
			n = this.cs && new Array(s);
			try {
				for (e = 0; e < s; e++) h[e] = runWithOwner(f[e] = createOwner(), o);
			} catch (t) {
				for (i = 0; i <= e; i++) f[i]?.dispose();
				throw t;
			}
			if (this.hs[0]) this.hs[0].dispose();
			this.ns = h;
			this.hs = f;
			r && (this.fs = r);
			n && (this.cs = n);
			this.es = t.slice(0);
			this.ts = s;
		} else {
			let h, f, c, a, l, u, p, d, w;
			for (h = 0, f = Math.min(this.ts, s); h < f && (this.es[h] === t[h] || this.fs && compare(this.qt, this.es[h], t[h])); h++) if (this.fs) setSignal(this.fs[h], t[h]);
			for (f = this.ts - 1, c = s - 1; f >= h && c >= h && (this.es[f] === t[c] || this.fs && compare(this.qt, this.es[f], t[c])); f--, c--);
			if (h === s && this.ts === s) {
				this.es = t.slice(0);
				return;
			}
			if (s <= this.ts && f - h > 64 && this.fs === void 0 && this.cs === void 0) {
				const i = h + (c - h >> 1);
				const e = t[i];
				const r = Math.min(f, i + 32);
				let n = Math.max(h, i - 32);
				while (n <= r && this.es[n] !== e) n++;
				if (n <= r && trySmallMove(this, t, s, h)) return;
			}
			const _ = s - this.ts;
			const y = new Array(s);
			const A = new Array(s);
			r = this.fs ? new Array(s) : void 0;
			n = this.cs ? new Array(s) : void 0;
			u = /* @__PURE__ */ new Map();
			p = new Array(c + 1);
			for (e = c; e >= h; e--) {
				a = t[e];
				l = this.qt ? this.qt(a) : a;
				i = u.get(l);
				p[e] = i === void 0 ? -1 : i;
				u.set(l, e);
			}
			for (i = h; i <= f; i++) {
				a = this.es[i];
				l = this.qt ? this.qt(a) : a;
				e = u.get(l);
				if (e !== void 0 && e !== -1) {
					y[e] = this.ns[i];
					A[e] = this.hs[i];
					r && (r[e] = this.fs[i]);
					n && (n[e] = this.cs[i]);
					e = p[e];
					u.set(l, e);
				} else (d ??= []).push(this.hs[i]);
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
				y[i] = this.ns[i];
				A[i] = this.hs[i];
				r && (r[i] = this.fs[i]);
				n && (n[i] = this.cs[i]);
			}
			for (e = h; e <= c; e++) {
				if (r) setSignal(r[e], t[e]);
				if (n) setSignal(n[e], e);
			}
			for (e = c + 1; e < s; e++) {
				y[e] = this.ns[e - _];
				A[e] = this.hs[e - _];
				if (r) {
					r[e] = this.fs[e - _];
					setSignal(r[e], t[e]);
				}
				if (n) {
					n[e] = this.cs[e - _];
					if (_ !== 0) setSignal(n[e], e);
				}
			}
			this.ns = y;
			this.hs = A;
			r && (this.fs = r);
			n && (this.cs = n);
			this.ts = s;
			this.es = t.slice(0);
			if (d) for (i = 0; i < d.length; i++) d[i].dispose();
		}
	});
	return this.ns;
}
function compare(t, s, i) {
	return t ? t(s) === t(i) : true;
}

//#endregion
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/boundaries.js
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
	I = /* @__PURE__ */ new Set();
	te;
	v = true;
	D = signal(false, {
		ownedWrite: true,
		Z: true
	});
	_;
	P = signal(false, {
		ownedWrite: true,
		Z: true
	});
	W;
	L = false;
	re;
	ne = ON_INIT;
	se;
	constructor(e) {
		super();
		this.ee = e;
	}
	run(e) {
		if (!e || read(this.D) && (!_revealUsed || read(this.P))) return;
		return super.run(e);
	}
	ie() {
		return spectate(() => {
			try {
				return this.re();
			} catch {
				return ON_INIT;
			}
		});
	}
	notify(e, t, r, n) {
		if (!(t & this.ee)) return super.notify(e, t, r, n);
		if (this.L && this.re) {
			const e = this.ie();
			if (e !== this.ne) {
				this.ne = e;
				this.L = false;
				this.I.clear();
				for (const e of transitions) for (const [t, r] of e.oe) for (const e of r) if (this.le(e)) {
					this.I.add(t);
					e.o?.ae?.forEach((e) => this.I.add(e));
				}
				if (this.I.size) setSignal(this.D, true);
				wakeParked();
			}
		}
		if (this.ee & 1 && this.L) return super.notify(e, t, r, n);
		if (r & this.ee) {
			this.v = true;
			const t = n?.source || e.o?._?.source;
			if (t) {
				const r = this.I.size === 0;
				this.I.add(t);
				if (this.ee & 1) e.o?.ae?.forEach((e) => this.I.add(e));
				if (r) setSignal(this.D, true);
				if (this.ee & 2) {
					const e = unwrapStatusError(t.o?._);
					setSignal(this._, e);
					reportClientError(e, this.se, t);
				}
			}
		}
		t &= ~this.ee;
		return t ? super.notify(e, t, r, n) : true;
	}
	le(e) {
		if (e.ue & (32 | 64)) return false;
		for (let t = e.C; t; t = t._parent) {
			if (t === this) return true;
			if (t.ee & 1 && !t.L) return false;
		}
		return false;
	}
	fe() {
		for (const e of this.I) if (e.ue & 64 || !e.o?.t && !(e.S & this.ee) && !(this.ee & 2 && e.S & 1)) this.I.delete(e);
		if (!this.I.size) {
			if (this.ee & 1 && this.v && !this.L && this.te) this.v = !!(this.te.S & this.ee);
			else this.v = false;
			if (!this.v) {
				setSignal(this.D, false);
				if (this.re) {
					const e = this.ie();
					if (e !== ON_INIT) this.ne = e;
				}
			}
		}
		if (_revealUsed) this.W?.B();
	}
};
function createCollectionBoundary(e, t, r, n) {
	const s = createOwner();
	if (_revealUsed) setContext(RevealControllerContext, null, s);
	const i = new CollectionQueue(e);
	i.se = s;
	if (e === 2) i._ = signal(void 0, {
		ownedWrite: true,
		Z: true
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
		i.v = t || !!(o.S & e) || o.o?._ instanceof NotReadyError;
	});
	const l = _revealUsed && e === 1 ? getContext(RevealControllerContext) : null;
	if (l) {
		i.W = l;
		l.Y(i);
		cleanup(() => l.$(i));
	}
	return accessor(computed(() => {
		if (!read(i.D)) {
			const e = read(o);
			if (!untrack(() => read(i.D))) return i.L = true, e;
		}
		if (_revealUsed && read(i.P)) return void 0;
		return r(i);
	}, { Z: true }));
}
function createErrorBoundary(e, t) {
	return createCollectionBoundary(2, e, (e) => t(accessor(e._), () => {
		for (const t of e.I) if (t.ce !== void 0) recompute(t);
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
//#region node_modules/.pnpm/@solidjs+signals@2.0.0-rc.9/node_modules/@solidjs/signals/dist/prod/store/utils.js
function trueFn() {
	return true;
}
var SOURCE_PLAIN = 0;
var SOURCE_OMIT = 1;
var SOURCE_PROXY = 2;
var SOURCE_MEMO = 3;
var SOURCE_MERGE = 4;
var EMPTY = Object.freeze({});
function leafOf(e, n) {
	return n === 3 ? (e = e()) == null ? EMPTY : e : e;
}
var $SOURCES = Symbol(0);
var $OMIT = Symbol(0);
var $VIEW = Symbol(0);
var OmitView = class {
	source;
	kind;
	hidden;
	table = 0;
	keys = void 0;
	descs = void 0;
	constructor(e, n, t) {
		this.source = e;
		this.kind = n;
		this.hidden = t;
	}
};
function isHidden(e, n) {
	const t = e.hidden;
	return typeof t === "function" ? t(n) : t.includes(n);
}
function combineHidden(e, n) {
	if (typeof e !== "function" && typeof n !== "function") {
		const t = e.slice();
		for (let e = 0; e < n.length; e++) t.push(n[e]);
		return t;
	}
	return (t) => (typeof e === "function" ? e(t) : e.includes(t)) || (typeof n === "function" ? n(t) : n.includes(t));
}
function viewSource(e) {
	return leafOf(e.source, e.kind);
}
function isView(e) {
	return e[$TARGET] === void 0 && (e[$OMIT] !== void 0 || e[$VIEW] !== void 0);
}
function leafKeys(e, n) {
	if (n === 0) return Object.keys(e);
	if (n === 2 || e[$PROXY] === e) return Reflect.ownKeys(e);
	return Object.keys(e);
}
function sourceKeys(e, n) {
	if (n === 1) {
		if (e.kind === 4) return mergeKeysOf(e.source, false, e);
		const n = leafKeys(viewSource(e), e.kind);
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
	return leafKeys(leafOf(e, n), n);
}
function sourceHas(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return false;
		return e.kind === 4 ? mergeHas(e.source, t) : t in viewSource(e);
	}
	return t in leafOf(e, n);
}
function sourceGet(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return e.kind === 4 ? mergeGet(e.source, t) : viewSource(e)[t];
	}
	return leafOf(e, n)[t];
}
function entryHasStaticKeys(e, n) {
	if (n === 0) return true;
	if (n !== 1) return false;
	if (e.kind === 0) return true;
	return e.kind === 4 && mergeHasStaticKeys(e.source);
}
function mergeHasStaticKeys(e) {
	const n = e.sources, t = e.kinds;
	for (let e = 0; e < n.length; e++) if (!entryHasStaticKeys(n[e], t[e])) return false;
	return true;
}
function hasStaticKeys(e) {
	if (!($PROXY in e)) return true;
	if (e[$TARGET] !== void 0) return false;
	const n = e[$VIEW];
	if (n !== void 0) return mergeHasStaticKeys(n);
	const t = e[$OMIT];
	return t !== void 0 && entryHasStaticKeys(t, 1);
}
function accessorDescriptor(e, n = true) {
	return {
		configurable: true,
		enumerable: n,
		get: e,
		set: trueFn
	};
}
function sourceDescriptor(e, n, t, r = false) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return sourceDescriptor(e.source, e.kind, t, r);
	}
	if (n === 4) return mergeDescriptor(e, t);
	if (n === 3) return r || t in leafOf(e, n) ? accessorDescriptor(() => leafOf(e, n)[t]) : void 0;
	if (n === 2) {
		if (isView(e)) return Reflect.getOwnPropertyDescriptor(e, t);
		return r || t in e ? accessorDescriptor(() => e[t]) : void 0;
	}
	const i = Reflect.getOwnPropertyDescriptor(e, t);
	if (i === void 0) return void 0;
	if (i.get !== void 0 || i.set !== void 0) return accessorDescriptor(() => e[t], i.enumerable);
	if (i.configurable) return i;
	return {
		configurable: true,
		enumerable: i.enumerable,
		writable: true,
		value: i.value
	};
}
function sourceEnumerableKeys(e, n) {
	{
		if (e.kind === 4) return mergeEnumerableKeys(e.source, e);
		const n = ownEnumerableKeys(viewSource(e));
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
}
var MergeView = class {
	sources;
	kinds;
	table = 0;
	keys = void 0;
	descs = void 0;
	constructor(e, n) {
		this.sources = e;
		this.kinds = n;
	}
};
function viewOf(e) {
	if (e == null || !($PROXY in e) || e[$TARGET] !== void 0) return void 0;
	const n = e[$VIEW];
	return n !== void 0 ? n : e[$OMIT];
}
function resolvedTable(e) {
	if (e == null || !($PROXY in e) || e[$TARGET] !== void 0) return void 0;
	const n = e[$OMIT];
	if (n !== void 0) return omitTable(n);
	const t = e[$VIEW];
	return t === void 0 ? void 0 : mergeTable(t);
}
function mergeTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.sources, r = e.kinds;
		for (let n = 0; n < t.length; n++) if (!entryHasStaticKeys(t[n], r[n])) {
			e.table = null;
			return;
		}
		n = /* @__PURE__ */ new Map();
		collectTable(n, e, void 0);
		e.table = n;
	}
	return n === null ? void 0 : n;
}
function collectTable(e, n, t) {
	const r = n.sources, i = n.kinds;
	for (let n = 0; n < r.length; n++) {
		const f = r[n];
		if (i[n] === 1) {
			if (f.kind === 4) {
				if (t === void 0) t = [f];
				else t.push(f);
				collectTable(e, f.source, t);
				t.pop();
				continue;
			}
			const n = f.source;
			const r = Reflect.ownKeys(n);
			for (let i = 0; i < r.length; i++) {
				const u = r[i];
				if (!isHidden(f, u) && !hiddenByAny(t, u)) tableSet(e, u, n);
			}
		} else {
			const n = Reflect.ownKeys(f);
			for (let r = 0; r < n.length; r++) {
				const i = n[r];
				if (!hiddenByAny(t, i)) tableSet(e, i, f);
			}
		}
	}
}
function hiddenByAny(e, n) {
	if (e !== void 0) {
		for (let t = e.length - 1; t >= 0; t--) if (isHidden(e[t], n)) return true;
	}
	return false;
}
function tableSet(e, n, t) {
	if (e.has(n)) e.delete(n);
	e.set(n, t);
}
function omitTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.source;
		if (e.kind === 4) {
			if (!mergeHasStaticKeys(t)) {
				e.table = null;
				return;
			}
			n = /* @__PURE__ */ new Map();
			collectTable(n, t, [e]);
		} else if (e.kind === 0) {
			n = /* @__PURE__ */ new Map();
			const r = Reflect.ownKeys(t);
			for (let i = 0; i < r.length; i++) {
				const f = r[i];
				if (!isHidden(e, f)) n.set(f, t);
			}
		} else {
			e.table = null;
			return;
		}
		e.table = n;
	}
	return n === null ? void 0 : n;
}
var propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
function tableOwnKeys(e, n) {
	let t = e.keys;
	if (t === void 0) {
		t = e.keys = [];
		for (const [e, r] of n) if (propertyIsEnumerable.call(r, e)) t.push(e);
	}
	return t;
}
function tableDescriptor(e, n, t) {
	const r = n.get(t);
	if (r === void 0) return void 0;
	let i = e.descs;
	if (i === void 0) i = e.descs = /* @__PURE__ */ new Map();
	let f = i.get(t);
	if (f === void 0) {
		f = sourceDescriptor(r, 0, t);
		if (f === void 0) return void 0;
		i.set(t, f);
		return f;
	}
	if (f.get !== void 0) return f;
	return {
		configurable: true,
		enumerable: f.enumerable,
		writable: f.writable,
		value: r[t]
	};
}
var READS_FOR_TABLE = 16;
function mergeReadTable(e) {
	const n = e.table;
	if (typeof n === "object") return n === null ? void 0 : n;
	if (n + 1 < READS_FOR_TABLE) {
		e.table = n + 1;
		return;
	}
	return mergeTable(e);
}
function omitReadTable(e) {
	const n = e.table;
	if (typeof n === "object") return n === null ? void 0 : n;
	if (n + 1 < READS_FOR_TABLE) {
		e.table = n + 1;
		return;
	}
	return omitTable(e);
}
function tableOf(e) {
	const n = e.table;
	return typeof n === "object" && n !== null ? n : void 0;
}
var MISSING = Symbol();
function mergeLookup(e, n) {
	const t = tableOf(e);
	if (t !== void 0) {
		const e = t.get(n);
		return e === void 0 ? MISSING : e[n];
	}
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) {
		const t = i[e];
		if (t === 1) {
			const t = r[e];
			if (isHidden(t, n)) continue;
			if (t.kind === 4) {
				const e = mergeLookup(t.source, n);
				if (e !== MISSING) return e;
				continue;
			}
			const i = viewSource(t);
			if (n in i) return i[n];
		} else {
			const i = leafOf(r[e], t);
			if (n in i) return i[n];
		}
	}
	return MISSING;
}
function mergeGet(e, n) {
	const t = mergeLookup(e, n);
	return t === MISSING ? void 0 : t;
}
function mergeHas(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return t.has(n);
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) if (sourceHas(r[e], i[e], n)) return true;
	return false;
}
function mergeDescriptor(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return tableDescriptor(e, t, n);
	const r = e.sources, i = e.kinds;
	for (let t = r.length - 1; t >= 0; t--) {
		if (!sourceHas(r[t], i[t], n)) continue;
		return sourceDescriptor(r[t], i[t], n, true) ?? accessorDescriptor(() => mergeGet(e, n));
	}
}
function mergeKeysOf(e, n, t) {
	const r = [];
	collectKeys(e, t === void 0 ? void 0 : [t], n, r, null);
	return r;
}
function collectKeys(e, n, t, r, i) {
	const f = e.sources, u = e.kinds;
	for (let e = 0; e < f.length; e++) {
		let o = f[e], c = u[e];
		let s;
		if (c === 1) {
			if (o.kind === 4) {
				if (n === void 0) n = [o];
				else n.push(o);
				collectKeys(o.source, n, t, r, i);
				n.pop();
				continue;
			}
			s = o;
			c = o.kind;
			o = o.source;
		}
		o = leafOf(o, c);
		const d = t ? ownEnumerableKeys(o) : leafKeys(o, c);
		for (let e = 0; e < d.length; e++) {
			const t = d[e];
			if (s !== void 0 && isHidden(s, t)) continue;
			if (hiddenByAny(n, t)) continue;
			addKey(r, i, t, o);
		}
	}
}
function addKey(e, n, t, r) {
	const i = e.indexOf(t);
	if (i !== -1) {
		e.splice(i, 1);
		if (n !== null) n.splice(i, 1);
	}
	e.push(t);
	if (n !== null) n.push(r);
}
function mergeEnumerableKeys(e, n) {
	const t = mergeTable(e);
	if (t === void 0) return mergeKeysOf(e, true, n);
	const r = tableOwnKeys(e, t);
	if (n === void 0) return r;
	const i = [];
	for (let e = 0; e < r.length; e++) if (!isHidden(n, r[e])) i.push(r[e]);
	return i;
}
var mergeTraps = {
	get(e, n, t) {
		if (n === $PROXY) return t;
		if (n === $TARGET || n === $OMIT) return void 0;
		if (n === $SOURCES) return e.sources;
		if (n === $VIEW) return e;
		const r = mergeReadTable(e);
		if (r !== void 0) {
			const e = r.get(n);
			return e === void 0 ? void 0 : e[n];
		}
		return mergeGet(e, n);
	},
	has(e, n) {
		if (n === $PROXY) return true;
		if (n === $TARGET || n === $OMIT || n === $SOURCES || n === $VIEW) return false;
		const t = mergeReadTable(e);
		if (t !== void 0) return t.has(n);
		return mergeHas(e, n);
	},
	set: trueFn,
	deleteProperty: trueFn,
	getOwnPropertyDescriptor(e, n) {
		if (n === $PROXY || n === $TARGET || n === $OMIT || n === $SOURCES || n === $VIEW) return void 0;
		const t = mergeReadTable(e);
		if (t !== void 0) return tableDescriptor(e, t, n);
		return mergeDescriptor(e, n);
	},
	ownKeys(e) {
		return mergeEnumerableKeys(e);
	}
};
var omitTraps = {
	get(e, n, t) {
		if (n === $PROXY) return t;
		if (n === $TARGET || n === $VIEW || n === $SOURCES) return void 0;
		if (n === $OMIT) return e;
		if (e.kind === 4) {
			const t = omitReadTable(e);
			if (t !== void 0) {
				const e = t.get(n);
				return e === void 0 ? void 0 : e[n];
			}
			if (isHidden(e, n)) return void 0;
			return mergeGet(e.source, n);
		}
		if (isHidden(e, n)) return void 0;
		return viewSource(e)[n];
	},
	has(e, n) {
		if (n === $PROXY) return true;
		if (n === $TARGET || n === $VIEW || n === $SOURCES || n === $OMIT) return false;
		if (e.kind === 4) {
			const t = omitReadTable(e);
			if (t !== void 0) return t.has(n);
			if (isHidden(e, n)) return false;
			return mergeHas(e.source, n);
		}
		if (isHidden(e, n)) return false;
		return n in viewSource(e);
	},
	set: trueFn,
	deleteProperty: trueFn,
	getOwnPropertyDescriptor(e, n) {
		if (n === $PROXY || n === $TARGET || n === $VIEW || n === $OMIT || n === $SOURCES) return void 0;
		if (e.kind === 4) {
			const t = omitReadTable(e);
			if (t !== void 0) return tableDescriptor(e, t, n);
		}
		return sourceDescriptor(e, 1, n);
	},
	ownKeys(e) {
		if (e.kind === 4) {
			const n = omitTable(e);
			if (n !== void 0) return tableOwnKeys(e, n);
			return sourceEnumerableKeys(e);
		}
		const n = Reflect.ownKeys(viewSource(e));
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
};
function merge(...e) {
	if (e.length === 1 && typeof e[0] !== "function") return e[0];
	const n = [];
	const t = [];
	let r = void 0;
	let i = 0;
	for (let f = 0; f < e.length; f++) {
		const u = e[f];
		if (!u) continue;
		i++;
		r = u;
		if (typeof u === "function") {
			n.push(createMemo(u));
			t.push(3);
			continue;
		}
		if ($PROXY in u) {
			if (u[$TARGET] === void 0) {
				const e = u[$VIEW];
				if (e !== void 0) {
					for (let r = 0; r < e.sources.length; r++) {
						n.push(e.sources[r]);
						t.push(e.kinds[r]);
					}
					continue;
				}
				const r = u[$OMIT];
				if (r !== void 0) {
					n.push(r);
					t.push(1);
					continue;
				}
			}
			n.push(u);
			t.push(2);
			continue;
		}
		n.push(u);
		t.push(0);
	}
	if (SUPPORTS_PROXY) {
		if (i === 1 && typeof r !== "function") return r;
		return new Proxy(new MergeView(n, t), mergeTraps);
	}
	const f = Object.create(null);
	let u = false;
	let o = n.length - 1;
	for (let e = o; e >= 0; e--) {
		const t = n[e];
		if (!t) {
			e === o && o--;
			continue;
		}
		const r = Object.getOwnPropertyNames(t);
		for (let n = r.length - 1; n >= 0; n--) {
			const i = r[n];
			if (i === "__proto__" || i === "constructor") continue;
			if (!f[i]) {
				u = u || e !== o;
				const n = Object.getOwnPropertyDescriptor(t, i);
				f[i] = n.get ? {
					enumerable: true,
					configurable: true,
					get: n.get.bind(t)
				} : n;
			}
		}
	}
	if (!u) return n[o];
	const c = {};
	const s = Object.keys(f);
	for (let e = s.length - 1; e >= 0; e--) {
		const n = s[e], t = f[n];
		if (t.get) Object.defineProperty(c, n, t);
		else c[n] = t.value;
	}
	return c;
}
function omit(e, ...n) {
	let t = n.length === 1 && typeof n[0] === "function" ? n[0] : n;
	if (SUPPORTS_PROXY) {
		let n = e;
		let r = 0;
		if (typeof e === "function") r = 3;
		else if ($PROXY in e) {
			r = 2;
			if (e[$TARGET] === void 0) {
				const i = e[$OMIT];
				if (i !== void 0) {
					n = i.source;
					r = i.kind;
					t = combineHidden(i.hidden, t);
				} else {
					const t = e[$VIEW];
					if (t !== void 0) {
						n = t;
						r = 4;
					}
				}
			}
		}
		return new Proxy(new OmitView(n, r, t), omitTraps);
	}
	const r = {};
	const i = Object.getOwnPropertyNames(e);
	const f = typeof t === "function" ? t : t.length > 4 && i.length > t.length ? ((e) => (n) => e.has(n))(new Set(t)) : (e) => t.includes(e);
	for (const n of i) if (!f(n)) {
		const t = Object.getOwnPropertyDescriptor(e, n);
		!t.get && !t.set && t.enumerable && t.writable && t.configurable ? r[n] = t.value : Object.defineProperty(r, n, t);
	}
	return r;
}

//#endregion
export { untrack as C, flush as D, ROOT_ERROR_HOOK as E, runWithOwner as S, getOwner as T, createSignal as _, resolvedTable as a, getContext as b, sourceKeys as c, flatten as d, mapArray as f, createRenderEffect as g, createMemo as h, omit as i, viewOf as l, createEffect as m, hasStaticKeys as n, sourceGet as o, $PROXY as p, merge as r, sourceHas as s, OmitView as t, createErrorBoundary as u, onCleanup as v, createRoot as w, setContext as x, onSettled as y };