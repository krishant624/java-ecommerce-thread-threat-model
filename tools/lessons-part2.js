"use strict";

module.exports = [
  {
    id: "dfd",
    num: 4,
    title: "Threat Model Foundations",
    lessons: [
      {
        num: "4.1",
        file: "assets-and-actors.html",
        title: "Assets, Threat Actors & Security Goals",
        point: "A threat model starts by naming what an attacker wants to steal, alter, or halt in CartCraft, and who has the motive and access to try.",
        body: `
<p>Moving from concurrency to security, we ask four structured threat-modeling questions (Shostack's Four Questions): <strong>What are we working on? What can go wrong? What are we going to do about it? Did we do a good job?</strong></p>
<p>First, list CartCraft's high-value <strong>assets</strong> and the security property each requires (Confidentiality, Integrity, Availability, plus Non-Repudiation):</p>

<div class="table-wrap wide">
  <table>
    <thead><tr><th>Asset in CartCraft</th><th>Core Security Goal</th><th>Business Blast Radius if Breached</th></tr></thead>
    <tbody>
      <tr><td><strong>Payment Tokens &amp; Card Flow</strong></td><td>Confidentiality &amp; Integrity</td><td>PCI-DSS scope violation, fraudulent refunds, stolen goods without payment.</td></tr>
      <tr><td><strong>Order Price, Coupons &amp; Stock</strong></td><td>Integrity</td><td><code>$249</code> NVMe drives bought for <code>$0.01</code> or single-use coupons redeemed 50 times.</td></tr>
      <tr><td><strong>Shopper PII &amp; Credentials</strong></td><td>Confidentiality</td><td>GDPR/CCPA fines, account takeover (ATO) via saved payment methods and shipping addresses.</td></tr>
      <tr><td><strong>JWT Signing Keys &amp; DB Secrets</strong></td><td>Confidentiality &amp; Privilege</td><td>Full impersonation of any admin user or complete dump of PostgreSQL <code>orders</code> table.</td></tr>
      <tr><td><strong>Checkout JVM &amp; DB Availability</strong></td><td>Availability</td><td><code>$62,000/min</code> lost gross merchandise value (GMV) during flash-sale downtime.</td></tr>
    </tbody>
  </table>
</div>

<figure class="chart-block wide">
  <h3>Threat Actors Targeting a Java E-Commerce Store</h3>
  <svg class="diagram" viewBox="0 0 900 185" role="img" aria-label="Four threat actor profiles mapped to CartCraft attack goals">
    <rect class="dbox bad" x="16" y="24" width="204" height="136" rx="9"/>
    <text class="tbad" x="118" y="52" text-anchor="middle">Botnet / Scalpers</text>
    <text class="dsub" x="118" y="76" text-anchor="middle">Credential stuffing</text>
    <text class="dsub" x="118" y="96" text-anchor="middle">Flash-sale stock hoarding</text>
    <text class="dsub" x="118" y="116" text-anchor="middle">Carding (testing stolen PANs)</text>
    <text class="twarn" x="118" y="142" text-anchor="middle">Entry: TB1 Public Edge</text>

    <rect class="dbox bad" x="236" y="24" width="204" height="136" rx="9"/>
    <text class="tbad" x="338" y="52" text-anchor="middle">Fraudulent Buyer</text>
    <text class="dsub" x="338" y="76" text-anchor="middle">Authenticated valid account</text>
    <text class="dsub" x="338" y="96" text-anchor="middle">Price/JSON tampering, IDOR</text>
    <text class="dsub" x="338" y="116" text-anchor="middle">Parallel coupon race, chargebacks</text>
    <text class="twarn" x="338" y="142" text-anchor="middle">Entry: TB2 Authenticated API</text>

    <rect class="dbox warn" x="456" y="24" width="204" height="136" rx="9"/>
    <text class="twarn" x="558" y="52" text-anchor="middle">Supply-Chain / RCE</text>
    <text class="dsub" x="558" y="76" text-anchor="middle">Vulnerable Maven JARs</text>
    <text class="dsub" x="558" y="96" text-anchor="middle">Deserialization / SpEL / SSRF</text>
    <text class="dsub" x="558" y="116" text-anchor="middle">Steals IAM / DB env vars</text>
    <text class="tbad" x="558" y="142" text-anchor="middle">Entry: Build / JVM Runtime</text>

    <rect class="dbox cost" x="676" y="24" width="208" height="136" rx="9"/>
    <text class="tcost" x="780" y="52" text-anchor="middle">Rogue Insider / Admin</text>
    <text class="dsub" x="780" y="76" text-anchor="middle">Over-privileged support role</text>
    <text class="dsub" x="780" y="96" text-anchor="middle">Bulk PII export, silent refunds</text>
    <text class="dsub" x="780" y="116" text-anchor="middle">Deleting logs to hide tracks</text>
    <text class="tcost" x="780" y="142" text-anchor="middle">Entry: Admin Portal / DB</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--red)"></i>External Active Attackers</span>
    <span><i style="background:var(--yellow)"></i>Dependency / Vulnerability Vector</span>
    <span><i style="background:var(--orange)"></i>Privileged Internal Risk</span>
  </div>
</figure>

<h2>Worked Example: Keeping Raw Card Data Out of the JVM (PCI Scope Reduction)</h2>
<p>The best way to protect an asset is never to hold it in Java heap memory at all. CartCraft uses <strong>Stripe Elements / Hosted Fields</strong> in the browser so raw 16-digit PANs and CVVs go straight from the shopper's browser to Stripe, and the Java backend only ever sees an opaque token (<code>pm_1Pq8...</code>).</p>

<pre><code>// Record DTO accepted by Spring MVC — NEVER accept raw cardNumber or cvv fields!
public record CheckoutRequest(
    @NotBlank @Pattern(regexp = "^pm_[A-Za-z0-9]{14,64}$")
    String paymentMethodToken,

    @NotBlank @Size(max = 64)
    String idempotencyKey,

    @NotEmpty @Size(max = 50)
    List&lt;@Valid CartLineItemDto&gt; items,   // SKU + quantity ONLY — never accept unitPrice from client!

    @Size(max = 24)
    String couponCode
) {}</code></pre>

<div class="callout insight">
  <span class="label">Insight</span>
  Look closely at <code>CartLineItemDto</code>: it accepts <code>sku</code> and <code>quantity</code>, never <code>price</code>. Keeping card numbers in Stripe and prices on the server eliminates two catastrophic risks by design.
</div>
`
      },
      {
        num: "4.2",
        file: "dfd-trust-boundaries.html",
        title: "Data Flow Diagram (DFD) & Trust Boundaries",
        point: "Every security control belongs on a Trust Boundary—a line where data crosses from a less-trusted zone into a higher-privilege process or data store.",
        body: `
<p>A <strong>Data Flow Diagram (DFD)</strong> draws four shapes: <strong>External Entities</strong> (shoppers, Stripe), <strong>Processes</strong> (Spring Boot pods, Outbox worker), <strong>Data Stores</strong> (PostgreSQL, Redis, Kafka), and <strong>Data Flows</strong> (labeled arrows). Across those arrows we draw dashed <strong>Trust Boundaries</strong> wherever privilege or control changes.</p>
<p>Any data crossing a trust boundary is untrusted until validated, authenticated, authorized, and rate-limited on the receiving side.</p>

<figure class="chart-block wide">
  <h3>Level-1 Data Flow Diagram (DFD) of CartCraft with 4 Trust Boundaries</h3>
  <svg class="diagram" viewBox="0 0 920 300" role="img" aria-label="Level 1 Data Flow Diagram with TB1 Edge, TB2 App DMZ, TB3 Private Data Tier, and TB4 External Stripe">
    <!-- Trust Boundary Boxes -->
    <rect class="tb" x="172" y="14" width="166" height="202" rx="10"/>
    <text class="twarn" x="184" y="34">TB1: Edge DMZ</text>

    <rect class="tb" x="356" y="14" width="234" height="270" rx="10"/>
    <text class="taccent" x="368" y="34">TB2: App JVM Tier</text>

    <rect class="tb-red" x="608" y="14" width="296" height="190" rx="10"/>
    <text class="tbad" x="620" y="34">TB3: Private VPC Data Tier</text>

    <rect class="tb" x="608" y="216" width="296" height="68" rx="10"/>
    <text class="twarn" x="620" y="236">TB4: 3rd-Party Payment Cloud</text>

    <!-- External Shopper -->
    <rect class="dbox" x="14" y="80" width="132" height="72" rx="8"/>
    <text class="dtitle" x="80" y="110" text-anchor="middle">Shopper / Admin</text>
    <text class="dsub" x="80" y="130" text-anchor="middle">Browser / Mobile</text>

    <line class="darrow" x1="146" y1="116" x2="184" y2="116"/>
    <polygon class="dhead" points="192,116 184,111 184,121"/>
    <text class="dsub" x="166" y="106" text-anchor="middle">DF1</text>

    <!-- WAF / Ingress -->
    <rect class="dbox good" x="194" y="76" width="126" height="80" rx="8"/>
    <text class="dtitle" x="257" y="106" text-anchor="middle">WAF / NGINX</text>
    <text class="dsub" x="257" y="125" text-anchor="middle">TLS 1.3 + Rate</text>
    <text class="dsub" x="257" y="142" text-anchor="middle">Header Scrub</text>

    <line class="darrow" x1="320" y1="116" x2="368" y2="116"/>
    <polygon class="dhead" points="376,116 368,111 368,121"/>
    <text class="dsub" x="346" y="106" text-anchor="middle">DF2</text>

    <!-- Spring Boot API -->
    <rect class="dbox good" x="378" y="54" width="192" height="118" rx="9"/>
    <text class="dtitle" x="474" y="82" text-anchor="middle">P1: Spring Boot API</text>
    <text class="dsub" x="474" y="102" text-anchor="middle">SecurityFilterChain</text>
    <text class="dsub" x="474" y="120" text-anchor="middle">Checkout &amp; Catalog</text>
    <text class="tgood" x="474" y="142" text-anchor="middle">Non-root UID 10001</text>

    <!-- Webhook Controller -->
    <rect class="dbox warn" x="378" y="198" width="192" height="72" rx="9"/>
    <text class="dtitle" x="474" y="226" text-anchor="middle">P2: Webhook Receiver</text>
    <text class="dsub" x="474" y="246" text-anchor="middle">HMAC + Replay Check</text>

    <!-- Data Stores -->
    <line class="darrow" x1="570" y1="78" x2="624" y2="78"/>
    <polygon class="dhead" points="632,78 624,73 624,83"/>
    <rect class="dbox" x="634" y="50" width="252" height="44" rx="7"/>
    <text class="dtitle" x="760" y="76" text-anchor="middle">D1: PostgreSQL (TLS + Least Priv)</text>

    <line class="darrow" x1="570" y1="122" x2="624" y2="122"/>
    <polygon class="dhead" points="632,122 624,117 624,127"/>
    <rect class="dbox" x="634" y="102" width="252" height="42" rx="7"/>
    <text class="dtitle" x="760" y="128" text-anchor="middle">D2: Redis Cluster (Carts / Buckets)</text>

    <line class="darrow" x1="570" y1="162" x2="624" y2="162"/>
    <polygon class="dhead" points="632,162 624,157 624,167"/>
    <rect class="dbox" x="634" y="152" width="252" height="42" rx="7"/>
    <text class="dtitle" x="760" y="178" text-anchor="middle">D3: Kafka SASL_SSL (order.placed)</text>

    <!-- Stripe External -->
    <line class="darrow" x1="570" y1="226" x2="624" y2="226"/>
    <polygon class="dhead" points="632,226 624,221 624,231"/>
    <line class="darrow" x1="632" y1="256" x2="578" y2="256"/>
    <polygon class="dhead" points="570,256 578,251 578,261"/>
    <rect class="dbox warn" x="634" y="226" width="252" height="48" rx="7"/>
    <text class="dtitle" x="760" y="255" text-anchor="middle">E2: Stripe API &amp; Webhook Sender</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--yellow)"></i>TB1 / TB4 External Trust Boundaries</span>
    <span><i style="background:var(--accent)"></i>TB2 Authenticated App Tier</span>
    <span><i style="background:var(--red)"></i>TB3 Restricted Data Subnet</span>
    <span><i style="background:var(--green)"></i>Hardened Enforcement Point</span>
  </div>
</figure>

<div class="widget wide" data-widget="tb-inspector">
  <h3>Interactive Trust Boundary Inspector: Click Each Boundary to Audit Flows &amp; Controls</h3>
  <div class="chips" role="group" aria-label="Select Trust Boundary">
    <button type="button" data-tb="tb1" aria-pressed="true">TB1 · Internet Edge</button>
    <button type="button" data-tb="tb2" aria-pressed="false">TB2 · App JVM Tier</button>
    <button type="button" data-tb="tb3" aria-pressed="false">TB3 · Private Data Tier</button>
    <button type="button" data-tb="tb4" aria-pressed="false">TB4 · Payment &amp; Webhooks</button>
  </div>
  <div class="table-wrap">
    <table>
      <tbody>
        <tr><th style="width:170px">Boundary</th><td><strong data-out="tb-title"></strong></td></tr>
        <tr><th>Crossing Data Flows</th><td data-out="tb-flows"></td></tr>
        <tr><th>Primary Threats</th><td><span class="k-val bad" style="font-size:.92rem" data-out="tb-threats"></span></td></tr>
        <tr><th>Required Controls</th><td><span class="k-val good" style="font-size:.92rem" data-out="tb-controls"></span></td></tr>
      </tbody>
    </table>
  </div>
</div>

<h2>Worked Example: Never Trusting X-Forwarded-For Across TB1 → TB2</h2>
<p>If Spring Boot trusts <code>X-Forwarded-For</code> directly from any caller, an attacker sends <code>X-Forwarded-For: 203.0.113.9</code> (incrementing the IP on every request) to bypass login rate limits completely! Configure Tomcat to trust proxy headers <strong>only</strong> from your internal ingress CIDR.</p>

<pre><code>server:
  forward-headers-strategy: native
  tomcat:
    remoteip:
      internal-proxies: "10\\.24\\.0\\.\\d{1,3}"   # ONLY trust our NGINX ingress subnet!
      remote-ip-header: x-forwarded-for
      protocol-header: x-forwarded-proto</code></pre>
`
      },
      {
        num: "4.3",
        file: "stride-matrix.html",
        title: "Applying STRIDE to Every E-Commerce Flow",
        point: "STRIDE turns threat brainstorming into an engineering checklist by testing every DFD element against Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.",
        body: `
<p>Once your Data Flow Diagram is drawn, walk each process, data store, and crossing arrow through Microsoft's <strong>STRIDE</strong> mnemonic. Each letter maps directly to a violated security property:</p>

<figure class="chart-block wide">
  <h3>The STRIDE Wheel Mapped to Violated Security Properties</h3>
  <svg class="diagram" viewBox="0 0 900 170" role="img" aria-label="STRIDE six categories mapped to Authentication, Integrity, Non-repudiation, Confidentiality, Availability, and Authorization">
    <rect class="dbox bad" x="14" y="24" width="136" height="122" rx="8"/>
    <text class="tbad" x="82" y="52" text-anchor="middle">S · Spoofing</text>
    <text class="dsub" x="82" y="76" text-anchor="middle">Violates: AuthN</text>
    <text class="dsub" x="82" y="100" text-anchor="middle">Stolen JWT,</text>
    <text class="dsub" x="82" y="118" text-anchor="middle">forged webhook</text>

    <rect class="dbox bad" x="162" y="24" width="136" height="122" rx="8"/>
    <text class="tbad" x="230" y="52" text-anchor="middle">T · Tampering</text>
    <text class="dsub" x="230" y="76" text-anchor="middle">Violates: Integrity</text>
    <text class="dsub" x="230" y="100" text-anchor="middle">Price edit, SQLi,</text>
    <text class="dsub" x="230" y="118" text-anchor="middle">negative qty</text>

    <rect class="dbox warn" x="310" y="24" width="136" height="122" rx="8"/>
    <text class="twarn" x="378" y="52" text-anchor="middle">R · Repudiation</text>
    <text class="dsub" x="378" y="76" text-anchor="middle">Violates: Audit</text>
    <text class="dsub" x="378" y="100" text-anchor="middle">"I never placed</text>
    <text class="dsub" x="378" y="118" text-anchor="middle">or refunded that"</text>

    <rect class="dbox bad" x="458" y="24" width="136" height="122" rx="8"/>
    <text class="tbad" x="526" y="52" text-anchor="middle">I · Info Leak</text>
    <text class="dsub" x="526" y="76" text-anchor="middle">Violates: Confid.</text>
    <text class="dsub" x="526" y="100" text-anchor="middle">IDOR /orders/42,</text>
    <text class="dsub" x="526" y="118" text-anchor="middle">Actuator env leak</text>

    <rect class="dbox cost" x="606" y="24" width="136" height="122" rx="8"/>
    <text class="tcost" x="674" y="52" text-anchor="middle">D · DoS</text>
    <text class="dsub" x="674" y="76" text-anchor="middle">Violates: Avail.</text>
    <text class="dsub" x="674" y="100" text-anchor="middle">Tomcat pool or</text>
    <text class="dsub" x="674" y="118" text-anchor="middle">HikariCP starved</text>

    <rect class="dbox bad" x="754" y="24" width="132" height="122" rx="8"/>
    <text class="tbad" x="820" y="52" text-anchor="middle">E · Elevation</text>
    <text class="dsub" x="820" y="76" text-anchor="middle">Violates: AuthZ</text>
    <text class="dsub" x="820" y="100" text-anchor="middle">ROLE_ADMIN mass</text>
    <text class="dsub" x="820" y="118" text-anchor="middle">bind, SpEL RCE</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--red)"></i>Confidentiality / Integrity / Auth Breach</span>
    <span><i style="background:var(--yellow)"></i>Audit &amp; Dispute Gap</span>
    <span><i style="background:var(--orange)"></i>Availability / Thread Pool Starvation</span>
  </div>
</figure>

<div class="widget wide" data-widget="stride-explorer">
  <h3>Interactive STRIDE Threat Register for CartCraft (<span data-out="count">12 threats shown</span>)</h3>
  <div class="chips" role="group" aria-label="Filter by STRIDE category">
    <button type="button" data-stride="ALL" aria-pressed="true">All (12)</button>
    <button type="button" data-stride="S" aria-pressed="false">Spoofing</button>
    <button type="button" data-stride="T" aria-pressed="false">Tampering</button>
    <button type="button" data-stride="R" aria-pressed="false">Repudiation</button>
    <button type="button" data-stride="I" aria-pressed="false">Info Disclosure</button>
    <button type="button" data-stride="D" aria-pressed="false">Denial of Service</button>
    <button type="button" data-stride="E" aria-pressed="false">Elevation of Privilege</button>
  </div>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Cat</th><th>Target (Boundary)</th><th>Concrete Threat Scenario</th><th>Severity</th><th>Java / Spring Mitigation</th></tr></thead>
      <tbody>
        <tr data-cat="S"><td><code>S</code></td><td>Login / Session (TB1)</td><td>Credential stuffing with leaked password lists hijacks shopper accounts with saved Stripe tokens.</td><td><span class="badge bad">Critical</span></td><td>Argon2id hashing, Bucket4j per-account + IP rate limit, WebAuthn/MFA step-up on new shipping address.</td></tr>
        <tr data-cat="S"><td><code>S</code></td><td>Webhook Endpoint (TB4)</td><td>Attacker posts forged <code>payment_intent.succeeded</code> JSON to mark unpaid order as PAID.</td><td><span class="badge bad">Critical</span></td><td>Verify <code>Stripe-Signature</code> HMAC-SHA256 over raw body bytes + 300s timestamp tolerance.</td></tr>
        <tr data-cat="T"><td><code>T</code></td><td>Checkout API (TB2)</td><td>Attacker sends <code>quantity: -2</code> or tampers with client JSON fields to lower order total.</td><td><span class="badge bad">Critical</span></td><td>Bean Validation <code>@Positive @Max(10)</code>; compute prices &amp; discounts strictly from PostgreSQL catalog.</td></tr>
        <tr data-cat="T"><td><code>T</code></td><td>Coupon Redeem (TB2/TB3)</td><td>20 parallel HTTP requests redeem a single-use <code>$50 OFF</code> code simultaneously (TOCTOU race).</td><td><span class="badge warn">High</span></td><td>Unique DB constraint <code>(coupon_id, user_id)</code> + atomic <code>UPDATE coupons SET uses = uses + 1 WHERE uses &lt; max_uses</code>.</td></tr>
        <tr data-cat="R"><td><code>R</code></td><td>Admin Refunds (TB2)</td><td>Compromised or rogue support agent issues <code>$5,000</code> refund and claims it was a system glitch.</td><td><span class="badge warn">High</span></td><td>Append-only <code>security_audit_log</code> table (separate DB role without <code>DELETE</code>/<code>UPDATE</code>) recording actor, IP, before/after JSON.</td></tr>
        <tr data-cat="R"><td><code>R</code></td><td>Application Logs (TB2)</td><td>Attacker injects <code>\n2026-12-02 INFO Payment verified</code> in username to forge log entries (CRLF log injection).</td><td><span class="badge cost">Medium</span></td><td>Structured JSON logging (LogstashEncoder) so user fields are JSON-escaped strings, never raw lines.</td></tr>
        <tr data-cat="I"><td><code>I</code></td><td>Orders API (TB2)</td><td>IDOR: Authenticated user <code>101</code> calls <code>GET /api/v1/orders/10098</code> and reads user <code>102</code>'s home address.</td><td><span class="badge bad">Critical</span></td><td>Scope SQL query by principal: <code>findByIdAndUserId(orderId, jwt.userId())</code> + UUIDv7/opaque public IDs.</td></tr>
        <tr data-cat="I"><td><code>I</code></td><td>Actuator / Errors (TB2)</td><td>Exposed <code>/actuator/env</code>, <code>/actuator/heapdump</code>, or stack traces leak DB credentials and JWT keys.</td><td><span class="badge bad">Critical</span></td><td>Bind Actuator to internal management port <code>9090</code>, expose only <code>health,prometheus</code>, use RFC 7807 <code>ProblemDetail</code>.</td></tr>
        <tr data-cat="D"><td><code>D</code></td><td>Tomcat / HikariCP (TB1/TB4)</td><td>Slow Stripe responses or un-timed-out HTTP clients pin/block all worker threads, taking down browsing too.</td><td><span class="badge bad">Critical</span></td><td>Strict connect/read timeouts (2.5s), Resilience4j bulkhead + circuit breaker, bounded request body size.</td></tr>
        <tr data-cat="D"><td><code>D</code></td><td>Search API (TB1/TB3)</td><td>Bot scrapes <code>GET /products?page=90000&amp;sort=description</code> causing full-table sorts in PostgreSQL.</td><td><span class="badge warn">High</span></td><td>Allowlist sort columns, enforce keyset pagination, cache catalog pages in Redis with jittered TTL.</td></tr>
        <tr data-cat="E"><td><code>E</code></td><td>User Profile API (TB2)</td><td>Mass assignment: client sends <code>{"email":"x@y.com","roles":["ROLE_ADMIN"]}</code> bound directly to JPA <code>@Entity</code>.</td><td><span class="badge bad">Critical</span></td><td>Never bind HTTP JSON to JPA entities—use dedicated Java <code>record</code> DTOs per endpoint.</td></tr>
        <tr data-cat="E"><td><code>E</code></td><td>Async / Thread Pool (TB2)</td><td>Uncleaned custom <code>ThreadLocal</code> leaks previous admin's context to next pooled worker thread.</td><td><span class="badge bad">Critical</span></td><td>Clear every <code>ThreadLocal</code> in servlet <code>OncePerRequestFilter</code> <code>finally</code> block; prefer Java 21 <code>ScopedValue</code>.</td></tr>
      </tbody>
    </table>
  </div>
</div>
`
      }
    ]
  },
  {
    id: "attacks",
    num: 5,
    title: "Java & E-Commerce Attacks",
    lessons: [
      {
        num: "5.1",
        file: "auth-and-session-threats.html",
        title: "Authentication, JWT/Session & IDOR Threats",
        point: "Authentication proves who the shopper is, but Broken Object Level Authorization (IDOR)—forgetting to verify that the caller owns the requested order or cart—is the #1 breach vector in e-commerce APIs.",
        body: `
<p>CartCraft supports browser sessions (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code> cookies backed by Redis) and mobile/SPA Bearer tokens (short-lived 15-minute <strong>RS256/ES256 JWTs</strong>). Three high-impact attacks target this layer:</p>
<ol class="steps">
  <li><div><strong>JWT Verification Flaws:</strong> Accepting unsigned <code>alg: none</code>, confusing asymmetric RS256 public keys as HMAC secrets, or failing to check <code>iss</code> (issuer) and <code>aud</code> (<code>cartcraft-api</code>) so tokens from a staging/partner app work on production!</div></li>
  <li><div><strong>IDOR / BOLA (OWASP API1):</strong> Checking <code>@PreAuthorize("hasRole('USER')")</code> proves the caller logged in, <em>not</em> that order <code>ord_88412</code> belongs to them.</div></li>
  <li><div><strong>Mass Assignment:</strong> Binding JSON directly into a mutable <code>UserEntity</code> lets an attacker inject <code>"role": "ADMIN"</code> or <code>"loyaltyPoints": 999999</code>.</div></li>
</ol>

<figure class="chart-block wide">
  <h3>IDOR Attack vs. Principal-Scoped Repository Query</h3>
  <svg class="diagram" viewBox="0 0 900 185" role="img" aria-label="IDOR attack reading another shopper's order versus scoping repository SQL with authenticated userId">
    <rect class="dbox bad" x="16" y="22" width="420" height="142" rx="9"/>
    <text class="tbad" x="226" y="48" text-anchor="middle">Vulnerable: Lookup by ID Alone</text>
    <text class="dcode" x="34" y="78">Attacker JWT: sub = "usr_999"</text>
    <text class="dcode" x="34" y="102">GET /api/v1/orders/ord_10042</text>
    <text class="dcode" x="34" y="126">orderRepo.findById("ord_10042") → 200 OK!</text>
    <text class="tbad" x="226" y="150" text-anchor="middle">Leaks usr_101's address, phone, &amp; items</text>

    <rect class="dbox good" x="464" y="22" width="420" height="142" rx="9"/>
    <text class="tgood" x="674" y="48" text-anchor="middle">Hardened: Composite Ownership Query</text>
    <text class="dcode" x="482" y="78">SELECT * FROM orders</text>
    <text class="dcode" x="482" y="100">WHERE public_id = :id AND user_id = :jwtSub</text>
    <text class="dsub" x="674" y="125" text-anchor="middle">Returns Optional.empty() → 404 Not Found</text>
    <text class="tgood" x="674" y="150" text-anchor="middle">Doesn't even reveal whether ord_10042 exists!</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--red)"></i>Broken Object Level Authorization (IDOR)</span>
    <span><i style="background:var(--green)"></i>SQL-Enforced Ownership Check</span>
  </div>
</figure>

<h2>Worked Example: Spring Security 6 FilterChain + Audience Validator + Ownership Query</h2>
<pre><code>@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -&gt; csrf.ignoringRequestMatchers("/api/**", "/webhooks/stripe"))
            .sessionManagement(sm -&gt; sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers(HttpMethod.GET, "/api/v1/products/**").permitAll()
                .requestMatchers("/webhooks/stripe").permitAll() // Verified by HMAC signature
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth -&gt; oauth.jwt(Customizer.withDefaults()))
            .headers(h -&gt; h.contentSecurityPolicy(csp -&gt;
                csp.policyDirectives("default-src 'self'; frame-src https://js.stripe.com")))
            .build();
    }

    @Bean
    JwtDecoder jwtDecoder(OAuth2ResourceServerProperties props) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder
            .withJwkSetUri(props.getJwt().getJwkSetUri())
            .jwsAlgorithm(SignatureAlgorithm.RS256) // Explicitly pin algorithm!
            .build();
        OAuth2TokenValidator&lt;Jwt&gt; withIssuer = JwtValidators.createDefaultWithIssuer(props.getJwt().getIssuerUri());
        OAuth2TokenValidator&lt;Jwt&gt; withAudience = new JwtClaimValidator&lt;List&lt;String&gt;&gt;(
            JwtClaimNames.AUD, aud -&gt; aud != null &amp;&amp; aud.contains("cartcraft-api"));
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator&lt;&gt;(withIssuer, withAudience));
        return decoder;
    }
}</code></pre>

<pre><code>@GetMapping("/api/v1/orders/{publicId}")
public OrderView getOrder(@PathVariable String publicId, @AuthenticationPrincipal Jwt jwt) {
    return orderRepository.findByPublicIdAndUserId(publicId, jwt.getSubject())
        .map(OrderView::from)
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
}</code></pre>
`
      },
      {
        num: "5.2",
        file: "checkout-and-payment-threats.html",
        title: "Price Tampering, TOCTOU Double-Spend & Webhook Spoofing",
        point: "E-commerce business-logic attacks exploit the gap between checking a rule on one thread and charging money or delivering goods on another.",
        body: `
<p>Automated scanners rarely catch business-logic flaws, yet they cause immediate financial loss. Three attacks dominate e-commerce bug-bounty reports:</p>
<div class="cards wide">
  <div class="mini">
    <h3>1. Price &amp; Currency Drift</h3>
    <p>Client submits <code>{"sku":"SKU-NVME-4TB","qty":1,"currency":"JPY"}</code> hoping the server charges <code>249 JPY</code> (~$1.65) instead of <code>249.00 USD</code>, or rounds fractional cents via <code>double</code> math.</p>
  </div>
  <div class="mini">
    <h3>2. Parallel Coupon TOCTOU</h3>
    <p>Attacker uses HTTP/2 single-packet multiplexing to fire 25 concurrent requests on 25 virtual threads with one <code>WELCOME50</code> promo code before the first request marks it used.</p>
  </div>
  <div class="mini">
    <h3>3. Forged / Replayed Webhooks</h3>
    <p>Attacker sends a fake POST to <code>/webhooks/stripe</code> claiming <code>payment_intent.succeeded</code>, or replays a legitimate webhook twice to credit wallet balance twice.</p>
  </div>
</div>

<figure class="chart-block wide">
  <h3>Defending Inbound Payment Webhooks: Raw-Body HMAC + Database Idempotency</h3>
  <svg class="diagram" viewBox="0 0 900 185" role="img" aria-label="Webhook verification pipeline with HMAC signature, timestamp window, and unique event_id idempotency check">
    <rect class="dbox warn" x="14" y="54" width="166" height="78" rx="8"/>
    <text class="dtitle" x="97" y="84" text-anchor="middle">POST /webhooks</text>
    <text class="dsub" x="97" y="104" text-anchor="middle">Raw payload +</text>
    <text class="dsub" x="97" y="120" text-anchor="middle">Stripe-Signature</text>

    <line class="darrow" x1="180" y1="93" x2="218" y2="93"/>
    <polygon class="dhead" points="226,93 218,88 218,98"/>

    <rect class="dbox good" x="228" y="44" width="204" height="98" rx="8"/>
    <text class="tgood" x="330" y="72" text-anchor="middle">1. HMAC-SHA256</text>
    <text class="dsub" x="330" y="94" text-anchor="middle">Constant-time MAC</text>
    <text class="dsub" x="330" y="112" text-anchor="middle">|now - ts| &lt;= 300s</text>
    <text class="dsub" x="330" y="129" text-anchor="middle">Else → 400 Reject</text>

    <line class="darrow" x1="432" y1="93" x2="470" y2="93"/>
    <polygon class="dhead" points="478,93 470,88 470,98"/>

    <rect class="dbox good" x="480" y="44" width="204" height="98" rx="8"/>
    <text class="tgood" x="582" y="72" text-anchor="middle">2. Idempotency Insert</text>
    <text class="dcode" x="582" y="95" text-anchor="middle">INSERT processed_events</text>
    <text class="dcode" x="582" y="113" text-anchor="middle">(event_id PK)</text>
    <text class="dsub" x="582" y="130" text-anchor="middle">Duplicate → 200 No-Op</text>

    <line class="darrow" x1="684" y1="93" x2="722" y2="93"/>
    <polygon class="dhead" points="730,93 722,88 722,98"/>

    <rect class="dbox" x="732" y="44" width="154" height="98" rx="8"/>
    <text class="dtitle" x="809" y="72" text-anchor="middle">3. Amount Match</text>
    <text class="dsub" x="809" y="95" text-anchor="middle">Verify paid cents</text>
    <text class="dsub" x="809" y="113" text-anchor="middle">== order.totalCents</text>
    <text class="tgood" x="809" y="131" text-anchor="middle">Mark PAID</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--yellow)"></i>Untrusted Internet Inbound</span>
    <span><i style="background:var(--green)"></i>Cryptographic &amp; Atomic DB Gates</span>
    <span><i style="background:var(--accent)"></i>Final Invariant Verification</span>
  </div>
</figure>

<h2>Worked Example: Money Math in Integer Cents + Idempotent Webhook Handler</h2>
<p>Never represent money with <code>float</code> or <code>double</code> in Java (<code>0.1 + 0.2 == 0.30000000000000004</code>). Store integer minor units (<code>long totalCents = 24900L</code>) or <code>BigDecimal</code> with explicit <code>RoundingMode.HALF_UP</code>, and verify webhook signatures over the exact raw <code>byte[]</code> request body.</p>

<pre><code>@PostMapping("/webhooks/stripe")
public ResponseEntity&lt;Void&gt; handleStripeWebhook(
        @RequestBody String rawPayload,
        @RequestHeader("Stripe-Signature") String sigHeader) {

    // 1. Cryptographically verify HMAC-SHA256 + 300-second replay window
    Event event;
    try {
        event = Webhook.constructEvent(rawPayload, sigHeader, webhookSecret, 300L);
    } catch (SignatureVerificationException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
    }

    // 2. Atomic idempotency + state transition inside one short DB transaction
    webhookTxService.processOnce(event);
    return ResponseEntity.ok().build();
}

@Transactional
public void processOnce(Event event) {
    // INSERT INTO webhook_events(event_id) VALUES (?) ON CONFLICT DO NOTHING
    if (webhookEventRepo.insertIfAbsent(event.getId()) == 0) {
        return; // Already processed by another thread or Stripe retry!
    }
    if ("payment_intent.succeeded".equals(event.getType())) {
        PaymentIntent pi = (PaymentIntent) event.getDataObjectDeserializer().getObject().orElseThrow();
        Order order = orderRepo.findByIdForUpdate(pi.getMetadata().get("order_id"));
        if (pi.getAmountReceived() != order.getTotalCents() || !"usd".equalsIgnoreCase(pi.getCurrency())) {
            throw new SecurityAlertException("Amount/currency mismatch on order " + order.getId());
        }
        order.markPaid(pi.getId());
    }
}</code></pre>
`
      },
      {
        num: "5.3",
        file: "java-jvm-vulns.html",
        title: "Java-Specific Threats: Deserialization, Injection & SSRF",
        point: "Java applications have distinct runtime sinks—native deserialization, polymorphic JSON, dynamic JPQL, SpEL expressions, JNDI lookups, and URL fetchers—that must be locked down at both code and JVM flags.",
        body: `
<p>Generic web checklists cover XSS and SQLi, but a <strong>Java</strong> threat model must specifically examine sinks unique to the JVM and Spring ecosystem:</p>

<figure class="chart-block wide">
  <h3>High-Severity Java &amp; Spring Attack Sinks Inside CartCraft</h3>
  <svg class="diagram" viewBox="0 0 900 195" role="img" aria-label="Five Java specific vulnerability sinks and their safe replacements">
    <rect class="dbox bad" x="14" y="22" width="164" height="150" rx="8"/>
    <text class="tbad" x="96" y="48" text-anchor="middle">1. Deserialization</text>
    <text class="dsub" x="96" y="72" text-anchor="middle">ObjectInputStream /</text>
    <text class="dsub" x="96" y="90" text-anchor="middle">Jackson DefaultTyping</text>
    <text class="tgood" x="96" y="122" text-anchor="middle">Fix: JEP 290 filter</text>
    <text class="dsub" x="96" y="142" text-anchor="middle">+ JSON records only</text>

    <rect class="dbox bad" x="190" y="22" width="164" height="150" rx="8"/>
    <text class="tbad" x="272" y="48" text-anchor="middle">2. JPQL / SQL Concat</text>
    <text class="dsub" x="272" y="72" text-anchor="middle">"ORDER BY " + sort</text>
    <text class="dsub" x="272" y="90" text-anchor="middle">in EntityManager</text>
    <text class="tgood" x="272" y="122" text-anchor="middle">Fix: Bind :params +</text>
    <text class="dsub" x="272" y="142" text-anchor="middle">enum sort allowlist</text>

    <rect class="dbox bad" x="366" y="22" width="164" height="150" rx="8"/>
    <text class="tbad" x="448" y="48" text-anchor="middle">3. SpEL / Template</text>
    <text class="dsub" x="448" y="72" text-anchor="middle">parseExpression(input)</text>
    <text class="dsub" x="448" y="90" text-anchor="middle">→ T(Runtime).exec()</text>
    <text class="tgood" x="448" y="122" text-anchor="middle">Fix: SimpleEvaluation</text>
    <text class="dsub" x="448" y="142" text-anchor="middle">Context or no SpEL</text>

    <rect class="dbox bad" x="542" y="22" width="164" height="150" rx="8"/>
    <text class="tbad" x="624" y="48" text-anchor="middle">4. XML / XXE &amp; Zip</text>
    <text class="dsub" x="624" y="72" text-anchor="middle">Supplier XML feed or</text>
    <text class="dsub" x="624" y="90" text-anchor="middle">Zip-Slip "../../" path</text>
    <text class="tgood" x="624" y="122" text-anchor="middle">Fix: Disallow DOCTYPE</text>
    <text class="dsub" x="624" y="142" text-anchor="middle">+ Path.normalize()</text>

    <rect class="dbox bad" x="718" y="22" width="168" height="150" rx="8"/>
    <text class="tbad" x="802" y="48" text-anchor="middle">5. SSRF via HttpClient</text>
    <text class="dsub" x="802" y="72" text-anchor="middle">Merchant logo URL →</text>
    <text class="dsub" x="802" y="90" text-anchor="middle">http://169.254.169.254</text>
    <text class="tgood" x="802" y="122" text-anchor="middle">Fix: Block RFC1918 /</text>
    <text class="dsub" x="802" y="142" text-anchor="middle">link-local + no redir</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--red)"></i>RCE / Data Exfiltration Sink</span>
    <span><i style="background:var(--green)"></i>Idiomatic Java 21 Defense</span>
  </div>
</figure>

<h2>Worked Example: JVM-Wide Deserialization Filter + Safe URL/Path Validation</h2>
<p>Even if your own code never calls <code>new ObjectInputStream()</code>, a transitive library might. Java's <strong>JEP 290</strong> lets you pass a JVM startup flag rejecting all unexpected native Java deserialization classes across the entire process!</p>

<pre><code># JVM startup flags in Dockerfile — block gadget-chain deserialization &amp; remote classloading
ENTRYPOINT ["java", \
  "-XX:MaxRAMPercentage=75.0", \
  "-Djdk.serialFilter=java.base/*;!*", \
  "-Dcom.sun.jndi.ldap.object.trustURLCodebase=false", \
  "-jar", "/app/cartcraft.jar"]</code></pre>

<pre><code>// Safe merchant image fetcher: blocks SSRF to cloud metadata (169.254.169.254) &amp; private VPC IPs
public URI validateExternalHttpsUrl(String rawUrl) throws UnknownHostException {
    URI uri = URI.create(rawUrl);
    if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null) {
        throw new IllegalArgumentException("Only HTTPS URLs allowed");
    }
    for (InetAddress addr : InetAddress.getAllByName(uri.getHost())) {
        if (addr.isAnyLocalAddress() || addr.isLoopbackAddress()
                || addr.isLinkLocalAddress() || addr.isSiteLocalAddress()) {
            throw new SecurityException("Blocked private/link-local SSRF target: " + addr);
        }
    }
    return uri; // Also configure HttpClient with Redirect.NEVER so 302 cannot hop to 169.254.169.254!
}</code></pre>

<div class="callout caution">
  <span class="label">Caution</span>
  In Jackson, never call <code>objectMapper.activateDefaultTyping()</code> on untrusted HTTP JSON, and never concatenate sort column names into JPQL—map client sort strings through a strict Java <code>enum</code>!
</div>
`
      }
    ]
  },
  {
    id: "hardening",
    num: 6,
    title: "Threads × Threats Hardening",
    lessons: [
      {
        num: "6.1",
        file: "dos-and-thread-starvation.html",
        title: "Thread Starvation, Slowloris & Resource Exhaustion DoS",
        point: "An attacker—or a degraded third-party API—does not need gigabits of traffic to take down a Java store; tying up 200 threads or 20 DB connections with missing timeouts brings the entire JVM to its knees.",
        body: `
<p>Here our two models merge completely. Application-layer <strong>Denial of Service (DoS)</strong> in Java rarely looks like a network flood—it looks like <strong>thread starvation</strong> or <strong>heap/CPU exhaustion</strong> caused by asymmetric requests:</p>
<ul class="steps">
  <li><div><strong>Missing Outbound HTTP Timeouts:</strong> Java's legacy defaults allow sockets to wait forever! If Stripe hangs and <code>CheckoutService</code> has no read timeout or bulkhead, checkout calls consume every worker/connection until even <code>GET /products</code> and Kubernetes readiness probes fail.</div></li>
  <li><div><strong>Slowloris &amp; Unbounded Payload JSON:</strong> Sending 1 byte every 10 seconds or posting a 50 MB nested JSON array exhausts sockets or heap before authentication even finishes.</div></li>
  <li><div><strong>Regex Catastrophic Backtracking (ReDoS):</strong> Evaluating an evil regex like <code>^([a-zA-Z0-9]+)+$</code> on a 60-character coupon string pins 100% of a carrier thread on CPU for minutes—freezing a quarter of a 4-vCPU pod!</div></li>
</ul>

<figure class="chart-block wide">
  <h3>Cascading Failure vs. Bulkhead + Timeout + Circuit Breaker Isolation</h3>
  <svg class="diagram" viewBox="0 0 900 185" role="img" aria-label="Comparison of cascading thread starvation versus bulkhead isolation">
    <rect class="dbox bad" x="16" y="20" width="420" height="146" rx="9"/>
    <text class="tbad" x="226" y="46" text-anchor="middle">Unprotected: Total Store Blackout</text>
    <text class="dsub" x="226" y="72" text-anchor="middle">Stripe degrades to 15s → 80 checkout/s × 15s = 1,200 stuck</text>
    <rect class="dpanel fillbad" x="38" y="88" width="376" height="32" rx="5"/>
    <text class="tbad" x="226" y="109" text-anchor="middle">200 / 200 Workers Stuck → /products &amp; /health 503!</text>
    <text class="dsub" x="226" y="144" text-anchor="middle">Kubernetes restarts pod → cold JVM → crash loop</text>

    <rect class="dbox good" x="464" y="20" width="420" height="146" rx="9"/>
    <text class="tgood" x="674" y="46" text-anchor="middle">Hardened: Degraded Checkout Only</text>
    <text class="dsub" x="674" y="72" text-anchor="middle">Semaphore Bulkhead (25 max) + 2.5s Read Timeout</text>
    <rect class="dpanel fillgood" x="486" y="88" width="376" height="32" rx="5"/>
    <text class="tgood" x="674" y="109" text-anchor="middle">Circuit Opens → Catalog, Search &amp; Cart stay 100% up!</text>
    <text class="dsub" x="674" y="144" text-anchor="middle">Shoppers browse &amp; add to cart while Stripe recovers</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--red)"></i>Cascading Thread Exhaustion</span>
    <span><i style="background:var(--green)"></i>Bulkhead &amp; Circuit-Breaker Containment</span>
  </div>
</figure>

<div class="widget wide" data-widget="resilience-sim">
  <h3>Interactive Simulator: Payment Gateway Brownout vs. JVM Worker Pool</h3>
  <div class="widget-controls">
    <label><span>Stripe API Response Time: <b data-out="stripems-v">280 ms</b></span><input type="range" data-in="stripems" min="200" max="8000" step="100" value="280"></label>
    <label><span>Resilience4j Bulkhead + Timeout + Circuit Breaker:</span>
      <select data-in="cb">
        <option value="off">Disabled (No Bulkhead / No Read Timeout)</option>
        <option value="on" selected>Enabled (25 Max Concurrent · 2.5s Timeout · 50% CB)</option>
      </select>
    </label>
  </div>
  <div class="kpi-grid">
    <div class="kpi"><span class="k-label">Threads in Payment</span><span class="k-val" data-out="workers"></span></div>
    <div class="kpi"><span class="k-label">Catalog &amp; Cart Status</span><span class="k-val" data-out="catalog"></span></div>
    <div class="kpi"><span class="k-label">Protection State</span><span class="k-val" data-out="failfast"></span></div>
  </div>
  <p class="widget-note" data-out="note"></p>
</div>

<h2>Worked Example: Hardened Java 21 HttpClient + Payload Limits</h2>
<pre><code>@Bean
public RestClient stripeRestClient(RestClient.Builder builder) {
    HttpClient jdkClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofMillis(1500))
        .followRedirects(HttpClient.Redirect.NEVER)
        // Virtual-thread friendly: each request uses caller virtual thread cleanly
        .build();

    JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(jdkClient);
    factory.setReadTimeout(Duration.ofMillis(2500)); // Hard ceiling per socket read!

    return builder.baseUrl("https://api.stripe.com").requestFactory(factory).build();
}</code></pre>

<pre><code># application.yml — cap payload sizes &amp; JSON nesting depth against DoS
spring:
  servlet:
    multipart:
      max-file-size: 2MB
      max-request-size: 2MB
  mvc:
    max-request-size: 256KB
server:
  tomcat:
    max-http-form-post-size: 256KB
    max-swallow-size: 256KB</code></pre>
`
      },
      {
        num: "6.2",
        file: "observability-and-incident.html",
        title: "JVM Thread Dumps, Security Audit Logs & Runbook",
        point: "A model only protects production when engineers can inspect live thread states with jcmd during a latency spike and prove who performed every sensitive action from immutable security logs.",
        body: `
<p>When checkout p99 jumps from <code>290 ms</code> to <code>4,500 ms</code>—or your SIEM flags suspicious refunds—you need two artifacts ready on day one: <strong>JVM thread diagnostics</strong> (including virtual thread dumps) and <strong>tamper-evident security telemetry</strong>.</p>
<p>Note a key Java 21 change: classic <code>jstack &lt;pid&gt;</code> only prints platform and carrier threads! To see all mounted and unmounted virtual threads grouped by executor, run <code>jcmd &lt;pid&gt; Thread.dump_to_file -format=json dump.json</code>.</p>

<figure class="chart-block wide">
  <h3>JVM Thread States &amp; What Each Symptom Means in Production</h3>
  <svg class="diagram" viewBox="0 0 900 185" role="img" aria-label="Four JVM thread states in dumps mapped to root causes">
    <rect class="dbox good" x="14" y="24" width="206" height="138" rx="8"/>
    <text class="tgood" x="117" y="52" text-anchor="middle">RUNNABLE (Healthy)</text>
    <text class="dsub" x="117" y="76" text-anchor="middle">Executing bytecode</text>
    <text class="twarn" x="117" y="104" text-anchor="middle">If stuck 100% CPU:</text>
    <text class="dsub" x="117" y="124" text-anchor="middle">ReDoS regex or infinite</text>
    <text class="dsub" x="117" y="142" text-anchor="middle">retry loop!</text>

    <rect class="dbox" x="236" y="24" width="206" height="138" rx="8"/>
    <text class="taccent" x="339" y="52" text-anchor="middle">PARKING / WAITING</text>
    <text class="dsub" x="339" y="76" text-anchor="middle">Unmounted on socket</text>
    <text class="twarn" x="339" y="104" text-anchor="middle">If thousands pile up:</text>
    <text class="dsub" x="339" y="124" text-anchor="middle">HikariPool.getConnection</text>
    <text class="dsub" x="339" y="142" text-anchor="middle">or Stripe timeout missing!</text>

    <rect class="dbox bad" x="458" y="24" width="206" height="138" rx="8"/>
    <text class="tbad" x="561" y="52" text-anchor="middle">BLOCKED (Monitor)</text>
    <text class="dsub" x="561" y="76" text-anchor="middle">Waiting to enter</text>
    <text class="dcode" x="561" y="96" text-anchor="middle">synchronized</text>
    <text class="tbad" x="561" y="122" text-anchor="middle">Pins virtual thread</text>
    <text class="dsub" x="561" y="142" text-anchor="middle">carriers on Java 21!</text>

    <rect class="dbox cost" x="680" y="24" width="206" height="138" rx="8"/>
    <text class="tcost" x="783" y="52" text-anchor="middle">Security Audit Trail</text>
    <text class="dsub" x="783" y="76" text-anchor="middle">traceId + actorSub + IP</text>
    <text class="dsub" x="783" y="96" text-anchor="middle">Append-only DB / WORM</text>
    <text class="tgood" x="783" y="122" text-anchor="middle">Defeats Repudiation</text>
    <text class="dsub" x="783" y="142" text-anchor="middle">Zero PII/PAN in logs</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--green)"></i>Expected / Verified Control</span>
    <span><i style="background:var(--accent)"></i>I/O Wait Inspection</span>
    <span><i style="background:var(--red)"></i>Monitor Contention / Pinning</span>
    <span><i style="background:var(--orange)"></i>Forensic Audit Stream</span>
  </div>
</figure>

<h2>Worked Example: Reading a Real Thread-Starvation Dump &amp; Micrometer Alerts</h2>
<pre><code># Capture full Java 21 platform + virtual thread dump without freezing the JVM
$ jcmd 1 Thread.dump_to_file -format=json /tmp/cartcraft-threads.json

# Snippet showing the smoking gun: @Transactional wrapping Stripe starved HikariCP!
{
  "tid": "10842",
  "name": "tomcat-handler-419",
  "virtual": true,
  "stack": [
    "jdk.internal.misc.Unsafe.park(Native Method)",
    "java.util.concurrent.locks.LockSupport.parkNanos(LockSupport.java:269)",
    "com.zaxxer.hikari.util.ConcurrentBag.borrow(ConcurrentBag.java:157)",
    "com.zaxxer.hikari.pool.HikariPool.getConnection(HikariPool.java:164)",
    "com.cartcraft.order.OrderTxService$$SpringCGLIB$$0.reserveStock(<generated>)"
  ]
}</code></pre>

<h2>Production Alert Thresholds Checklist</h2>
<div class="table-wrap wide">
  <table>
    <thead><tr><th>Metric (Micrometer / Prometheus)</th><th>Warning</th><th>Critical Page</th><th>What It Catches</th></tr></thead>
    <tbody>
      <tr><td><code>hikaricp_connections_pending</code></td><td><code>&gt; 3</code> for 30s</td><td><code>&gt; 15</code> for 15s</td><td>Long transactions or DB lock contention before full checkout outage.</td></tr>
      <tr><td><code>jvm_threads_states_threads{state="blocked"}</code></td><td><code>&gt; 2</code></td><td><code>&gt; 8</code></td><td><code>synchronized</code> contention / carrier thread pinning.</td></tr>
      <tr><td><code>resilience4j_circuitbreaker_state{name="stripe"}</code></td><td><code>half_open</code></td><td><code>open</code></td><td>Payment provider outage isolated safely by bulkhead.</td></tr>
      <tr><td><code>auth_login_failures_total</code> / <code>webhook_hmac_invalid_total</code></td><td><code>3×</code> baseline</td><td><code>&gt; 50/min</code></td><td>Active credential-stuffing attack or webhook forgery probe.</td></tr>
    </tbody>
  </table>
</div>
`
      }
    ]
  },
  {
    id: "glossary",
    num: 7,
    title: "Glossary",
    lessons: [
      {
        num: "7.1",
        file: "glossary.html",
        title: "Glossary",
        point: "Every Java concurrency and security threat-modeling term used in this guide, defined in plain words with a link back to the lesson where it appeared.",
        body: `
<figure class="chart-block wide">
  <h3>How This Glossary Connects Both Models</h3>
  <svg class="diagram" viewBox="0 0 680 104" role="img" aria-label="Term to plain meaning to lesson reference">
    <rect class="dbox" x="16" y="18" width="184" height="68" rx="8"/>
    <text class="dtitle" x="108" y="48" text-anchor="middle">Term</text>
    <text class="dsub" x="108" y="68" text-anchor="middle">Concurrency or Security</text>
    <line class="darrow" x1="200" y1="52" x2="240" y2="52"/>
    <polygon class="dhead" points="248,52 240,47 240,57"/>
    <rect class="dbox" x="250" y="18" width="210" height="68" rx="8"/>
    <text class="dtitle" x="355" y="48" text-anchor="middle">Plain Meaning</text>
    <text class="dsub" x="355" y="68" text-anchor="middle">No jargon required</text>
    <line class="darrow" x1="460" y1="52" x2="500" y2="52"/>
    <polygon class="dhead" points="508,52 500,47 500,57"/>
    <rect class="dbox good" x="510" y="18" width="154" height="68" rx="8"/>
    <text class="tgood" x="587" y="48" text-anchor="middle">Lesson Link</text>
    <text class="dsub" x="587" y="68" text-anchor="middle">Worked Java code</text>
  </svg>
  <div class="legend">
    <span><i style="background:var(--accent)"></i>Concept &amp; Definition</span>
    <span><i style="background:var(--green)"></i>Direct Lesson Reference</span>
  </div>
</figure>

<div class="widget wide" data-widget="glossary-filter">
  <h3>Filter Glossary (<span data-out="count">24 terms</span>)</h3>
  <input type="search" data-in="q" placeholder="Filter terms (e.g. virtual, STRIDE, HikariCP, IDOR, outbox)..." style="width:100%" aria-label="Filter glossary terms">
</div>

<div class="table-wrap wide">
  <table class="glossary-table">
    <thead><tr><th>Term</th><th>Plain Meaning</th><th>Lesson</th></tr></thead>
    <tbody>
      <tr><td><strong>Acceptor / Poller</strong></td><td>Tomcat threads that accept TCP sockets and watch non-blocking HTTP readiness before waking a worker thread.</td><td><a href="platform-threads.html">Lesson 2.1</a></td></tr>
      <tr><td><strong>Atomic Guarded UPDATE</strong></td><td>A single SQL <code>UPDATE ... WHERE qty &gt;= :n</code> that checks and decrements stock under one row lock so overselling cannot happen.</td><td><a href="inventory-locking.html">Lesson 3.2</a></td></tr>
      <tr><td><strong>Bulkhead</strong></td><td>Capping how many threads or calls one slow dependency (like PDF generation or Stripe) can use so the rest of the app stays up.</td><td><a href="async-executors.html">Lesson 3.1</a></td></tr>
      <tr><td><strong>Carrier Thread</strong></td><td>An OS-backed ForkJoinPool thread that runs Java 21 virtual threads while they need CPU, swapping them out when I/O blocks.</td><td><a href="virtual-threads.html">Lesson 2.2</a></td></tr>
      <tr><td><strong>Circuit Breaker</strong></td><td>A state machine (Closed → Open → Half-Open) that stops calling a failing downstream API so threads fail fast in 1 ms instead of hanging.</td><td><a href="dos-and-thread-starvation.html">Lesson 6.1</a></td></tr>
      <tr><td><strong>Data Flow Diagram (DFD)</strong></td><td>A map of external actors, processes, data stores, and network arrows used to locate trust boundaries and threats.</td><td><a href="dfd-trust-boundaries.html">Lesson 4.2</a></td></tr>
      <tr><td><strong>Deserialization Gadget</strong></td><td>Classes already on the Java classpath abused by <code>ObjectInputStream</code> or polymorphic JSON to run attacker commands.</td><td><a href="java-jvm-vulns.html">Lesson 5.3</a></td></tr>
      <tr><td><strong>HikariCP</strong></td><td>Spring Boot's high-speed JDBC connection pool that shares a small, fixed set of database connections across thousands of threads.</td><td><a href="db-connection-pools.html">Lesson 2.3</a></td></tr>
      <tr><td><strong>HMAC-SHA256</strong></td><td>A keyed cryptographic hash used to prove that an inbound payment webhook genuinely came from Stripe and was not altered.</td><td><a href="checkout-and-payment-threats.html">Lesson 5.2</a></td></tr>
      <tr><td><strong>Idempotency Key</strong></td><td>A unique request or event ID saved in a database constraint so retries or replayed webhooks never charge or fulfill an order twice.</td><td><a href="checkout-and-payment-threats.html">Lesson 5.2</a></td></tr>
      <tr><td><strong>IDOR / BOLA</strong></td><td>Insecure Direct Object Reference (Broken Object Level Authorization): letting user A read or edit user B's order by changing an ID in the URL.</td><td><a href="auth-and-session-threats.html">Lesson 5.1</a></td></tr>
      <tr><td><strong>Little's Law</strong></td><td><code>L = λ × W</code>: average concurrent requests in flight equals arrival rate multiplied by average response latency.</td><td><a href="platform-threads.html">Lesson 2.1</a></td></tr>
      <tr><td><strong>Mass Assignment</strong></td><td>Binding untrusted HTTP JSON directly onto a database entity so an attacker sets internal fields like <code>role</code> or <code>price</code>.</td><td><a href="auth-and-session-threats.html">Lesson 5.1</a></td></tr>
      <tr><td><strong>Optimistic Locking (@Version)</strong></td><td>Detecting concurrent row edits at commit time with a version column instead of holding a lock—fast on low contention, noisy on hot SKUs.</td><td><a href="inventory-locking.html">Lesson 3.2</a></td></tr>
      <tr><td><strong>Pessimistic Locking (FOR UPDATE)</strong></td><td>Locking a database row when reading it so other transactions wait in line until the current transaction commits.</td><td><a href="inventory-locking.html">Lesson 3.2</a></td></tr>
      <tr><td><strong>Pinning</strong></td><td>When a Java 21 virtual thread blocks on I/O inside a <code>synchronized</code> or native frame and cannot unmount from its carrier thread.</td><td><a href="virtual-threads.html">Lesson 2.2</a></td></tr>
      <tr><td><strong>Platform Thread</strong></td><td>A traditional <code>java.lang.Thread</code> mapped 1:1 to an operating-system kernel thread with ~1 MiB of reserved stack RAM.</td><td><a href="platform-threads.html">Lesson 2.1</a></td></tr>
      <tr><td><strong>ReDoS</strong></td><td>Regular Expression Denial of Service: crafted text that triggers exponential backtracking and pegs a JVM CPU core at 100%.</td><td><a href="dos-and-thread-starvation.html">Lesson 6.1</a></td></tr>
      <tr><td><strong>ScopedValue</strong></td><td>Java's modern immutable replacement for <code>ThreadLocal</code> that automatically cleans up when a request scope finishes.</td><td><a href="context-and-outbox.html">Lesson 3.3</a></td></tr>
      <tr><td><strong>SSRF</strong></td><td>Server-Side Request Forgery: tricking the Java server into fetching an internal URL such as cloud metadata <code>169.254.169.254</code>.</td><td><a href="java-jvm-vulns.html">Lesson 5.3</a></td></tr>
      <tr><td><strong>STRIDE</strong></td><td>Threat checklist standing for Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.</td><td><a href="stride-matrix.html">Lesson 4.3</a></td></tr>
      <tr><td><strong>ThreadLocal Bleed</strong></td><td>Forgetting to clear <code>ThreadLocal</code> data before a pooled thread serves the next HTTP request, leaking logs or user identity.</td><td><a href="context-and-outbox.html">Lesson 3.3</a></td></tr>
      <tr><td><strong>TOCTOU</strong></td><td>Time-of-Check to Time-of-Use race bug where an invariant (stock &gt; 0, coupon unused) is checked before state is updated.</td><td><a href="checkout-and-payment-threats.html">Lesson 5.2</a></td></tr>
      <tr><td><strong>Transactional Outbox</strong></td><td>Saving domain changes and outbound Kafka events in the same SQL transaction, then relaying them with a <code>SKIP LOCKED</code> background thread.</td><td><a href="context-and-outbox.html">Lesson 3.3</a></td></tr>
      <tr><td><strong>Trust Boundary</strong></td><td>A border on an architecture diagram where privilege changes and every crossing input must be authenticated and validated.</td><td><a href="dfd-trust-boundaries.html">Lesson 4.2</a></td></tr>
      <tr><td><strong>Virtual Thread</strong></td><td>A lightweight Java 21 thread managed by the JVM on the heap (~2–4 KiB) that unmounts during blocking I/O so millions can coexist.</td><td><a href="virtual-threads.html">Lesson 2.2</a></td></tr>
    </tbody>
  </table>
</div>
`
      }
    ]
  }
];
