(function () {
  "use strict";

  var KEY = "java-ecom-course-theme";
  var ZOOM_KEY = "java-ecom-course-zoom";
  var OPEN_KEY = "java-ecom-course-open-topics";
  var ZOOMS = [0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];

  function getParam(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }

  function getTheme() {
    var p = getParam("theme");
    if (p === "navy" || p === "white") return p;
    try { return localStorage.getItem(KEY) || "navy"; } catch (e) { return "navy"; }
  }

  function syncFileLinks() {
    if (location.protocol !== "file:") return;
    var t = document.documentElement.getAttribute("data-theme") || "navy";
    var z = currentZoom();
    document.querySelectorAll('a[href$=".html"], a[href*=".html?"]').forEach(function (a) {
      var raw = a.getAttribute("href");
      if (!raw || /^https?:/i.test(raw)) return;
      var base = raw.split("?")[0].split("#")[0];
      var hash = raw.indexOf("#") !== -1 ? "#" + raw.split("#")[1] : "";
      a.setAttribute("href", base + "?theme=" + encodeURIComponent(t) + "&zoom=" + encodeURIComponent(String(z)) + hash);
    });
  }

  function applyTheme(t) {
    t = t === "white" ? "white" : "navy";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(KEY, t); } catch (e) { /* ignore */ }
    document.querySelectorAll(".theme-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.theme === t ? "true" : "false");
    });
    syncFileLinks();
  }

  function nearestZoom(z) {
    var best = ZOOMS[0], gap = Math.abs(z - best);
    ZOOMS.forEach(function (step) {
      var d = Math.abs(z - step);
      if (d < gap) { best = step; gap = d; }
    });
    return best;
  }

  function currentZoom() {
    var z = parseFloat(document.documentElement.style.zoom);
    if (z >= 0.5 && z <= 2) return z;
    var p = parseFloat(getParam("zoom"));
    if (p >= 0.5 && p <= 2) return p;
    try {
      var s = parseFloat(localStorage.getItem(ZOOM_KEY));
      if (s >= 0.5 && s <= 2) return s;
    } catch (e) { /* ignore */ }
    return 1;
  }

  function applyZoom(z) {
    z = nearestZoom(z);
    document.documentElement.style.zoom = String(z);
    try { localStorage.setItem(ZOOM_KEY, String(z)); } catch (e) { /* ignore */ }
    document.querySelectorAll(".zoom-pct").forEach(function (b) {
      b.textContent = Math.round(z * 100) + "%";
    });
    syncFileLinks();
  }

  function stepZoom(dir) {
    var z = nearestZoom(currentZoom());
    var i = ZOOMS.indexOf(z);
    applyZoom(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + dir))]);
  }

  applyTheme(getTheme());

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(getTheme());
    applyZoom(currentZoom());

    document.querySelectorAll(".zoom-switch button").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.zoom === "in") stepZoom(1);
        else if (b.dataset.zoom === "out") stepZoom(-1);
        else applyZoom(1);
      });
    });

    window.addEventListener("wheel", function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault();
      stepZoom(e.deltaY > 0 ? -1 : 1);
    }, { passive: false });

    window.addEventListener("keydown", function (e) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (e.key === "-" || e.key === "_") { e.preventDefault(); stepZoom(-1); }
      else if (e.key === "+" || e.key === "=") { e.preventDefault(); stepZoom(1); }
      else if (e.key === "0") { e.preventDefault(); applyZoom(1); }
    });

    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(OPEN_KEY) || "[]"); } catch (e) { saved = []; }
    document.querySelectorAll(".topic").forEach(function (li) {
      if (saved.indexOf(li.dataset.topic) !== -1) li.classList.add("open");
      var btn = li.querySelector(".twist");
      if (!btn) return;
      var name = btn.getAttribute("aria-label").replace(/^(Hide|Show) lessons in /, "");
      btn.setAttribute("aria-expanded", li.classList.contains("open") ? "true" : "false");
      btn.setAttribute("aria-label", (li.classList.contains("open") ? "Hide" : "Show") + " lessons in " + name);
      btn.addEventListener("click", function () {
        var open = li.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.setAttribute("aria-label", (open ? "Hide" : "Show") + " lessons in " + name);
        var ids = [];
        document.querySelectorAll(".topic.open").forEach(function (item) { ids.push(item.dataset.topic); });
        try { localStorage.setItem(OPEN_KEY, JSON.stringify(ids)); } catch (e2) { /* ignore */ }
      });
    });

    var current = document.querySelector('.lessons a[aria-current="page"]');
    if (current && current.scrollIntoView) current.scrollIntoView({ block: "nearest" });

    document.querySelectorAll(".theme-switch button").forEach(function (b) {
      b.addEventListener("click", function () { applyTheme(b.dataset.theme); });
    });

    var menu = document.querySelector(".menu-btn");
    if (menu) {
      menu.addEventListener("click", function () {
        var open = document.body.classList.toggle("menu-open");
        menu.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    document.querySelectorAll("pre").forEach(function (pre) {
      var b = document.createElement("button");
      b.className = "copy-btn";
      b.type = "button";
      b.textContent = "Copy";
      b.addEventListener("click", function () {
        var t = pre.querySelector("code") ? pre.querySelector("code").innerText : pre.innerText;
        if (navigator.clipboard) navigator.clipboard.writeText(t);
        b.textContent = "Copied";
        setTimeout(function () { b.textContent = "Copy"; }, 1200);
      });
      pre.appendChild(b);
    });

    setupSearch();
    setupKeys();
    mountWidgets();
  });

  function typing(el) {
    return el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
  }

  function setupSearch() {
    var box = document.querySelector(".side-search input");
    if (!box) return;
    var empty = document.querySelector(".search-empty");
    var topics = Array.prototype.slice.call(document.querySelectorAll(".topic"));
    var wasOpen = [];
    function remember() { wasOpen = topics.map(function (li) { return li.classList.contains("open"); }); }
    remember();
    box.addEventListener("focus", function () { if (!box.value.trim()) remember(); });
    box.addEventListener("input", function () {
      var q = box.value.trim().toLowerCase();
      var hits = 0;
      topics.forEach(function (li, i) {
        var name = li.querySelector(".topic-row > a").textContent.toLowerCase();
        var topicHit = q && name.indexOf(q) !== -1;
        var any = false;
        li.querySelectorAll(".lessons li").forEach(function (row) {
          var show = !q || topicHit || row.textContent.toLowerCase().indexOf(q) !== -1;
          row.hidden = !show;
          if (show && q) { any = true; hits++; }
        });
        li.hidden = !!q && !any;
        if (q) li.classList.toggle("open", any);
        else li.classList.toggle("open", wasOpen[i]);
      });
      if (empty) empty.hidden = !q || hits > 0;
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { box.value = ""; box.dispatchEvent(new Event("input")); box.blur(); }
      if (e.key === "Enter") {
        var first = document.querySelector(".topic:not([hidden]) .lessons li:not([hidden]) a");
        if (first && box.value.trim()) location.href = first.getAttribute("href");
      }
    });
    window.addEventListener("keydown", function (e) {
      if (e.key !== "/" || typing(document.activeElement) || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (window.innerWidth <= 780 && !document.body.classList.contains("menu-open")) {
        var menu = document.querySelector(".menu-btn");
        if (menu) menu.click();
      }
      box.focus();
    });
  }

  function setupKeys() {
    window.addEventListener("keydown", function (e) {
      if (typing(document.activeElement) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      var rel = e.key === "ArrowLeft" ? "prev" : e.key === "ArrowRight" ? "next" : "";
      if (!rel) return;
      var a = document.querySelector('.next a[rel="' + rel + '"]');
      if (a) location.href = a.getAttribute("href");
    });
  }

  function mountWidgets() {
    var handlers = {
      "latency-split": latencySplitWidget,
      "little-law": littleLawWidget,
      "vt-compare": vtCompareWidget,
      "hikari-calc": hikariCalcWidget,
      "backpressure-sim": backpressureWidget,
      "inventory-race": inventoryRaceWidget,
      "tb-inspector": tbInspectorWidget,
      "stride-explorer": strideExplorerWidget,
      "resilience-sim": resilienceWidget,
      "glossary-filter": glossaryFilterWidget
    };
    document.querySelectorAll("[data-widget]").forEach(function (w) {
      var fn = handlers[w.dataset.widget];
      if (fn) fn(w);
    });
  }

  function setOut(w, key, text, cls) {
    var el = w.querySelector('[data-out="' + key + '"]');
    if (!el) return;
    el.textContent = text;
    if (cls !== undefined) {
      el.classList.remove("good", "warn", "bad", "cost");
      if (cls) el.classList.add(cls);
    }
  }

  function latencySplitWidget(w) {
    var cpu = w.querySelector('[data-in="cpu"]');
    var db = w.querySelector('[data-in="db"]');
    var pay = w.querySelector('[data-in="pay"]');
    function draw() {
      var c = +cpu.value, d = +db.value, p = +pay.value;
      var total = Math.max(1, c + d + p);
      setOut(w, "cpu-v", c + " ms");
      setOut(w, "db-v", d + " ms");
      setOut(w, "pay-v", p + " ms");
      setOut(w, "total", total + " ms");
      var ioPct = ((d + p) / total * 100);
      setOut(w, "io-pct", ioPct.toFixed(1) + "%", ioPct > 85 ? "warn" : "good");
      var maxCpuRps = Math.round(4000 / Math.max(0.5, c));
      setOut(w, "cpu-cap", maxCpuRps.toLocaleString() + " req/s");
      w.querySelector('[data-seg="cpu"]').style.width = (c / total * 100) + "%";
      w.querySelector('[data-seg="db"]').style.width = (d / total * 100) + "%";
      w.querySelector('[data-seg="pay"]').style.width = (p / total * 100) + "%";
      setOut(w, "note", "Out of " + total + " ms wall time, the thread burns CPU for only " + c + " ms and blocks on network I/O for " + (d + p) + " ms.");
    }
    [cpu, db, pay].forEach(function (i) { i.addEventListener("input", draw); });
    draw();
  }

  function littleLawWidget(w) {
    var rps = w.querySelector('[data-in="rps"]');
    var lat = w.querySelector('[data-in="lat"]');
    var pool = w.querySelector('[data-in="pool"]');
    function draw() {
      var r = +rps.value, ms = +lat.value, maxT = +pool.value;
      setOut(w, "rps-v", r + " req/s");
      setOut(w, "lat-v", ms + " ms");
      setOut(w, "pool-v", maxT + " threads");
      var needed = Math.ceil(r * (ms / 1000));
      var maxCap = Math.floor(maxT / (ms / 1000));
      var util = Math.min(999, Math.round(needed / maxT * 100));
      setOut(w, "needed", needed + " concurrent", needed > maxT ? "bad" : needed > maxT * 0.8 ? "warn" : "good");
      setOut(w, "cap", maxCap + " req/s");
      setOut(w, "ram", "~" + maxT + " MiB stack");
      var status = needed > maxT ? "SATURATED (Queueing + 503s)" : util > 80 ? "Near Ceiling (" + util + "%)" : "Healthy (" + util + "%)";
      setOut(w, "status", status, needed > maxT ? "bad" : util > 80 ? "warn" : "good");
      var busyPct = Math.min(100, (needed / maxT) * 100);
      w.querySelector('[data-seg="busy"]').style.width = busyPct + "%";
      w.querySelector('[data-seg="busy"]').className = "meter-seg " + (needed > maxT ? "bad" : util > 80 ? "warn" : "good");
      setOut(w, "note", needed > maxT
        ? "Little's Law (L = " + r + " × " + (ms / 1000).toFixed(2) + "s = " + needed + ") exceeds Tomcat's " + maxT + " threads by " + (needed - maxT) + " requests every second."
        : "Pool holds " + needed + " active requests inside " + maxT + " worker threads with " + (maxT - needed) + " spare threads.");
    }
    [rps, lat, pool].forEach(function (i) { i.addEventListener("input", draw); });
    draw();
  }

  function vtCompareWidget(w) {
    var conc = w.querySelector('[data-in="conc"]');
    var pinned = w.querySelector('[data-in="pinned"]');
    function draw() {
      var n = +conc.value;
      var pin = pinned.value === "yes";
      setOut(w, "conc-v", n.toLocaleString() + " in-flight requests");
      var platRam = Math.round(n * 1.0);
      var virtRam = Math.max(4, Math.round(n * 0.004));
      setOut(w, "plat-ram", platRam.toLocaleString() + " MiB", platRam > 1024 ? "bad" : "cost");
      setOut(w, "virt-ram", virtRam + " MiB", "good");
      setOut(w, "carriers", pin ? "4 PINNED (Starved!)" : "4 Carriers (Unmounted on I/O)", pin ? "bad" : "good");
      var effRps = pin ? Math.round(4 / 0.29) : Math.min(2000, Math.round(n / 0.29));
      setOut(w, "throughput", effRps.toLocaleString() + " req/s", pin ? "bad" : "good");
      setOut(w, "note", pin
        ? "Inside a synchronized block during JDBC/HTTP I/O, virtual threads pin all 4 carrier threads on our 4-vCPU pod. Throughput collapses to ~14 req/s!"
        : "Virtual threads unmount onto heap (~2–4 KiB stack) during the 288 ms I/O wait, freeing the 4 carrier threads to serve thousands of concurrent checkouts.");
    }
    [conc, pinned].forEach(function (i) { i.addEventListener("input", draw); i.addEventListener("change", draw); });
    draw();
  }

  function hikariCalcWidget(w) {
    var cores = w.querySelector('[data-in="cores"]');
    var pods = w.querySelector('[data-in="pods"]');
    var dbMax = w.querySelector('[data-in="dbmax"]');
    function draw() {
      var c = +cores.value, p = +pods.value, maxConn = +dbMax.value;
      setOut(w, "cores-v", c + " vCPU");
      setOut(w, "pods-v", p + " pods");
      setOut(w, "dbmax-v", maxConn + " max_connections");
      var idealPerPod = (c * 2) + 1;
      var safeMaxPerPod = Math.floor((maxConn - 10) / p);
      var chosen = Math.min(idealPerPod * 2, safeMaxPerPod);
      var totalUsed = chosen * p;
      setOut(w, "formula", idealPerPod + " conns/pod");
      setOut(w, "recommended", chosen + " conns/pod", chosen < 5 ? "warn" : "good");
      setOut(w, "cluster-total", totalUsed + " / " + maxConn, totalUsed > maxConn - 5 ? "bad" : "good");
      var maxCheckoutRps = Math.round((chosen * p) / 0.008);
      setOut(w, "db-rps", maxCheckoutRps.toLocaleString() + " tx/s");
      setOut(w, "note", "Keep DB transactions tiny (8 ms SQL only, never hold a connection across the 280 ms Stripe HTTP call!). " + totalUsed + " pooled connections can drive ~" + maxCheckoutRps.toLocaleString() + " short SQL transactions/sec.");
    }
    [cores, pods, dbMax].forEach(function (i) { i.addEventListener("input", draw); });
    draw();
  }

  function backpressureWidget(w) {
    var buttons = w.querySelectorAll("[data-policy]");
    var DATA = {
      unbounded: {
        mem: "OOM Risk (Heap fills to 4 GiB)", memCls: "bad",
        checkout: "Crashes entire JVM pod", chkCls: "bad",
        drop: "All queued tasks lost on crash", dropCls: "bad",
        note: "Executors.newFixedThreadPool() uses an unbounded LinkedBlockingQueue(Integer.MAX_VALUE). If SMTP/PDF stalls during a flash sale, queued tasks eat heap until OutOfMemoryError kills checkout too."
      },
      abort: {
        mem: "Bounded (Core 8, Max 16, Queue 200)", memCls: "good",
        checkout: "Isolated & Fast (290 ms)", chkCls: "good",
        drop: "Throws TaskRejectedException on spike", dropCls: "warn",
        note: "AbortPolicy protects JVM memory and checkout latency, so catch TaskRejectedException and persist the notification in the DB outbox for retry."
      },
      callerruns: {
        mem: "Bounded (Zero OOM)", memCls: "good",
        checkout: "DANGER: Blocks HTTP caller thread!", chkCls: "cost",
        drop: "Zero dropped tasks (natural throttle)", dropCls: "good",
        note: "CallerRunsPolicy is great for Kafka/batch producers (it slows the reader down), but dangerous on Tomcat HTTP threads because a slow email server makes the checkout thread run the email itself!"
      }
    };
    function pick(pol) {
      var d = DATA[pol];
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.policy === pol ? "true" : "false"); });
      setOut(w, "mem", d.mem, d.memCls);
      setOut(w, "checkout", d.checkout, d.chkCls);
      setOut(w, "drop", d.drop, d.dropCls);
      setOut(w, "note", d.note);
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.policy); }); });
    pick("unbounded");
  }

  function inventoryRaceWidget(w) {
    var buttons = w.querySelectorAll("[data-mode]");
    var MODES = {
      naive: {
        sold: "87 units sold (37 OVERSOLD!)", soldCls: "bad",
        finalQty: "-37 or corrupt (Lost Updates)", qtyCls: "bad",
        retries: "0 retries (silent corruption)", retCls: "bad",
        lat: "9 ms (fast but broken)",
        note: "500 threads execute SELECT qty (seeing > 0) before earlier threads commit qty - 1. 37 shoppers pay for NVMe drives that do not exist in the warehouse."
      },
      optimistic: {
        sold: "50 units sold (0 oversold)", soldCls: "good",
        finalQty: "0 remaining", qtyCls: "good",
        retries: "~1,420 OptimisticLockingFailure retries", retCls: "cost",
        lat: "95 ms p99 (retry storm on hot SKU)",
        note: "@Version prevents overselling, but on one hot flash-sale SKU, 499 threads lose each round and retry, hammering PostgreSQL CPU."
      },
      pessimistic: {
        sold: "50 units sold (0 oversold)", soldCls: "good",
        finalQty: "0 remaining", qtyCls: "good",
        retries: "0 retries (serialized row lock queue)", retCls: "good",
        lat: "48 ms p99 (row lock wait)",
        note: "SELECT ... FOR UPDATE queues threads cleanly inside PostgreSQL, provided lock timeout is short and Stripe is called OUTSIDE the lock."
      },
      atomic: {
        sold: "50 units sold (0 oversold)", soldCls: "good",
        finalQty: "0 remaining", qtyCls: "good",
        retries: "0 retries (1 SQL round-trip)", retCls: "good",
        lat: "11 ms p99 (Best for hot SKUs)",
        note: "UPDATE inventory SET qty = qty - :n WHERE sku = :sku AND qty >= :n checks and decrements atomically in one statement. 50 rows return 1; 450 immediately return 0 (Out of Stock)."
      }
    };
    function pick(m) {
      var d = MODES[m];
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.mode === m ? "true" : "false"); });
      setOut(w, "sold", d.sold, d.soldCls);
      setOut(w, "finalQty", d.finalQty, d.qtyCls);
      setOut(w, "retries", d.retries, d.retCls);
      setOut(w, "lat", d.lat);
      setOut(w, "note", d.note);
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.mode); }); });
    pick("naive");
  }

  function tbInspectorWidget(w) {
    var buttons = w.querySelectorAll("[data-tb]");
    var TBS = {
      tb1: {
        title: "TB1 · Internet Edge → Reverse Proxy / WAF",
        flows: "HTTPS (TLS 1.3) Shopper Browser, Mobile App, & Bots → Cloudflare / NGINX Ingress",
        threats: "Credential stuffing, DDoS / Slowloris, XSS payloads, SQLi/SpEL strings, forged headers (X-Forwarded-For)",
        controls: "TLS 1.3 termination, WAF OWASP CRS rules, per-IP & per-account rate limits, strip untrusted X-Forwarded-* headers"
      },
      tb2: {
        title: "TB2 · Ingress DMZ → Spring Boot JVM Pod",
        flows: "HTTP/2 or mTLS from Ingress → Embedded Tomcat (:8080) SecurityFilterChain",
        threats: "JWT alg/signature bypass, IDOR on /orders/{id}, price/coupon tampering, oversized JSON DoS",
        controls: "Spring Security OAuth2/JWT validation, @PreAuthorize ownership checks, server-side price lookup, max-http-post-size=256KB"
      },
      tb3: {
        title: "TB3 · JVM App Tier → PostgreSQL, Redis & Kafka",
        flows: "TLS JDBC (:5432), Redis TLS (:6379), Kafka SASL_SSL (:9093) inside private VPC subnet",
        threats: "SQL/JPQL injection, Lateral movement if pod compromised, unencrypted PII in cache/topics, privilege over-grant (DDL as app user)",
        controls: "Parameterized JPA queries, least-privilege DB role (no DROP/ALTER), network policy (only app pods reach DB), PII field encryption"
      },
      tb4: {
        title: "TB4 · External Payment Gateway & Inbound Webhooks",
        flows: "Outbound HTTPS to Stripe API + Inbound POST /webhooks/stripe across public Internet",
        threats: "Forged payment_intent.succeeded webhook (free orders!), replay of valid webhook, hung outbound TCP starving JVM threads, PCI PAN leakage",
        controls: "Stripe-Signature HMAC-SHA256 verification + 5-min timestamp window, unique event_id idempotency table, 3s connect / 5s read timeout, Stripe Elements tokenization"
      }
    };
    function pick(id) {
      var d = TBS[id];
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tb === id ? "true" : "false"); });
      setOut(w, "tb-title", d.title);
      setOut(w, "tb-flows", d.flows);
      setOut(w, "tb-threats", d.threats, "bad");
      setOut(w, "tb-controls", d.controls, "good");
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.tb); }); });
    pick("tb1");
  }

  function strideExplorerWidget(w) {
    var buttons = w.querySelectorAll("[data-stride]");
    var rows = w.querySelectorAll("tbody tr[data-cat]");
    function filter(cat) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.stride === cat ? "true" : "false"); });
      var shown = 0;
      rows.forEach(function (r) {
        var match = cat === "ALL" || r.dataset.cat === cat;
        r.hidden = !match;
        if (match) shown++;
      });
      setOut(w, "count", shown + " threats shown");
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { filter(b.dataset.stride); }); });
    filter("ALL");
  }

  function resilienceWidget(w) {
    var stripeMs = w.querySelector('[data-in="stripems"]');
    var cb = w.querySelector('[data-in="cb"]');
    function draw() {
      var ms = +stripeMs.value;
      var protectedMode = cb.value === "on";
      setOut(w, "stripems-v", ms + " ms");
      if (!protectedMode) {
        var blocked = Math.min(200, Math.round(80 * (ms / 1000)));
        var catalogStatus = blocked >= 190 ? "DOWN (All 200 Tomcat threads stuck!)" : blocked > 120 ? "Degraded (" + blocked + "/200 stuck)" : "OK (" + blocked + "/200 used)";
        setOut(w, "workers", blocked + " / 200 stuck on Stripe", blocked >= 190 ? "bad" : blocked > 100 ? "warn" : "good");
        setOut(w, "catalog", catalogStatus, blocked >= 190 ? "bad" : blocked > 100 ? "warn" : "good");
        setOut(w, "failfast", "None (waits full " + (ms / 1000).toFixed(1) + "s)", ms > 3000 ? "bad" : "warn");
        setOut(w, "note", blocked >= 190
          ? "Cascading outage! Even GET /products and /actuator/health time out because checkout requests monopolize all 200 Tomcat threads waiting on Stripe."
          : "Without a bulkhead or timeout, every extra second of Stripe latency consumes 80 more worker threads across the pod.");
      } else {
        var effMs = Math.min(ms, 2500);
        var openCb = ms > 2500;
        var capped = openCb ? 0 : Math.min(25, Math.round(80 * (effMs / 1000)));
        setOut(w, "workers", capped + " / 25 bulkhead cap (175 free)", "good");
        setOut(w, "catalog", "100% Healthy (8 ms p99)", "good");
        setOut(w, "failfast", openCb ? "Circuit OPEN (Fails fast in 1 ms)" : "2.5s HTTP Timeout Active", openCb ? "warn" : "good");
        setOut(w, "note", openCb
          ? "Resilience4j tripped OPEN after slow/timed-out calls exceeded 50%. Browsing, search, and cart remain 100% online while checkout returns a clean retry-later banner."
          : "Bulkhead caps concurrent Stripe calls at 25 and enforces a 2.5s read timeout, guaranteeing 175+ capacity for the rest of the store.");
      }
    }
    [stripeMs, cb].forEach(function (i) { i.addEventListener("input", draw); i.addEventListener("change", draw); });
    draw();
  }

  function glossaryFilterWidget(w) {
    var input = w.querySelector('[data-in="q"]');
    var rows = document.querySelectorAll(".glossary-table tbody tr");
    function draw() {
      var q = input.value.trim().toLowerCase();
      var count = 0;
      rows.forEach(function (r) {
        var show = !q || r.textContent.toLowerCase().indexOf(q) !== -1;
        r.hidden = !show;
        if (show) count++;
      });
      setOut(w, "count", count + " terms");
    }
    input.addEventListener("input", draw);
    draw();
  }
})();
