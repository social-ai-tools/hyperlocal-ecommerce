# Hyperlocal E-Commerce Platform with Nearby Store Delivery Using Cloud and Security

**Extended Abstract**  
**Program:** Bachelor of Computer Applications (Cloud and Cyber Security), Semester 6  
**Institution:** Amity University Online  
**Project Guide:** Pawan Saini, Full Stack Developer (`[Insert Postgraduate Qualification]`, 10+ years of experience)

---

## (a) Abstract

Customers buying groceries and household goods online expect fast delivery, yet standard e-commerce platforms still route routine orders through distant regional warehouses. Shipping everyday products across cities or states creates late deliveries, high freight costs, damaged perishables, and frequent order cancellations. Local neighborhood shops often stock the exact same goods a few kilometers from the buyer, though most small retailers lack an online ordering system that tracks inventory and dispatches local orders reliably.

This project designs, develops, and deploys a hyperlocal e-commerce platform that connects buyers directly to registered nearby stores. Store selection happens automatically at checkout. When a customer enters a delivery address, PIN code, or browser coordinates, the server measures the straight-line distance to every open store using the Haversine formula. Stores located beyond 15 kilometers are excluded from consideration. Among the remaining nearby shops, the system inspects per-store stock tables and keeps only stores capable of fulfilling every item in the customer's cart. The nearest eligible store receives the order. In one database transaction, stock quantities decrease, payment and delivery records are created, and the customer sees the assigned store immediately.

The platform separates the user interface from server logic. A React single-page application handles product browsing, location lookup, cart management, checkout, and order tracking for shoppers. Store owners and administrators log into separate panels to manage products, categories, store coordinates, open/closed availability, per-store stock levels, low-stock alerts, delivery staff assignments, and sales summaries. Behind the interface, a Laravel REST API communicates with a 12-table MySQL database covering users, categories, products, stores, store stock, addresses, cart items, orders, order items, payments, deliveries, and audit logs. Checkout supports cash on delivery alongside a simulated online payment workflow that records transaction status and receipts without processing real money.

Because this work belongs to the BCA Cloud Computing and Cyber Security program, security and cloud deployment carry the same priority as storefront features. User authentication combines strict password complexity rules with bcrypt hashing and Laravel Sanctum API tokens. After five consecutive failed sign-in attempts, the account locks for 15 minutes, paired with route-level rate limiting against automated password guessing. Role middleware isolates customer, store owner, and admin routes so regular users cannot alter inventory or view private store metrics. Input validation runs on every endpoint, Eloquent ORM parameter binding blocks SQL injection, React output escaping plus HTTP security headers guard against cross-site scripting and clickjacking, and an audit log table tracks logins, failed attempts, and administrative edits.

The production build runs on an AWS EC2 Ubuntu instance behind Nginx with HTTPS enabled through Let's Encrypt SSL certificates. Automated daily MySQL dumps copy to an AWS S3 bucket, and AWS CloudWatch monitors logs and server metrics. Beyond server infrastructure, the system includes documented backup retention rules and health endpoints so administrators can spot failed database exports or storage alerts quickly. Alongside software development, the project includes a descriptive and exploratory survey of 30 to 50 online shoppers using convenience sampling via Google Forms. Questionnaire data measures how often buyers face late deliveries and tests whether nearby-store fulfillment improves expected delivery satisfaction. Together, the working cloud application, security evaluation, and primary survey design present a practical local-commerce model for small retailers and students.

---

## (b) Study Hypotheses

Late delivery drives dissatisfaction in routine online shopping because centralized warehouses sit far from residential neighborhoods. To test whether routing orders to nearby local shops changes buyer expectations, this study sets up two formal hypotheses for primary survey evaluation:

- **Null Hypothesis (H0):** Nearby-store ordering does not significantly improve customers' expected delivery experience compared to standard warehouse-based e-commerce fulfillment.
- **Alternative Hypothesis (H1):** Nearby-store ordering significantly improves customers' expected delivery experience compared to standard warehouse-based e-commerce fulfillment.

Secondary operational questions support these hypotheses by examining how often shoppers experience delivery delays, whether late arrival leads to order cancellations, and how strongly buyers value secure login controls alongside order tracking on a neighborhood platform.

---

## (c) Literature Review

Research on online retail delivery, hyperlocal routing, web application security, and cloud infrastructure has grown steadily over the past decade. Looking across logistics studies and software engineering papers helps clarify where existing models fall short and where a cloud-secured hyperlocal platform fits.

### 1. Centralized Warehousing Versus Store-Based Last-Mile Fulfillment

Last-mile delivery remains the costliest and slowest segment of online retail. Hübner, Holzapfel, and Kuhn (2016) analyzed omni-channel grocery logistics and compared centralized fulfillment warehouses against picking orders inside local retail stores. Their framework showed that store-based picking cuts long-haul transit distances, though it introduces inventory synchronization problems when in-store stock changes rapidly. Building on network design, Lim, Jin, and Srai (2018) reviewed consumer-driven last-mile models and mapped how delivery speed depends on node proximity and fleet structure. In a companion study on supply network configuration, Lim and Srai (2018) demonstrated that shifting fulfillment closer to urban demand centers reduces average delivery lead time, provided inventory visibility exists across every retail point.

Recent work on quick commerce reinforces those earlier findings. Mangiaracina, Perego, Seghezzi, and Tumino (2019) reviewed B2C last-mile efficiency measures and observed that parcel consolidation failures, missed delivery windows, and long travel legs directly erode customer satisfaction. Bhati and Khan (2025) examined Indian quick-commerce operations and noted that traffic congestion, rider shortages, and unit delivery economics place heavy pressure on urban micro-fulfillment networks. Autonomous delivery robots reviewed by Alverhed et al. (2024) offer one long-term path for dense neighborhoods, yet small local shops cannot afford specialized hardware or dark-store leases. Software that turns an existing neighborhood shop into a dispatch node solves the proximity problem without requiring expensive warehouse construction.

### 2. Geographic Proximity Algorithms in Hyperlocal Commerce

Matching a buyer's delivery pin to nearby vendors requires fast distance calculation on spherical Earth coordinates. Maria, Budiman, Haviluddin, and Taruk (2020) compared Haversine and Euclidean distance formulas for locating nearest public facilities and found that Haversine closely tracks real geographic separation without needing heavy external map API queries for initial filtering. Inside e-commerce applications, Saadeh, Barham, and Odeh (2021) combined a customized Haversine calculation with path routing so shoppers could filter products from nearby vendors in real time. Similarly, Syed Suhaila (2022) built a hyperlocal ordering model using Haversine proximity matching to pair customers with local merchants.

One common weakness across basic proximity demos is that they rank stores purely by distance. If the closest shop lacks one item out of a five-item basket, the system either fails mid-checkout or splits the order across two stores, doubling delivery fees. Filtering open stores within a 15-kilometer Haversine boundary and verifying full-basket stock inside `store_products` before assignment addresses this practical gap directly.

### 3. Decoupled API Architectures and Web Security Risks

Modern full stack web platforms frequently separate a reactive browser client from a REST API server. Putra (2025) reviewed API-based architectures pairing Laravel backends with React frontends and highlighted cleaner maintainability, modular testing, and clear separation between UI state and database rules. However, decoupling introduces strict security responsibilities across API boundaries.

The OWASP Foundation (2021) identifies Broken Access Control, Cryptographic Failures, Injection, and Identification and Authentication Failures among the top risks facing web applications. Public e-commerce portals attract automated credential stuffing, brute-force sign-in scripts, parameter tampering on cart prices, and cross-site scripting attempts. Official documentation for Laravel (2026) and React (2026) outlines built-in defenses: bcrypt password hashing, Sanctum token authentication, Eloquent ORM parameter binding against SQL injection, and automatic JSX output escaping against XSS. MySQL relational constraints (Oracle, 2026) enforce foreign-key integrity across order and payment rows, while server-side validation, route rate limits, HTTP security headers, and audit tables close gaps left by client-only checks.

### 4. Cloud Deployment for Small Retail Workloads

Small local stores rarely maintain on-premise servers, making public cloud hosting practical for multi-store platforms. Documentation from Amazon Web Services (2026) outlines standard single-region deployment patterns using EC2 compute instances, Nginx reverse proxies, automated S3 storage for database dumps, and CloudWatch monitoring for log visibility. Pairing a lightweight EC2 stack with Let's Encrypt HTTPS keeps operating costs predictable while protecting credentials and order data in transit.

### 5. Research Gap Identified

Existing logistics studies establish why local fulfillment cuts delivery lag, and computer science papers demonstrate Haversine proximity or Laravel-React API patterns individually. Few student-level or small-retail references combine all four layers together: single-store full-basket Haversine routing within 15 km, multi-role isolation (customer, store owner, admin), explicit OWASP-aligned controls (lockouts, rate limits, security headers, audit logs), and a documented AWS cloud setup backed by shopper survey testing. This project addresses that combined gap.

*Table 1. Summary of Literature Themes and Application to Current System*

| Research Area | Core Findings From Literature | Gap Addressed in Current Project |
| :--- | :--- | :--- |
| Last-mile & quick commerce | Distant hubs raise transit delays; store picking reduces travel distance (Hübner et al., 2016; Bhati & Khan, 2025) | Routes orders automatically to existing open local shops within 15 km |
| Spatial proximity matching | Haversine gives accurate distance filtering for local vendors (Maria et al., 2020; Syed Suhaila, 2022) | Combines Haversine sorting with complete cart stock verification |
| Web security & API design | Decoupled React + Laravel apps require strict access and auth controls (OWASP, 2021; Putra, 2025) | Implements bcrypt, 5-attempt lockout, Sanctum RBAC, rate limits, headers, audit logs |
| Cloud operations | EC2, S3, and CloudWatch support low-cost reliable hosting (AWS, 2026) | Documents HTTPS EC2 setup, daily S3 database backups, and monitoring |

*Source: Synthesized by the author from reviewed literature (2026).*

---

## (d) Research Methodology Adopted

This study pairs applied software engineering with a primary user survey so both the technical platform and customer delivery expectations are tested systematically.

### 1. Research Design

The project follows a descriptive and exploratory research design combined with a design-and-build software methodology. The descriptive portion captures current online shopper wait times, late-delivery frequency, and cancellation habits. The exploratory portion investigates buyer willingness to switch from distant-warehouse orders to local-store fulfillment. On the engineering side, modules were planned and built iteratively using an Agile workflow across seven stages: authentication and security, product catalog, store and inventory setup, cart and Haversine checkout, owner/admin workspaces, security verification, and AWS cloud deployment.

### 2. Sampling Technique

Primary user data uses non-probability convenience sampling targeting 30 to 50 regular online shoppers. Respondents include university students, working professionals, and household buyers who order groceries or daily essentials online at least occasionally. Convenience sampling fits the academic timeline and budget while still capturing diverse neighborhood buying habits.

### 3. Data Collection Tools

Two distinct instruments collect evidence for the study:

- **Structured Questionnaire (Google Forms):** A 10-item survey instrument collecting demographic age brackets, online shopping frequency, typical delivery wait times, recent late-delivery experiences, cancellation history, preference for open nearby stores within 15 km, expected speed improvement, preferred payment mode (UPI/online versus cash on delivery), and perceived importance of login security and tracking.
- **System Execution and Test Logs:** Structured functional and security test cases executed against the Laravel REST API and React frontend, recording inputs, HTTP status codes, database state changes, lockout timers, and audit log entries.

### 4. Data Preparation

Raw survey exports from Google Forms are inspected for incomplete submissions, classified into categorical response bands, and organized into frequency distribution tables. Software test outputs are sorted into pass/fail verification tables listing test ID, module, test condition, expected output, and actual observed output.

### 5. Data Analysis and Hypothesis Testing

Survey findings are summarized using percentage breakdowns, bar charts, and comparative summary tables. Hypothesis testing evaluates the directional claim between standard delivery expectations and local-store expectations by comparing the proportion of respondents who agree or strongly agree that 15 km nearby-store fulfillment improves delivery speed and satisfaction against neutral or negative responses (using proportion analysis / chi-square goodness-of-fit once the 30 to 50 real responses are collected). Functional and security modules pass validation only when 100% of critical security controls (lockouts, role barriers, SQLi resistance, rate limits) behave as specified.

*Table 2. Research Methodology Matrix*

| Methodology Component | Selected Method / Tool | Purpose in Study |
| :--- | :--- | :--- |
| Research Design | Descriptive + Exploratory + Design-and-Build | Measure delivery pain points and build working solution |
| Sampling Technique | Non-probability convenience sampling (30 to 50 users) | Gather practical local shopper feedback |
| Primary Data Tool | 10-question Google Form survey | Quantify delays, cancellations, and local-store preference |
| Technical Data Tool | Functional & OWASP-aligned security test logs | Verify Haversine routing, stock integrity, and access security |
| Data Preparation | Classification and tabulation into frequency tables | Prepare clean datasets for charts and test matrices |
| Data Analysis | Percentages, charts, and hypothesis testing (H0 / H1) | Evaluate buyer preference and delivery expectation shift |

*Source: Author's research methodology design aligned with Amity University Online Project Guidelines (2026).*

---

## (e) Results: System Evaluation, Empirical Framework, and Recommendations

Because primary survey collection from 30 to 50 live respondents is scheduled alongside final deployment screenshots, empirical percentages are kept strictly unpopulated until real Google Form replies arrive. Meanwhile, architectural design and backend implementation results already establish concrete technical behavior across all 19 modules.

### 1. System Architecture and Routing Evaluation Results

The backend codebase (`AuthController`, `CatalogController`, `CartController`, `OrderController`, `ManageController`, `RoleMiddleware`, `SecurityHeaders`, `Geo`, `Audit`, 12 Eloquent models, 2 migrations, and demo seeder) establishes deterministic routing behavior:

- **Distance and Stock Filtering:** Given customer coordinates `(lat1, lon1)`, the `Geo` utility filters open stores (`is_open = true`) within a strict 15 km Haversine threshold, sorts ascending by distance, and validates every cart item against `store_products.stock`. Orders fail gracefully with clear missing-item feedback when no nearby open store can fulfill the complete basket, preventing partial shipments.
- **Transactional Integrity:** Confirmed checkouts atomically create `orders`, `order_items`, `payments`, and `deliveries` records while decrementing store stock inside a single database transaction.
- **Security Hardening Behavior:** Passwords require complexity rules and bcrypt hashing. Accounts lock automatically for 15 minutes after 5 consecutive failed logins. Sanctum tokens authenticate API requests while `RoleMiddleware` restricts owner and admin routes (`403 Forbidden` for unauthorized roles). `SecurityHeaders` enforces defensive HTTP headers, Eloquent parameter binding blocks SQL injection, and `audit_logs` captures authentication events, lockouts, and inventory edits.

*Table 3. Security Control Verification Matrix*

| Security Risk (OWASP Context) | Implemented Control | Expected Verification Outcome |
| :--- | :--- | :--- |
| Credential brute-force attacks | 5-attempt lockout (15 min) + API rate limiter | 6th failed attempt blocked; `audit_logs` records lockout |
| Broken access control | Laravel Sanctum + `RoleMiddleware` | Customer token receives `403` on `/admin` or `/owner` APIs |
| Weak password storage | Validation policy + bcrypt hashing | Plaintext password never stored or logged in `users` |
| SQL injection | Eloquent ORM parameterized queries | Malicious SQL strings treated as literal text; no schema leak |
| XSS and clickjacking | React JSX escaping + `SecurityHeaders` | Script payloads escaped; framing headers block embedding |
| Missing traceability | `Audit` logger to `audit_logs` table | Logins, failed logins, stock updates, and orders persisted |

*Source: Author's backend architecture and security design specification (2026).*

### 2. Survey Data Interpretation Plan (Pending Real Respondent Collection)

Once 30 to 50 real shoppers complete the 10-question Google Form, Chapter 10 and the final Extended Abstract results table will interpret four metrics:

1. **Baseline Delay Incidence:** Percentage of shoppers experiencing occasional or frequent late deliveries in the past three months (`[Pending real survey %]`).
2. **Cancellation Impact:** Share of buyers who canceled an online order due to delivery delays (`[Pending real survey %]`).
3. **Hyperlocal Adoption Intent:** Proportion selecting *Agree* or *Strongly Agree* for ordering from an open store within 15 km (`[Pending real survey %]`), forming the direct basis for accepting or rejecting H0.
4. **Trust Factors:** Share rating secure login protection and clear tracking as *Important* or *Very Important* (`[Pending real survey %]`).

*Table 4. Empirical Survey Tabulation Template (To Populate From Google Form Responses)*

| Survey Indicator | Metric Measured | Observed Result (n = 30–50) | Interpretation Focus |
| :--- | :--- | :--- | :--- |
| Recent late deliveries | Frequently / Occasionally (%) | `[Insert real %]` | Validates problem prevalence |
| Delay-driven cancellations | Yes (%) | `[Insert real %]` | Measures merchant revenue loss |
| Preference for 15 km local store | Strongly Agree + Agree (%) | `[Insert real %]` | Tests primary hypothesis H1 |
| Expected speed gain vs. warehouse | Much + Somewhat faster (%) | `[Insert real %]` | Quantifies perceived delivery improvement |
| Security & tracking importance | Very + Important (%) | `[Insert real %]` | Confirms cyber-security value to buyers |

*Source: Author's primary survey instrument design (2026).*

### 3. Recommendations

Based on architectural evaluation and documented hyperlocal retail constraints, four practical recommendations emerge:

1. **Enforce real-time stock synchronization at the store owner panel:** Store owners should toggle store status (`is_open`) and update low-stock items immediately so checkout never assigns orders to out-of-stock counters.
2. **Keep single-store routing as the default rule:** Splitting one customer basket across multiple local shops increases delivery fees and coordination errors; holding the 15 km full-basket rule keeps local fulfillment predictable.
3. **Automate database backups and log alerts before live traffic:** Scheduling daily `mysqldump` transfers to AWS S3 and setting CloudWatch alerts on `5xx` errors or repeated `429` rate-limit spikes catches outages and brute-force probes early.
4. **Add live payment gateways and rider GPS only after local store adoption:** Small shops benefit first from reliable inventory and order routing; adding payment-gateway fees and complex rider GPS apps should wait until local order volume justifies the maintenance overhead.

---

## (f) Implications for Theory and Practice

### Theoretical Implications

First, this work connects spatial facility-location models with practical inventory-constrained order routing. Treating nearest-vendor discovery as a pure distance calculation breaks down when a nearby shop runs out of one item. Checking both Haversine distance and complete basket stock inside one database transaction shows how spatial filtering and inventory atomicity depend on each other in hyperlocal retail. Second, for applied cyber-security coursework, the implementation demonstrates how OWASP Top 10 mitigations operate across decoupled React and Laravel API layers without depending on traditional server-rendered session pages. Separating authentication tokens, role middleware, rate limits, and audit tables into explicit backend layers makes security behavior measurable and testable across every user role.

### Practical Implications

For small neighborhood retailers, the platform offers a straightforward way to reach nearby online shoppers without paying marketplace commissions or renting dark-store warehouses. Store owners manage prices, stock counts, open/closed availability, and local deliveries from a focused web workspace. Small grocers and pharmacies that already hold local stock can begin accepting online orders immediately once onboarded with accurate coordinates and daily inventory updates. For student developers and small engineering teams, the documented AWS EC2, Nginx, HTTPS, S3 backup, and CloudWatch setup provides a low-cost deployment blueprint that separates application traffic from backup storage. For end customers, transparent distance assignment, clear order progress tracking, and protected accounts build confidence in ordering daily essentials from shops already operating in their own locality.

---

## References (APA 6th Edition)

1. Alverhed, E., Hellgren, S., Isaksson, H., Olsson, L., Palmqvist, H., & Flodén, J. (2024). Autonomous last-mile delivery robots: A literature review. *European Transport Research Review*. doi:10.1186/s12544-023-00629-7
2. Amazon Web Services. (2026). *AWS documentation*. Retrieved from https://docs.aws.amazon.com
3. Bhati, M., & Khan, A. A. (2025). Challenges and opportunities in last-mile delivery for quick commerce. *International Journal of Scientific Research in Engineering and Management (IJSREM)*. doi:10.55041/IJSREM49269
4. Hübner, A., Holzapfel, H., & Kuhn, H. (2016). Last mile fulfilment and distribution in omni-channel grocery retailing: A strategic planning framework. *International Journal of Retail & Distribution Management*, *44*(3), 228–247. doi:10.1108/IJRDM-11-2014-0154
5. Laravel. (2026). *Laravel documentation*. Retrieved from https://laravel.com/docs
6. Lim, S. F. W. T., Jin, X., & Srai, J. S. (2018). Consumer-driven e-commerce: A literature review, design framework, and research agenda on last-mile logistics models. *International Journal of Physical Distribution & Logistics Management*, *48*(3), 308–332. doi:10.1108/IJPDLM-02-2017-0081
7. Lim, S. F. W. T., & Srai, J. S. (2018). Examining the anatomy of last-mile distribution configuration in e-commerce omnichannel retailing: A supply network configuration approach. *International Journal of Operations & Production Management*, *38*(9), 1735–1764. doi:10.1108/IJOPM-12-2016-0733
8. Mangiaracina, R., Perego, A., Seghezzi, A., & Tumino, A. (2019). Innovative solutions to increase last-mile delivery efficiency in B2C e-commerce: A literature review. *International Journal of Physical Distribution & Logistics Management*, *49*(9), 901–920. doi:10.1108/IJPDLM-02-2019-0048
9. Maria, E., Budiman, E., Haviluddin, & Taruk, M. (2020). Measure distance locating nearest public facilities using Haversine and Euclidean methods. *Journal of Physics: Conference Series*, *1450*(1), 012080. doi:10.1088/1742-6596/1450/1/012080
10. Meta Platforms. (2026). *React documentation*. Retrieved from https://react.dev
11. Oracle. (2026). *MySQL reference manual*. Retrieved from https://dev.mysql.com/doc/
12. OWASP Foundation. (2021). *OWASP Top Ten*. Retrieved from https://owasp.org/www-project-top-ten/
13. Putra, F. P. E. (2025). Trends and best practices in API-based web development using Laravel and React. *Brilliance: Research of Artificial Intelligence*, *5*(1). doi:10.47709/brilliance.v5i1.5971
14. Saadeh, E., Barham, B., & Odeh, O. (2021). A multipurpose e-commerce system using Haversine formula and A* algorithm. *Psychology and Education*, *58*.
15. Syed Suhaila, S. (2022). Hyperlocal e-commerce using Haversine algorithm. *International Advanced Research Journal in Science, Engineering and Technology (IARJSET)*. doi:10.17148/IARJSET.2022.91121
