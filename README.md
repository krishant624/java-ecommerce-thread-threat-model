# Java E-Commerce Threading & Security Threat Model

A self-guided visual architecture guide for a Java 21 and Spring Boot 3.3 e-commerce web application (**CartCraft**). It builds two complete, connected models side by side using one consistent production layout (`2 × 4-vCPU` pods, embedded Tomcat / Virtual Threads, HikariCP + PostgreSQL 16, Redis 7, Kafka, and Stripe webhooks):

1. **Java Threading & Concurrency Model (Topics 1–3):** Checkout latency breakdown (`2 ms` CPU vs. `288 ms` I/O wait), Tomcat NIO worker pools and Little's Law (`L = λ × W`), Java 21 Virtual Threads and `synchronized` carrier pinning, HikariCP database pool sizing, bounded `ThreadPoolTaskExecutor` bulkheads, Kafka partition consumer threads, preventing flash-sale inventory oversell (`500` buyers vs. `50` units), `ThreadLocal` / `SecurityContext` isolation, and the `FOR UPDATE SKIP LOCKED` Transactional Outbox relay.
2. **Security Threat Model & Production Hardening (Topics 4–7):** Crown-jewel assets and threat actors, a Level-1 Data Flow Diagram (DFD) across four numbered Trust Boundaries (`TB1`–`TB4`), an interactive STRIDE threat register, JWT/OAuth2 validation and IDOR/BOLA prevention, price tampering, parallel coupon TOCTOU double-spend races, HMAC-SHA256 + idempotent payment webhooks, Java-specific sinks (JEP 290 deserialization filter, JPQL/SpEL/XXE, cloud-metadata SSRF), thread-starvation DoS defenses with Resilience4j, `jcmd` virtual-thread dumps, and a searchable glossary.

Each lesson opens on its own page with diagrams, interactive calculators/simulators, and copy-ready Java 21 / Spring Boot code. Navy and White themes plus your zoom percentage persist across every lesson.

Keys: `/` searches lesson titles, `←` and `→` step between lessons, and `Ctrl` + `+` / `−` / mouse-wheel adjusts zoom across all pages.

[Download the full lesson guide](https://github.com/krishant624/java-ecommerce-thread-threat-model/archive/refs/heads/main.zip)

Unzip the file and open `index.html`.
