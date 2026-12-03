"use strict";

module.exports = [
  {
    id: "start",
    num: 1,
    title: "Start & Architecture",
    lessons: [
      {
        num: "1.1",
        file: "index.html",
        title: "Home: Two Models, One Store",
        point: "A production Java e-commerce store needs two models side by side: a Java Threading Model so concurrent buyers never stall or oversell stock, and a Security Threat Model so attackers cannot steal accounts, tamper with prices, or starve those threads.",
        body: `
<p>Meet <strong>CartCraft</strong>, the running Java web store we use on every page of this guide. CartCraft runs <strong>Java 21</strong> and <strong>Spring Boot 3.3</strong> on two Kubernetes pods (<code>4 vCPU</code>, <code>8 GiB RAM</code> each). During a flash sale, <code>2,500 requests/sec</code> arrive while <code>500</code> shoppers race to buy the last <code>50</code> units of <code>SKU-NVME-4TB</code> priced at <code>$249.00</code>.</p>
<p>Engineers ask for a "thread model" or a "threat model" because both govern how requests survive real traffic. Concurrency bugs and security bugs even share failure modes: a race condition at checkout becomes a coupon double-spend exploit, a hung payment socket becomes a Denial-of-Service outage, and an uncleared <code>ThreadLocal</code> leaks one shopper's login to the next request.</p>

<figure class="chart-block wide">
  <h3>CartCraft: One Java Architecture Viewed Through Both Lenses</h3>
  <svg class="diagram" viewBox="0 0 920 270" role="img" aria-label="CartCraft Java e-commerce architecture showing thread pools and trust boundaries">
    <rect class="tb" x="180" y="14" width="726" height="242" rx="12"/>
    <text class="twarn" x="194" y="34">TB1: Edge / WAF Boundary</text>
    <rect class="tb-red" x="518" y="38" width="374" height="132" rx="10"/>
    <text class="tbad" x="532" y="57">TB3: Private Data &amp; Messaging Tier</text>

    <rect class="dbox" x="16" y="92" width="138" height="78" rx="9"/>
    <text class="dtitle" x="85" y="122" text-anchor="middle">Shoppers &amp; Bots</text>
    <text class="dsub" x="85" y="141" text-anchor="middle">2,500 req/s HTTPS</text>
    <text class="dsub" x="85" y="157" text-anchor="middle">Untrusted Clients</text>

    <line class="darrow" x1="154" y1="131" x2="196" y2="131"/>
    <polygon class="dhead" points="204,131 196,126 196,136"/>

    <rect class="dbox good" x="206" y="56" width="286" height="150" rx="10"/>
    <text class="dtitle" x="349" y="82" text-anchor="middle">Spring Boot 3.3 Pod (×2)</text>
    <text class="dsub" x="349" y="101" text-anchor="middle">Tomcat NIO / Java 21 Virtual Threads</text>
    <rect class="dpanel fillaccent" x="222" y="112" width="120" height="40" rx="6"/>
    <text class="dcode" x="282" y="136" text-anchor="middle">SecurityFilter</text>
    <rect class="dpanel fillgood" x="354" y="112" width="122" height="40" rx="6"/>
    <text class="dcode" x="415" y="136" text-anchor="middle">HikariCP (20)</text>
    <text class="dsub" x="349" y="176" text-anchor="middle">Bounded Async &amp; Outbox Poller</text>
    <text class="taccent" x="349" y="195" text-anchor="middle">TB2: Verified JWT / Session</text>

    <line class="darrow" x1="492" y1="92" x2="540" y2="92"/>
    <polygon class="dhead" points="548,92 540,87 540,97"/>
    <line class="darrow" x1="492" y1="136" x2="540" y2="136"/>
    <polygon class="dhead" points="548,136 540,131 540,141"/>
    <line class="darrow" x1="492" y1="205" x2="540" y2="205"/>
    <polygon class="dhead" points="548,205 540,200 540,210"/>

    <rect class="dbox" x="550" y="66" width="160" height="46" rx="8"/>
    <text class="dtitle" x="630" y="88" text-anchor="middle">PostgreSQL 16</text>
    <text class="dsub" x="630" y="104" text-anchor="middle">Orders · Stock · Outbox</text>

    <rect class="dbox" x="722" y="66" width="156" height="46" rx="8"/>
    <text class="dtitle" x="800" y="88" text-anchor="middle">Redis 7 Cluster</text>
    <text class="dsub" x="800" y="104" text-anchor="middle">Carts · Rate Limits</text>

    <rect class="dbox" x="550" y="120" width="328" height="40" rx="8"/>
    <text class="dtitle" x="714" y="144" text-anchor="middle">Kafka · order.placed (6 Partitions)</text>

    <rect class="dbox warn" x="550" y="182" width="328" height="60" rx="8"/>
    <text class="dtitle" x="714" y="206" text-anchor="middle">TB4: Stripe Payment API &amp; Webhooks</text>
    <text class="dsub" x="714" y="225" text-anchor="middle">280 ms HTTPS I/O · HMAC-SHA256 + Idempotency</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--accent)"></i>JVM Execution &amp; Data Flow</span>
    <span><i style="background:var(--green)"></i>Bounded Pool / Security Control</span>
    <span><i style="background:var(--yellow)"></i>External / Edge Trust Boundary</span>
    <span><i style="background:var(--red)"></i>High-Sensitivity Data Boundary</span>
  </div>
  <p class="caption">Topics 1–3 model every thread and pool inside this diagram. Topics 4–6 model every trust boundary, attacker path, and defense.</p>
</figure>

<h2>Course Map</h2>
<p class="muted">7 topics and 17 focused lessons. Every page uses the same CartCraft numbers, a visual diagram or interactive simulator, and production Java/Spring code.</p>
<div class="course-map wide">
  <a class="topic-card" href="index.html"><span class="tc-num">1</span><b>Start &amp; Architecture</b><span>CartCraft hardware, baseline latency numbers, and the 290 ms checkout timeline.</span><em>2 lessons</em></a>
  <a class="topic-card" href="platform-threads.html"><span class="tc-num">2</span><b>Request &amp; I/O Threading</b><span>Tomcat worker pools, Little's Law, Java 21 virtual threads, and HikariCP sizing.</span><em>3 lessons</em></a>
  <a class="topic-card" href="async-executors.html"><span class="tc-num">3</span><b>Async &amp; Checkout Concurrency</b><span>Bounded executors, Kafka consumers, preventing inventory oversell, and ThreadLocal safety.</span><em>3 lessons</em></a>
  <a class="topic-card" href="assets-and-actors.html"><span class="tc-num">4</span><b>Threat Model Foundations</b><span>Crown-jewel assets, threat actors, Level-1 Data Flow Diagram, and STRIDE matrix.</span><em>3 lessons</em></a>
  <a class="topic-card" href="auth-and-session-threats.html"><span class="tc-num">5</span><b>Java &amp; E-Commerce Attacks</b><span>JWT/IDOR flaws, price tampering, coupon TOCTOU races, webhook forgery, and JVM sinks.</span><em>3 lessons</em></a>
  <a class="topic-card" href="dos-and-thread-starvation.html"><span class="tc-num">6</span><b>Threads × Threats Hardening</b><span>Thread-starvation DoS, circuit breakers, jcmd thread dumps, and audit runbooks.</span><em>2 lessons</em></a>
  <a class="topic-card" href="glossary.html"><span class="tc-num">7</span><b>Glossary</b><span>Plain-English definitions of every concurrency and security term in the course.</span><em>1 lesson</em></a>
</div>

<h2>Running Numbers We Reuse Everywhere</h2>
<div class="table-wrap wide">
  <table>
    <thead><tr><th>Component</th><th>Setting in CartCraft</th><th>Why It Matters</th></tr></thead>
    <tbody>
      <tr><td>App Pods</td><td><code>2 pods × 4 vCPU, 8 GiB RAM</code> (<code>-Xmx4g</code>)</td><td>Limits OS scheduling to 4 parallel CPU threads per pod and caps native thread stack memory.</td></tr>
      <tr><td>Flash-Sale Load</td><td><code>2,500 req/s</code> total (<code>500 req/s</code> checkout)</td><td>High enough to saturate default 200-thread Tomcat pools when payment I/O slows down.</td></tr>
      <tr><td>Hot Flash Item</td><td><code>SKU-NVME-4TB</code> · <code>$249.00</code> · <code>50 units</code></td><td>Creates extreme lock contention and race-condition attack incentives on one database row.</td></tr>
      <tr><td>Database Pool</td><td>PostgreSQL 16 (<code>max_connections = 100</code>), <code>HikariCP = 20/pod</code></td><td>Forces thousands of request threads to share 20 short-lived JDBC connections per pod.</td></tr>
      <tr><td>Checkout Latency</td><td><code>2 ms</code> CPU + <code>8 ms</code> DB/Redis + <code>280 ms</code> Stripe = <code>290 ms</code></td><td><code>99.3%</code> of request time is spent waiting on network sockets, not burning CPU.</td></tr>
    </tbody>
  </table>
</div>

<div class="callout insight">
  <span class="label">Insight</span>
  Use the <code>− 100% +</code> zoom control or <code>Navy / White</code> switch in the top bar anytime—your choice stays locked across every lesson page. Press <code>/</code> to search lessons or <code>← →</code> to step between pages.
</div>
`
      },
      {
        num: "1.2",
        file: "request-journey.html",
        title: "Anatomy of One Checkout Request",
        point: "A Java checkout thread spends less than 1% of its life running Java bytecode on a CPU core and over 99% parked waiting on Redis, PostgreSQL, and the payment gateway.",
        body: `
<p>Before designing thread pools or security controls, trace what one thread actually does during <code>POST /api/v1/checkout</code>. In CartCraft, a shopper clicks <strong>Pay $249.00</strong>. From the moment Tomcat reads the HTTP bytes until it writes <code>201 Created</code>, <strong>290 milliseconds</strong> pass on the wall clock.</p>
<p>Beginners assume a busy server has pegged CPUs. In e-commerce, the opposite happens: a server runs out of threads while CPU sits at <code>15%</code>, because almost every millisecond is spent waiting on network replies.</p>

<figure class="chart-block wide">
  <h3>Wall-Clock Timeline of POST /api/v1/checkout (290 ms Total)</h3>
  <svg class="diagram" viewBox="0 0 900 175" role="img" aria-label="Checkout request timeline showing 2ms CPU versus 288ms I/O wait">
    <rect class="dpanel fillgood" x="20" y="38" width="48" height="58" rx="6"/>
    <text class="tgood" x="44" y="64" text-anchor="middle">1 ms</text>
    <text class="dsub" x="44" y="82" text-anchor="middle">JWT+JSON</text>

    <rect class="dpanel fillaccent" x="74" y="38" width="76" height="58" rx="6"/>
    <text class="taccent" x="112" y="64" text-anchor="middle">2 ms</text>
    <text class="dsub" x="112" y="82" text-anchor="middle">Redis Cart</text>

    <rect class="dpanel fillaccent" x="156" y="38" width="110" height="58" rx="6"/>
    <text class="taccent" x="211" y="64" text-anchor="middle">4 ms</text>
    <text class="dsub" x="211" y="82" text-anchor="middle">SQL Reserve</text>

    <rect class="dpanel fillwarn" x="272" y="38" width="470" height="58" rx="6"/>
    <text class="twarn" x="507" y="64" text-anchor="middle">280 ms Blocked on External HTTPS (Stripe PaymentIntent)</text>
    <text class="dsub" x="507" y="82" text-anchor="middle">Thread state: WAITING / PARKING — 0% CPU used</text>

    <rect class="dpanel fillaccent" x="748" y="38" width="84" height="58" rx="6"/>
    <text class="taccent" x="790" y="64" text-anchor="middle">2 ms</text>
    <text class="dsub" x="790" y="82" text-anchor="middle">SQL+Outbox</text>

    <rect class="dpanel fillgood" x="838" y="38" width="44" height="58" rx="6"/>
    <text class="tgood" x="860" y="64" text-anchor="middle">1 ms</text>
    <text class="dsub" x="860" y="82" text-anchor="middle">201 OK</text>

    <line class="darrow" x1="20" y1="125" x2="882" y2="125"/>
    <text class="dsub" x="450" y="148" text-anchor="middle">Total Wall Time = 290 ms · Active CPU Time = 2 ms (0.7%) · Network &amp; DB I/O Wait = 288 ms (99.3%)</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--green)"></i>On-CPU Java Execution (2 ms)</span>
    <span><i style="background:var(--accent)"></i>Internal VPC I/O: Redis + PostgreSQL (6–8 ms)</span>
    <span><i style="background:var(--yellow)"></i>External Internet Payment I/O (280 ms)</span>
  </div>
</figure>

<div class="widget wide" data-widget="latency-split">
  <h3>Interactive Explorer: CPU Work vs. I/O Wait Ratio</h3>
  <div class="widget-controls">
    <label><span>Java CPU Time: <b data-out="cpu-v">2 ms</b></span><input type="range" data-in="cpu" min="1" max="30" value="2"></label>
    <label><span>Redis + PostgreSQL I/O: <b data-out="db-v">8 ms</b></span><input type="range" data-in="db" min="2" max="80" value="8"></label>
    <label><span>Payment API HTTPS I/O: <b data-out="pay-v">280 ms</b></span><input type="range" data-in="pay" min="20" max="1500" step="10" value="280"></label>
  </div>
  <div class="meter-bar" aria-label="Time split bar">
    <div class="meter-seg good" data-seg="cpu" style="width:1%"></div>
    <div class="meter-seg accent" data-seg="db" style="width:3%"></div>
    <div class="meter-seg warn" data-seg="pay" style="width:96%"></div>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">Total Wall Time</span><span class="k-val" data-out="total">290 ms</span></div>
    <div class="kpi"><span class="k-label">Time Spent Waiting</span><span class="k-val warn" data-out="io-pct">99.3%</span></div>
    <div class="kpi"><span class="k-label">4-vCPU Theoretical Ceiling</span><span class="k-val good" data-out="cpu-cap">2,000 req/s</span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<div class="callout analogy">
  <span class="label">Analogy</span>
  Imagine a store cashier who takes 2 seconds to scan an item, then stands frozen at the register for 4.5 minutes waiting for a bank fax. You do not need faster cashiers—you need a way for cashiers to set the order aside while the bank replies.
</div>

<h2>Worked Example: Splitting the Transaction Around External I/O</h2>
<p>Notice in the timeline above that PostgreSQL runs in <strong>two short hops</strong> (4 ms reserve, then 2 ms confirm), never wrapping the 280 ms Stripe call inside <code>@Transactional</code>. Holding a database connection open during an external HTTP call exhausts HikariCP in under a second.</p>

<pre><code>@Service
public class CheckoutOrchestrator {

    public OrderReceipt checkout(UserPrincipal user, CheckoutRequest req) {
        // 1. Short DB transaction #1 (~4 ms): reserve stock &amp; write PENDING order
        PendingOrder pending = orderTxService.reserveStockAndCreatePending(user.id(), req);

        // 2. NO DB connection held here (~280 ms): call external payment API with timeout
        PaymentResult payment = stripeClient.authorize(
            pending.orderId(), pending.totalCents(), req.idempotencyKey()
        );

        // 3. Short DB transaction #2 (~2 ms): mark PAID + insert outbox row atomically
        return orderTxService.completeOrCompensate(pending.orderId(), payment);
    }
}</code></pre>

<div class="callout mistake">
  <span class="label">Mistake</span>
  Putting <code>@Transactional</code> on the outer <code>checkout()</code> method. That checks out one of your 20 HikariCP connections and holds it hostage for all 280 ms of Stripe network latency.
</div>
`
      }
    ]
  },
  {
    id: "threads",
    num: 2,
    title: "Request & I/O Threading",
    lessons: [
      {
        num: "2.1",
        file: "platform-threads.html",
        title: "Servlet Thread-Per-Request (Tomcat Pool)",
        point: "In classic Spring MVC, embedded Tomcat assigns one OS-backed platform thread to each active request, so concurrency is strictly capped by Little's Law (Active Threads = Arrival Rate × Latency).",
        body: `
<p>By default, Spring Boot Web embeds <strong>Apache Tomcat</strong> with a NIO connector. Tomcat does not spawn a new thread for every TCP packet; instead, it separates connection acceptance from request execution across three thread stages:</p>
<ol class="steps">
  <li><div><strong>Acceptor thread (1 thread):</strong> Calls <code>ServerSocketChannel.accept()</code> on port <code>8080</code> and hands the new socket to a Poller.</div></li>
  <li><div><strong>NIO Poller threads (1–2 threads):</strong> Watch thousands of keep-alive sockets with OS <code>epoll</code>/<code>IOCP</code>. Only when a complete HTTP request arrives does the Poller queue work.</div></li>
  <li><div><strong>Worker pool (<code>http-nio-8080-exec-1..200</code>):</strong> <code>200</code> Java platform threads (1:1 OS kernel threads, ~<code>1 MiB</code> stack RAM each). One worker runs your controller, service, JDBC, and HTTP client from start to finish.</div></li>
</ol>

<figure class="chart-block wide">
  <h3>Tomcat NIO Connector Architecture (Default max-threads = 200)</h3>
  <svg class="diagram" viewBox="0 0 900 190" role="img" aria-label="Tomcat acceptor, poller, work queue, and 200 platform worker threads">
    <rect class="dbox" x="16" y="60" width="136" height="72" rx="8"/>
    <text class="dtitle" x="84" y="91" text-anchor="middle">Acceptor (1)</text>
    <text class="dsub" x="84" y="111" text-anchor="middle">accept(:8080)</text>

    <line class="darrow" x1="152" y1="96" x2="190" y2="96"/>
    <polygon class="dhead" points="198,96 190,91 190,101"/>

    <rect class="dbox" x="200" y="52" width="166" height="88" rx="8"/>
    <text class="dtitle" x="283" y="82" text-anchor="middle">NIO Poller (2)</text>
    <text class="dsub" x="283" y="102" text-anchor="middle">max-connections: 8192</text>
    <text class="dsub" x="283" y="120" text-anchor="middle">epoll / non-blocking</text>

    <line class="darrow" x1="366" y1="96" x2="404" y2="96"/>
    <polygon class="dhead" points="412,96 404,91 404,101"/>

    <rect class="dbox warn" x="414" y="52" width="150" height="88" rx="8"/>
    <text class="dtitle" x="489" y="82" text-anchor="middle">TaskQueue</text>
    <text class="dsub" x="489" y="102" text-anchor="middle">accept-count: 100</text>
    <text class="twarn" x="489" y="122" text-anchor="middle">Backlog buffer</text>

    <line class="darrow" x1="564" y1="96" x2="602" y2="96"/>
    <polygon class="dhead" points="610,96 602,91 602,101"/>

    <rect class="dbox good" x="612" y="28" width="270" height="136" rx="10"/>
    <text class="dtitle" x="747" y="56" text-anchor="middle">Worker Pool (200 OS Threads)</text>
    <rect class="dpanel fillaccent" x="630" y="68" width="234" height="24" rx="4"/>
    <text class="dcode" x="747" y="84" text-anchor="middle">exec-1 : POST /checkout (WAITING)</text>
    <rect class="dpanel fillaccent" x="630" y="98" width="234" height="24" rx="4"/>
    <text class="dcode" x="747" y="114" text-anchor="middle">exec-2 : GET /products (RUNNABLE)</text>
    <text class="dsub" x="747" y="147" text-anchor="middle">~200 MiB native stack memory per pod</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--accent)"></i>Non-blocking Socket Handling &amp; Active Workers</span>
    <span><i style="background:var(--yellow)"></i>Queue Contention Zone</span>
    <span><i style="background:var(--green)"></i>Bounded OS Worker Pool</span>
  </div>
</figure>

<h2>Little's Law: Calculating Exact Pool Exhaustion</h2>
<p><strong>Little's Law</strong> states that average concurrent requests in flight equals arrival rate times average response time: <code>L = λ × W</code>. When CartCraft receives <code>250 checkouts/sec</code> per pod (<code>500/sec</code> across 2 pods) and each checkout takes <code>0.29 s</code>, the pod needs <code>250 × 0.29 = 73</code> threads just for checkout. If Stripe degrades from <code>280 ms</code> to <code>1,000 ms</code>, <code>250 × 1.0 = 250</code> threads—instantly overflowing Tomcat's <code>200</code>-thread limit!</p>

<div class="widget wide" data-widget="little-law">
  <h3>Interactive Calculator: Little's Law &amp; Tomcat Pool Saturation</h3>
  <div class="widget-controls">
    <label><span>Arrival Rate per Pod (λ): <b data-out="rps-v">250 req/s</b></span><input type="range" data-in="rps" min="20" max="1000" step="10" value="250"></label>
    <label><span>Average Request Latency (W): <b data-out="lat-v">290 ms</b></span><input type="range" data-in="lat" min="20" max="1500" step="10" value="290"></label>
    <label><span>Tomcat max-threads: <b data-out="pool-v">200 threads</b></span><input type="range" data-in="pool" min="50" max="800" step="25" value="200"></label>
  </div>
  <div class="meter-bar"><div class="meter-seg good" data-seg="busy" style="width:36%"></div></div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">Threads Needed (L)</span><span class="k-val" data-out="needed">73 concurrent</span></div>
    <div class="kpi"><span class="k-label">Max Throughput Ceiling</span><span class="k-val" data-out="cap">689 req/s</span></div>
    <div class="kpi"><span class="k-label">Native Thread Stack RAM</span><span class="k-val cost" data-out="ram">~200 MiB stack</span></div>
    <div class="kpi"><span class="k-label">Pool Health</span><span class="k-val good" data-out="status">Healthy</span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<h2>Worked Example: Tuning Tomcat When Using Platform Threads</h2>
<pre><code># application.yml (Platform-thread baseline)
server:
  tomcat:
    threads:
      max: 200              # Raising to 4,000 wastes ~4 GiB native RAM &amp; OS context switches!
      min-spare: 25
    max-connections: 8192   # Keep-alive sockets managed by Poller
    accept-count: 100       # OS TCP backlog when all 200 workers are busy
    connection-timeout: 5s  # Drop Slowloris idle connections fast</code></pre>
`
      },
      {
        num: "2.2",
        file: "virtual-threads.html",
        title: "Java 21 Virtual Threads (Project Loom)",
        point: "Virtual threads decouple imperative thread-per-request Java code from scarce OS threads by unmounting from the CPU carrier thread whenever socket or JDBC I/O blocks.",
        body: `
<p>Before Java 21, scaling past 200 blocking threads meant either wasting gigabytes of stack RAM or rewriting the entire store in reactive WebFlux (<code>Mono</code>/<code>Flux</code>). <strong>Virtual threads</strong> (JEP 444) give CartCraft reactive scalability while keeping readable, step-by-step imperative code and clear stack traces.</p>
<p>The JVM creates a small pool of OS <strong>carrier threads</strong> (<code>ForkJoinPool</code> sized to CPU cores—<code>4</code> carriers on our <code>4-vCPU</code> pod). Each incoming HTTP request gets a fresh virtual thread costing only a few kilobytes on the Java heap. The moment that virtual thread calls <code>stripeClient.authorize()</code> or <code>jdbcTemplate.query()</code>, the JVM copies its stack frames to the heap (<strong>unmounts</strong> it) and immediately runs another shopper's request on the same carrier thread.</p>

<figure class="chart-block wide">
  <h3>Mount, Unmount, and the synchronized Pinning Trap</h3>
  <svg class="diagram" viewBox="0 0 900 220" role="img" aria-label="Virtual threads mounting and unmounting on 4 carrier threads versus pinning">
    <rect class="dbox good" x="18" y="24" width="415" height="172" rx="10"/>
    <text class="tgood" x="225" y="48" text-anchor="middle">Normal: Unmounts on Blocking I/O</text>
    <rect class="dpanel fillaccent" x="38" y="64" width="375" height="32" rx="6"/>
    <text class="dcode" x="225" y="85" text-anchor="middle">Carrier-1 (OS Thread) ← runs VT #1042 (2 ms CPU)</text>
    <text class="dsub" x="225" y="118" text-anchor="middle">VT #1042 hits Stripe socket read → unmounts to Heap (~3 KiB)</text>
    <rect class="dpanel fillgood" x="38" y="134" width="375" height="44" rx="6"/>
    <text class="dcode" x="225" y="160" text-anchor="middle">Carrier-1 is FREE → immediately mounts VT #1043!</text>

    <rect class="dbox bad" x="466" y="24" width="415" height="172" rx="10"/>
    <text class="tbad" x="673" y="48" text-anchor="middle">Pinning Bug: Blocking Inside synchronized</text>
    <rect class="dpanel fillbad" x="486" y="64" width="375" height="32" rx="6"/>
    <text class="dcode" x="673" y="85" text-anchor="middle">synchronized(lock) { stripeClient.call(); }</text>
    <text class="dsub" x="673" y="118" text-anchor="middle">Native monitor frame on OS stack prevents unmounting</text>
    <rect class="dpanel fillbad" x="486" y="134" width="375" height="44" rx="6"/>
    <text class="tbad" x="673" y="160" text-anchor="middle">Carrier-1 is PINNED &amp; idle for all 280 ms!</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--green)"></i>Healthy Carrier Reuse</span>
    <span><i style="background:var(--accent)"></i>Active Mounted Virtual Thread</span>
    <span><i style="background:var(--red)"></i>Pinned Carrier Thread (Starvation Risk)</span>
  </div>
</figure>

<div class="widget wide" data-widget="vt-compare">
  <h3>Interactive Simulator: Platform Threads vs. Java 21 Virtual Threads (4-vCPU Pod)</h3>
  <div class="widget-controls">
    <label><span>Concurrent In-Flight Requests: <b data-out="conc-v">2,000 in-flight requests</b></span><input type="range" data-in="conc" min="100" max="5000" step="100" value="2000"></label>
    <label><span>Blocking I/O Inside synchronized?</span>
      <select data-in="pinned">
        <option value="no">No — ReentrantLock / lock-free I/O (Unmounts cleanly)</option>
        <option value="yes">Yes — Legacy synchronized around I/O (Pins carriers!)</option>
      </select>
    </label>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">Platform Thread Stack RAM</span><span class="k-val bad" data-out="plat-ram">2,000 MiB</span></div>
    <div class="kpi"><span class="k-label">Virtual Thread Heap Cost</span><span class="k-val good" data-out="virt-ram">8 MiB</span></div>
    <div class="kpi"><span class="k-label">Carrier Pool State</span><span class="k-val good" data-out="carriers">4 Carriers</span></div>
    <div class="kpi"><span class="k-label">Effective Checkout Throughput</span><span class="k-val good" data-out="throughput">2,000 req/s</span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<h2>Worked Example: Enabling Virtual Threads &amp; Replacing synchronized</h2>
<p>Spring Boot 3.2+ switches Tomcat and <code>@Async</code> to virtual threads with one property. On Java 21, audit libraries (like older JDBC drivers or custom caches) with <code>-Djdk.tracePinnedThreads=short</code> and replace <code>synchronized</code> around I/O with <code>ReentrantLock</code> (note: Java 24 JEP 491 also removes most <code>synchronized</code> pinning, but <code>ReentrantLock</code> with timeouts remains best practice).</p>

<pre><code># application.yml
spring:
  threads:
    virtual:
      enabled: true</code></pre>

<pre><code>// BAD on Java 21: pins carrier thread if refreshToken() makes an HTTPS call
public synchronized OAuthToken getGatewayToken() { ... }

// GOOD: virtual thread unmounts cleanly while waiting on lock or HTTPS I/O
private final ReentrantLock tokenLock = new ReentrantLock();

public OAuthToken getGatewayToken() {
    tokenLock.lock();
    try {
        if (cached == null || cached.isExpired()) {
            cached = stripeAuthClient.fetchToken(); // unmounts carrier cleanly!
        }
        return cached;
    } finally {
        tokenLock.unlock();
    }
}</code></pre>

<div class="callout mistake">
  <span class="label">Mistake</span>
  Pooling virtual threads! Never create a fixed pool of 200 virtual threads—virtual threads are disposable (create one per task) and rate-limit downstream calls with a <code>Semaphore</code> or connection pool instead.
</div>
`
      },
      {
        num: "2.3",
        file: "db-connection-pools.html",
        title: "HikariCP & Database Connection Sizing",
        point: "Enabling 10,000 virtual threads does not mean PostgreSQL wants 10,000 connections—database pools stay small (10–30 per pod) so PostgreSQL cores execute SQL instead of thrashing OS locks.",
        body: `
<p>The #1 production outage after turning on Java 21 virtual threads is raising <code>spring.datasource.hikari.maximum-pool-size</code> to <code>500</code> "to match concurrency." Every PostgreSQL connection is a heavyweight OS process on the database server (~10 MiB RAM plus shared-memory spinlocks). Above a few dozen active queries on an 8-core DB host, throughput <em>drops</em> due to context switching and buffer-lock contention.</p>
<p>The HikariCP / PostgreSQL sizing rule from benchmark testing is:</p>
<p><code>connections = (db_core_count × 2) + effective_spindle_count</code> (on NVMe SSD, roughly <strong>16 to 25 connections per pod</strong> across our 2 pods).</p>

<figure class="chart-block wide">
  <h3>Funneling 2,000 Virtual Threads Safely Through 20 HikariCP Connections</h3>
  <svg class="diagram" viewBox="0 0 900 185" role="img" aria-label="2000 virtual threads sharing 20 HikariCP connections into PostgreSQL">
    <rect class="dbox" x="16" y="34" width="220" height="118" rx="9"/>
    <text class="dtitle" x="126" y="64" text-anchor="middle">2,000 Virtual Threads</text>
    <text class="dsub" x="126" y="86" text-anchor="middle">1,980 parked on Stripe</text>
    <text class="dsub" x="126" y="106" text-anchor="middle">or Redis / JSON work</text>
    <text class="tgood" x="126" y="130" text-anchor="middle">Only ~20 need SQL right now!</text>

    <line class="darrow" x1="236" y1="93" x2="286" y2="93"/>
    <polygon class="dhead" points="294,93 286,88 286,98"/>

    <rect class="dbox warn" x="296" y="34" width="276" height="118" rx="9"/>
    <text class="dtitle" x="434" y="64" text-anchor="middle">HikariCP Pool (max = 20)</text>
    <text class="dsub" x="434" y="86" text-anchor="middle">connection-timeout: 1500 ms</text>
    <text class="dsub" x="434" y="106" text-anchor="middle">Waiters unmount cleanly on LockSupport</text>
    <text class="twarn" x="434" y="130" text-anchor="middle">Acts as natural DB bulkhead</text>

    <line class="darrow" x1="572" y1="93" x2="622" y2="93"/>
    <polygon class="dhead" points="630,93 622,88 622,98"/>

    <rect class="dbox good" x="632" y="34" width="250" height="118" rx="9"/>
    <text class="dtitle" x="757" y="64" text-anchor="middle">PostgreSQL 16 (8 vCPU)</text>
    <text class="dsub" x="757" y="86" text-anchor="middle">2 pods × 20 = 40 total conns</text>
    <text class="dsub" x="757" y="106" text-anchor="middle">60 spare for migrations/admin</text>
    <text class="tgood" x="757" y="130" text-anchor="middle">~5,000 8ms SQL tx/sec</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--accent)"></i>Concurrent Request Flow</span>
    <span><i style="background:var(--yellow)"></i>HikariCP Queue / Bulkhead</span>
    <span><i style="background:var(--green)"></i>Optimal DB Core Utilization</span>
  </div>
</figure>

<div class="widget wide" data-widget="hikari-calc">
  <h3>Interactive Calculator: Cluster-Wide HikariCP Pool Sizing</h3>
  <div class="widget-controls">
    <label><span>PostgreSQL vCPUs: <b data-out="cores-v">8 vCPU</b></span><input type="range" data-in="cores" min="2" max="32" step="2" value="8"></label>
    <label><span>Spring Boot App Pods: <b data-out="pods-v">2 pods</b></span><input type="range" data-in="pods" min="1" max="12" value="2"></label>
    <label><span>PostgreSQL max_connections: <b data-out="dbmax-v">100 max_connections</b></span><input type="range" data-in="dbmax" min="50" max="400" step="25" value="100"></label>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">DB Core Formula</span><span class="k-val" data-out="formula">17 conns/pod</span></div>
    <div class="kpi"><span class="k-label">Safe Hikari Max / Pod</span><span class="k-val good" data-out="recommended">20 conns/pod</span></div>
    <div class="kpi"><span class="k-label">Cluster Total Used</span><span class="k-val good" data-out="cluster-total">40 / 100</span></div>
    <div class="kpi"><span class="k-label">8 ms SQL Throughput</span><span class="k-val good" data-out="db-rps">5,000 tx/s</span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<h2>Worked Example: Production HikariCP + OS-View Disabling</h2>
<p>Spring Boot enables <code>spring.jpa.open-in-view=true</code> by default, which keeps the JDBC connection checked out while Jackson renders JSON! Always turn it <code>false</code> in e-commerce services so the connection returns to HikariCP the microsecond your repository/service transaction commits.</p>

<pre><code>spring:
  jpa:
    open-in-view: false   # CRITICAL: release JDBC connection before JSON serialization!
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 20    # Fixed-size pool avoids connection-creation spikes during flash sales
      connection-timeout: 1500
      leak-detection-threshold: 5000
      data-source-properties:
        socketTimeout: 3  # Kill runaway SQL queries at 3 seconds</code></pre>
`
      }
    ]
  },
  {
    id: "concurrency",
    num: 3,
    title: "Async & Checkout Concurrency",
    lessons: [
      {
        num: "3.1",
        file: "async-executors.html",
        title: "Bounded Executors, Bulkheads & Kafka Consumers",
        point: "Every background pool and message consumer must have an explicit queue bound and rejection policy, isolating slow side effects like PDF invoices from revenue-critical checkout threads.",
        body: `
<p>After an order succeeds, CartCraft sends a confirmation email, generates a PDF tax invoice (CPU-heavy!), updates search rankings, and publishes <code>order.placed</code> to Kafka. Running all of those on the checkout thread adds 400 ms of latency and makes checkout fail whenever the SMTP server hiccups.</p>
<p>However, moving work to <code>@Async</code> or <code>CompletableFuture.runAsync()</code> without a custom executor introduces two classic Java traps:</p>
<div class="cards wide">
  <div class="mini">
    <h3>Trap 1: Common ForkJoinPool</h3>
    <p><code>CompletableFuture.supplyAsync(fn)</code> with no executor argument shares <code>ForkJoinPool.commonPool()</code> across the whole JVM—blocking I/O there stalls parallel streams and other libraries.</p>
  </div>
  <div class="mini">
    <h3>Trap 2: Unbounded Queue OOM</h3>
    <p><code>Executors.newFixedThreadPool(10)</code> uses an unbounded <code>LinkedBlockingQueue(2,147,483,647)</code>. If PDF generation backs up, heap fills with pending tasks until <code>OutOfMemoryError</code> kills the pod.</p>
  </div>
  <div class="mini">
    <h3>Trap 3: Partition Ordering</h3>
    <p>Kafka's <code>ConcurrentMessageListenerContainer(concurrency = 6)</code> assigns 1 consumer thread per partition keyed by <code>orderId</code>, preserving per-order event sequence (<code>placed → paid → shipped</code>).</p>
  </div>
</div>

<figure class="chart-block wide">
  <h3>Bulkhead Thread Isolation: Checkout vs. CPU Pool vs. Kafka Consumers</h3>
  <svg class="diagram" viewBox="0 0 900 205" role="img" aria-label="Isolated thread bulkheads for HTTP checkout, PDF CPU pool, and Kafka partition consumers">
    <rect class="dbox good" x="18" y="24" width="250" height="156" rx="9"/>
    <text class="dtitle" x="143" y="52" text-anchor="middle">Checkout Virtual Threads</text>
    <text class="dsub" x="143" y="74" text-anchor="middle">Core Revenue Path</text>
    <text class="dsub" x="143" y="96" text-anchor="middle">Writes Order + Outbox Row</text>
    <text class="tgood" x="143" y="122" text-anchor="middle">Returns 201 in 290 ms</text>
    <text class="dsub" x="143" y="148" text-anchor="middle">Never waits on SMTP/PDF</text>

    <rect class="dbox cost" x="314" y="24" width="268" height="156" rx="9"/>
    <text class="dtitle" x="448" y="52" text-anchor="middle">invoiceCpuExecutor (Platform)</text>
    <text class="dsub" x="448" y="74" text-anchor="middle">Core = 4, Max = 4, Queue = 100</text>
    <text class="dsub" x="448" y="96" text-anchor="middle">CPU-bound PDF rendering</text>
    <text class="tcost" x="448" y="122" text-anchor="middle">Capped at 4 vCPU cores</text>
    <text class="dsub" x="448" y="148" text-anchor="middle">Reject → retry via Kafka/Outbox</text>

    <rect class="dbox" x="628" y="24" width="254" height="156" rx="9"/>
    <text class="dtitle" x="755" y="52" text-anchor="middle">Kafka Consumer Group</text>
    <text class="dsub" x="755" y="74" text-anchor="middle">6 Partitions · Key = orderId</text>
    <text class="dsub" x="755" y="96" text-anchor="middle">concurrency: 3 per pod (×2 pods)</text>
    <text class="taccent" x="755" y="122" text-anchor="middle">1 Thread per Partition</text>
    <text class="dsub" x="755" y="148" text-anchor="middle">DeadLetterPublishingRecoverer</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--green)"></i>Protected Checkout Path</span>
    <span><i style="background:var(--orange)"></i>CPU-Bounded Bulkhead Pool</span>
    <span><i style="background:var(--accent)"></i>Partition-Ordered Event Threads</span>
  </div>
</figure>

<div class="widget wide" data-widget="backpressure-sim">
  <h3>Interactive Simulator: What Happens When Downstream Email/PDF Stalls?</h3>
  <div class="chips" role="group" aria-label="Queue and rejection policy">
    <button type="button" data-policy="unbounded" aria-pressed="true">Unbounded Queue (Default FixedPool)</button>
    <button type="button" data-policy="abort" aria-pressed="false">Bounded Queue + AbortPolicy + Outbox</button>
    <button type="button" data-policy="callerruns" aria-pressed="false">Bounded Queue + CallerRunsPolicy</button>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">JVM Heap Memory</span><span class="k-val" data-out="mem"></span></div>
    <div class="kpi"><span class="k-label">Checkout Impact</span><span class="k-val" data-out="checkout"></span></div>
    <div class="kpi"><span class="k-label">Task Delivery</span><span class="k-val" data-out="drop"></span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<h2>Worked Example: Explicit Bounded CPU Pool Configuration</h2>
<p>Virtual threads shine for I/O wait, not CPU-bound PDF generation. Pin CPU-heavy work to a small, bounded platform <code>ThreadPoolTaskExecutor</code> so PDF rendering can never starve Tomcat carrier threads.</p>

<pre><code>@Configuration
@EnableAsync
public class ExecutorConfig {

    @Bean("invoiceCpuExecutor")
    public ThreadPoolTaskExecutor invoiceCpuExecutor(TaskDecorator mdcAndSecurityDecorator) {
        ThreadPoolTaskExecutor exec = new ThreadPoolTaskExecutor();
        exec.setCorePoolSize(2);           // Leave 2 of 4 vCPUs free for web traffic
        exec.setMaxPoolSize(4);
        exec.setQueueCapacity(100);        // Strictly bounded!
        exec.setThreadNamePrefix("pdf-cpu-");
        exec.setTaskDecorator(mdcAndSecurityDecorator);
        exec.setRejectedExecutionHandler(new ThreadPoolExecutor.AbortPolicy());
        exec.setWaitForTasksToCompleteOnShutdown(true);
        exec.setAwaitTerminationSeconds(20);
        exec.initialize();
        return exec;
    }
}</code></pre>
`
      },
      {
        num: "3.2",
        file: "inventory-locking.html",
        title: "Preventing Oversell: Optimistic, Pessimistic & Atomic SQL",
        point: "Java synchronized or ReentrantLock only locks inside one JVM pod—preventing inventory oversell across multiple pods requires atomic database row updates or pessimistic row locks.",
        body: `
<p>CartCraft runs <strong>2 pods</strong> and launches a flash sale: <code>50</code> units of <code>SKU-NVME-4TB</code> with <code>500</code> buyers clicking <strong>Buy Now</strong> in the same second. If a developer writes <code>if (item.getQty() &gt; 0) { item.setQty(item.getQty() - 1); repo.save(item); }</code> under PostgreSQL's default <code>READ COMMITTED</code> isolation, dozens of threads on both pods read <code>qty = 50</code> simultaneously and overwrite each other—selling 80+ drives when only 50 exist.</p>
<p>Even worse, putting <code>synchronized</code> on <code>InventoryService</code> fails completely because Pod 1 and Pod 2 have separate JVM heaps!</p>

<figure class="chart-block wide">
  <h3>Lost-Update Race Condition vs. Single-Statement Atomic SQL</h3>
  <svg class="diagram" viewBox="0 0 900 210" role="img" aria-label="Comparison of naive read-modify-write oversell versus atomic SQL guarded update">
    <rect class="dbox bad" x="16" y="20" width="420" height="172" rx="10"/>
    <text class="tbad" x="226" y="46" text-anchor="middle">Broken: Read-Modify-Write in Java</text>
    <text class="dcode" x="34" y="76">T1 (Pod 1): SELECT qty FROM stock → sees 1</text>
    <text class="dcode" x="34" y="100">T2 (Pod 2): SELECT qty FROM stock → sees 1</text>
    <text class="dcode" x="34" y="124">T1 (Pod 1): UPDATE stock SET qty = 0</text>
    <text class="dcode" x="34" y="148">T2 (Pod 2): UPDATE stock SET qty = 0</text>
    <text class="tbad" x="226" y="176" text-anchor="middle">Result: 2 orders shipped, only 1 drive existed!</text>

    <rect class="dbox good" x="464" y="20" width="420" height="172" rx="10"/>
    <text class="tgood" x="674" y="46" text-anchor="middle">Safe &amp; Fast: Guarded Atomic SQL</text>
    <text class="dcode" x="482" y="76">UPDATE inventory SET qty = qty - 1</text>
    <text class="dcode" x="482" y="98">WHERE sku = 'SKU-NVME-4TB' AND qty &gt;= 1;</text>
    <text class="dsub" x="674" y="126" text-anchor="middle">PostgreSQL acquires row lock, re-evaluates WHERE</text>
    <text class="dcode" x="482" y="150">T1 → rowsUpdated = 1 (Reserved!) · T2 → 0 (Sold Out)</text>
    <text class="tgood" x="674" y="176" text-anchor="middle">Result: Zero oversell, zero retry storm, 1 round-trip</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--red)"></i>TOCTOU Race Condition (Lost Update)</span>
    <span><i style="background:var(--green)"></i>Database-Serialized Atomic Update</span>
  </div>
</figure>

<div class="widget wide" data-widget="inventory-race">
  <h3>Interactive Flash-Sale Simulator: 500 Concurrent Buyers vs. 50 Units in Stock</h3>
  <div class="chips" role="group" aria-label="Concurrency control strategy">
    <button type="button" data-mode="naive" aria-pressed="true">1. Naive Read-Then-Save</button>
    <button type="button" data-mode="optimistic" aria-pressed="false">2. JPA @Version Optimistic</button>
    <button type="button" data-mode="pessimistic" aria-pressed="false">3. SELECT FOR UPDATE</button>
    <button type="button" data-mode="atomic" aria-pressed="false">4. Guarded Atomic UPDATE</button>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">Orders Accepted</span><span class="k-val" data-out="sold"></span></div>
    <div class="kpi"><span class="k-label">Final DB Stock</span><span class="k-val" data-out="finalQty"></span></div>
    <div class="kpi"><span class="k-label">Retry / Lock Cost</span><span class="k-val" data-out="retries"></span></div>
    <div class="kpi"><span class="k-label">Checkout DB Latency</span><span class="k-val" data-out="lat"></span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<h2>Worked Example: Guarded Atomic SQL + Multi-SKU Deadlock Prevention</h2>
<p>When a cart contains multiple SKUs (for example <code>SKU-CABLE</code> and <code>SKU-NVME-4TB</code>), two threads locking SKUs in opposite order will <strong>deadlock</strong> PostgreSQL. Always sort cart line items by <code>sku ASC</code> before reserving!</p>

<pre><code>public interface InventoryRepository extends JpaRepository&lt;InventoryItem, String&gt; {

    @Modifying
    @Query("""
        UPDATE InventoryItem i
           SET i.availableQty = i.availableQty - :qty,
               i.reservedQty  = i.reservedQty  + :qty
         WHERE i.sku = :sku
           AND i.availableQty &gt;= :qty
        """)
    int tryReserve(@Param("sku") String sku, @Param("qty") int qty);
}

@Transactional
public void reserveCartItems(List&lt;CartLine&gt; lines) {
    // Sort by SKU ascending so concurrent multi-item carts NEVER deadlock!
    List&lt;CartLine&gt; sorted = lines.stream()
        .sorted(Comparator.comparing(CartLine::sku))
        .toList();

    for (CartLine line : sorted) {
        int updated = inventoryRepo.tryReserve(line.sku(), line.qty());
        if (updated == 0) {
            throw new OutOfStockException(line.sku()); // rolls back earlier SKUs cleanly
        }
    }
}</code></pre>
`
      },
      {
        num: "3.3",
        file: "context-and-outbox.html",
        title: "ThreadContext, SecurityContext & Transactional Outbox",
        point: "Pooled threads reuse ThreadLocal memory across requests—so MDC trace IDs and Spring Security identities must be explicitly copied and cleared—while a Transactional Outbox thread keeps PostgreSQL and Kafka consistent.",
        body: `
<p>This lesson is the exact bridge between our <strong>Threading Model</strong> and our <strong>Security Threat Model</strong>. Spring Security stores the logged-in user in <code>SecurityContextHolder</code> (backed by a <code>ThreadLocal</code>), and SLF4J stores <code>traceId</code> and <code>userId</code> in <code>MDC</code> (also a <code>ThreadLocal</code>).</p>
<p>Two dangerous bugs happen in pooled Java servers when <code>ThreadLocal</code> is mishandled:</p>
<ol class="steps">
  <li><div><strong>Identity Bleed on Thread Reuse (Security Critical!):</strong> A custom filter sets a <code>ThreadLocal&lt;TenantContext&gt;</code> on <code>exec-7</code> without a <code>finally { context.remove(); }</code> block. When <code>exec-7</code> serves the next anonymous visitor, it still sees the previous VIP customer's tenant/user ID!</div></li>
  <li><div><strong>Context Loss Across @Async Handoffs:</strong> When a request thread submits a task to <code>invoiceCpuExecutor</code>, the worker thread has an empty <code>MDC</code> and <code>null</code> <code>SecurityContext</code> unless a <code>TaskDecorator</code> copies and cleans it up (or Java 21+ <code>ScopedValue</code> is used).</div></li>
</ol>

<figure class="chart-block wide">
  <h3>Safe Thread Context Lifecycle &amp; Transactional Outbox Relay</h3>
  <svg class="diagram" viewBox="0 0 900 205" role="img" aria-label="Safe ThreadLocal cleanup in finally block and transactional outbox poller thread">
    <rect class="dbox good" x="16" y="22" width="420" height="162" rx="10"/>
    <text class="tgood" x="226" y="48" text-anchor="middle">1. Request Filter + TaskDecorator</text>
    <text class="dcode" x="36" y="76">try { MDC.put("reqId", id); chain.doFilter(); }</text>
    <text class="dcode" x="36" y="100">finally { MDC.clear(); SecurityContextHolder.clear(); }</text>
    <text class="dsub" x="226" y="132" text-anchor="middle">Java 21+ alternative: ScopedValue.where(USER, u).run(...)</text>
    <text class="tgood" x="226" y="158" text-anchor="middle">Immutable &amp; auto-cleared when scope exits!</text>

    <rect class="dbox" x="464" y="22" width="420" height="162" rx="10"/>
    <text class="taccent" x="674" y="48" text-anchor="middle">2. Transactional Outbox Relay Thread</text>
    <text class="dcode" x="484" y="76">TX: INSERT orders + INSERT outbox_events (1 commit)</text>
    <text class="dcode" x="484" y="100">Poller: SELECT ... FOR UPDATE SKIP LOCKED LIMIT 50</text>
    <text class="dsub" x="674" y="132" text-anchor="middle">Publishes to Kafka → marks published_at = now()</text>
    <text class="tgood" x="674" y="158" text-anchor="middle">Zero lost events if pod crashes mid-checkout</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--green)"></i>Guaranteed Cleanup / Atomic Delivery</span>
    <span><i style="background:var(--accent)"></i>SKIP LOCKED Multi-Pod Poller</span>
  </div>
</figure>

<h2>Worked Example: Leak-Proof TaskDecorator + SKIP LOCKED Outbox Worker</h2>
<p>Notice <code>FOR UPDATE SKIP LOCKED</code> in the Outbox poller SQL below: both CartCraft pods run the scheduled poller thread concurrently without ever locking each other or publishing the same order twice.</p>

<pre><code>@Bean
public TaskDecorator mdcAndSecurityDecorator() {
    return runnable -&gt; {
        Map&lt;String, String&gt; callerMdc = MDC.getCopyOfContextMap();
        SecurityContext callerAuth = SecurityContextHolder.getContext();
        return () -&gt; {
            try {
                if (callerMdc != null) MDC.setContextMap(callerMdc);
                SecurityContextHolder.setContext(callerAuth);
                runnable.run();
            } finally {
                // ALWAYS scrub pooled worker thread before it returns to pool!
                MDC.clear();
                SecurityContextHolder.clearContext();
            }
        };
    };
}</code></pre>

<pre><code>-- Outbox relay query run every 200 ms by each pod's single-thread scheduler
SELECT id, aggregate_id, payload_json
  FROM outbox_events
 WHERE published_at IS NULL
 ORDER BY created_at ASC
 LIMIT 50
   FOR UPDATE SKIP LOCKED;</code></pre>

<div class="callout mistake">
  <span class="label">Mistake</span>
  Using <code>InheritableThreadLocal</code> with thread pools. A worker thread inherits values only once when the thread is <em>first created</em>, permanently stamping the first shopper's user ID onto jobs run hours later!
</div>
`
      }
    ]
  }
];
