# Hyperlocal E-Commerce Platform: Master Project & Website Specification

Program: BCA (Cloud and Cyber Security), Semester 6, Amity University Online  
Project Guide: Pawan Saini, Full Stack Developer (`[Insert Postgraduate Degree]`, 10+ years of experience)  
Stack: React (Frontend), Laravel (Backend), MySQL (Database), AWS (Cloud)

---

# PART 1: Amity University Online Portal Fields (Complete Copy-Paste Pack)

Fill each portal box using the text below. Replace text inside `[brackets]` with your verified personal details before selecting **Save & Continue to Viva**. Use **Save as Draft** while editing.

## 1.1 Portal Quick Reference Table

*Table 1. Amity University Online Project Portal Field Mapping*

| Portal Field | Exact Entry / Reference |
| :--- | :--- |
| **Project Title** | Hyperlocal E-Commerce Platform with Nearby Store Delivery Using Cloud and Security |
| **Project Area (Specialization/Stream)** | Cloud Computing and Cyber Security (Web Application Development) |
| **Abstract** | Copy **1.2** (short portal box) or **1.3** (500–1,000 word Extended Abstract requirement) |
| **Why this topic has been chosen** | Copy **1.4** |
| **Project Objective** | Copy **1.5** |
| **Scope of the Project** | Copy **1.6** |
| **Contribution of this Project** | Copy **1.7** |
| **Organization** | Copy **1.8** |
| **Methodology** | Copy **1.9** |
| **Chapter table (Add +)** | Copy rows from **1.10** |
| **References** | Copy **1.11** (15 verified APA 6th Edition entries) |
| **Name and designation of project guide** | Pawan Saini, Full Stack Developer |
| **Qualification and years of experience** | `[Guide's Postgraduate Degree, e.g., MCA / M.Tech / M.Sc]`, 10+ years of experience in full stack development |
| **Guide Resume Upload** | Guide's resume (`.pdf` or `.doc`/`.docx`, under 2 MB, showing postgraduate degree and 10+ years experience) |
| **Project Report** | Final report (`.pdf` or `.doc`/`.docx`, under 2 MB) |
| **Plagiarism Report** | Report showing 85% or higher originality (`.pdf` or `.doc`/`.docx`, under 2 MB) |
| **Date of Submission, Evaluated Status, Evaluation Remarks, Date of Project Work Completion** | **Leave blank.** The university fills these four fields. |

*Source: Compiled from Amity University Online Project Work Guidelines and Project Portal Structure (2026).*

---

## 1.2 Abstract: Short Version (For Portal Text Box, ~205 words)

Online shoppers regularly deal with late deliveries because big retail sites ship everyday items from distant warehouses. Those extra transit kilometers increase delivery delays, fuel expenses, and canceled orders. This project builds a hyperlocal e-commerce platform that sends each order to a nearby open store instead of a regional hub. When a customer selects a delivery address or shares location coordinates, the backend calculates the distance to registered open stores using the Haversine formula, drops stores beyond 15 kilometers, and checks stock for every product in the cart. The closest store holding all requested items receives the order automatically.

The application uses a React frontend, a Laravel REST API, and a MySQL database deployed on Amazon Web Services (AWS). Security controls sit inside every request path. Passwords are hashed with bcrypt, accounts lock for 15 minutes after five failed login attempts, and Laravel Sanctum tokens enforce role permissions for customers, store owners, and administrators. Server-side validation, rate limits, HTTP security headers, and database audit logs protect daily operations. Functional tests, security checks, and a user survey of online shoppers evaluate whether nearby-store ordering reduces expected wait times and improves customer satisfaction.

---

## 1.3 Abstract: Standalone Version (For Extended Abstract Document, ~575 words)

Customers buying groceries and household goods online expect fast delivery, yet standard e-commerce platforms still route routine orders through distant regional warehouses. Shipping everyday products across cities or states creates late deliveries, high freight costs, damaged perishables, and frequent order cancellations. Local neighborhood shops often stock the exact same goods a few kilometers from the buyer, though most small retailers lack an online ordering system that tracks inventory and dispatches local orders reliably.

This project designs, develops, and deploys a hyperlocal e-commerce platform that connects buyers directly to registered nearby stores. Store selection happens automatically at checkout. When a customer enters a delivery address, PIN code, or browser coordinates, the server measures the straight-line distance to every open store using the Haversine formula. Stores located beyond 15 kilometers are excluded from consideration. Among the remaining nearby shops, the system inspects per-store stock tables and keeps only stores capable of fulfilling every item in the customer's cart. The nearest eligible store receives the order. In one database transaction, stock quantities decrease, payment and delivery records are created, and the customer sees the assigned store immediately.

The platform separates the user interface from server logic. A React single-page application handles product browsing, location lookup, cart management, checkout, and order tracking for shoppers. Store owners and administrators log into separate panels to manage products, categories, store coordinates, open/closed availability, per-store stock levels, low-stock alerts, delivery staff assignments, and sales summaries. Behind the interface, a Laravel REST API communicates with a 12-table MySQL database covering users, categories, products, stores, store stock, addresses, cart items, orders, order items, payments, deliveries, and audit logs. Checkout supports cash on delivery alongside a simulated online payment workflow that records transaction status and receipts without processing real money.

Because this work belongs to the BCA Cloud Computing and Cyber Security program, security and cloud deployment carry the same priority as storefront features. User authentication combines strict password complexity rules with bcrypt hashing and Laravel Sanctum API tokens. After five consecutive failed sign-in attempts, the account locks for 15 minutes, paired with route-level rate limiting against automated password guessing. Role middleware isolates customer, store owner, and admin routes so regular users cannot alter inventory or view private store metrics. Input validation runs on every endpoint, Eloquent ORM parameter binding blocks SQL injection, React output escaping plus HTTP security headers guard against cross-site scripting and clickjacking, and an audit log table tracks logins, failed attempts, and administrative edits.

The production build runs on an AWS EC2 Ubuntu instance behind Nginx with HTTPS enabled through Let's Encrypt SSL certificates. Automated daily MySQL dumps copy to an AWS S3 bucket, and AWS CloudWatch monitors logs and server metrics. Alongside software development, the project includes a descriptive and exploratory survey of 30 to 50 online shoppers using convenience sampling via Google Forms. Questionnaire data measures how often buyers face late deliveries and tests whether nearby-store fulfillment improves expected delivery satisfaction. Together, the working cloud application, security test results, and primary survey findings present a practical local-commerce model for small retailers and students.

---

## 1.4 Why This Topic Has Been Chosen

Late delivery is one of the sharpest complaints in online retail. Shoppers buying daily groceries or urgent household items dislike waiting two or three days when a neighborhood store two kilometers away already carries those items. Small local shops face the opposite problem: they have ready stock near the customer, yet zero online visibility. Building a system that connects nearby buyers to open local stores solves a clear operational problem on both sides.

From an academic perspective, this project fits the Cloud Computing and Cyber Security specialization well. A multi-role e-commerce app introduces concrete security risks, including brute-force logins, broken role checks, invalid price manipulation, and unencrypted HTTP traffic. Addressing these risks inside Laravel and React, then deploying the stack on AWS with HTTPS, S3 backups, and CloudWatch monitoring, turns security and cloud coursework into working software.

---

## 1.5 Project Objective

1. Design a web storefront where customers browse products, check local availability, and place orders from nearby shops.
2. Capture delivery coordinates or PIN codes and locate open stores within 15 kilometers using the Haversine formula.
3. Prevent split orders and cut delivery wait times by assigning each order automatically to the closest store that holds complete cart stock.
4. Build role-specific management screens for store owners and administrators covering products, categories, stores, inventory, low-stock alerts, orders, and deliveries.
5. Protect user accounts and business data using bcrypt hashing, 15-minute lockouts, Sanctum tokens, role-based access control, validation, rate limiting, security headers, and audit logs.
6. Deploy the application on AWS EC2 with Nginx, Let's Encrypt SSL, S3 database backups, and CloudWatch monitoring.
7. Evaluate system reliability and delivery expectations through functional tests, security test cases, and a user survey.

---

## 1.6 Scope of the Project

Included in the project:
Customer storefront covering registration, login, forgot password, profile and saved addresses, location detection, product search, shopping cart, checkout, order cancellation for eligible orders, and status tracking. Store owner and admin dashboards covering platform overview, category and product management, store onboarding with latitude/longitude and open toggle, per-store inventory with low-stock warnings, order status workflow, delivery assignment, customer list, and sales reports. Nearest-store engine using Haversine calculation, 15 km filter, full-cart stock verification, and atomic inventory deduction. Cash on delivery and simulated online payment with payment status and receipt view. Security and cloud setup covering Sanctum RBAC, login lockout, rate limiting, security headers, audit log table, AWS EC2 HTTPS deployment, S3 backups, and CloudWatch monitoring.

Excluded from the project (listed as future scope):
Live payment gateway integration handling real bank cards or UPI transfers, native Android or iOS mobile applications, real-time GPS map tracking of delivery riders, and automated multi-stop route optimization.

---

## 1.7 Contribution of This Project

1. Working hyperlocal routing engine: Implements automatic nearest-store assignment that checks both physical distance and complete basket stock before confirming an order.
2. Practical OWASP-aligned security: Demonstrates password hashing, lockout rules, role isolation, input validation, security headers, and audit trails inside a full stack codebase.
3. Documented AWS deployment guide: Provides a repeatable free-tier-compatible setup using EC2, Nginx, SSL, S3, and CloudWatch.
4. Primary user survey evidence: Collects real shopper data showing how distant-warehouse delays affect buyer trust and interest in neighborhood store delivery.

---

## 1.8 Organization

`Self-initiated academic project` *(Replace with your employer or institution name if you are carrying out this project inside an organization.)*

---

## 1.9 Methodology

Research Design: Descriptive and exploratory survey combined with applied system design and development.
Sampling Technique: Non-probability convenience sampling of 30 to 50 online shoppers.
Data Collection Tools: Online questionnaire (Google Forms) measuring delivery wait times, late-delivery experiences, and preference for nearby-store orders, alongside functional and security test logs from the running application.
Data Preparation: Cleaning and tabulating survey replies by category, and organizing software test cases with expected versus actual results.
Data Analysis: Percentage charts and summary tables for survey responses, plus hypothesis testing on customer preference for nearby-store fulfillment.
Software Development Model: Iterative Agile development broken into small modules (authentication, catalog, stores and stock, orders, admin/owner panels, security hardening, and AWS deployment).
Study Hypotheses:
Null Hypothesis (H0): Nearby-store ordering does not improve customers' expected delivery experience.
Alternative Hypothesis (H1): Nearby-store ordering improves customers' expected delivery experience.

---

## 1.10 Chapter Table (Add + in Portal)

*Table 2. Proposed Twelve-Chapter Project Report Structure*

| S.No | Chapter | Description |
| :--- | :--- | :--- |
| 1 | Introduction | Background, problem statement, objectives, scope, and report structure |
| 2 | Literature Review | Earlier research and existing systems for e-commerce delivery, hyperlocal commerce, and web security |
| 3 | Research Methodology | Research design, sampling, survey tool, hypotheses, and development model |
| 4 | System Analysis | Requirements, feasibility study, and existing versus proposed system |
| 5 | System Design | Architecture, use case, ER and data flow diagrams, database design, and API design |
| 6 | Implementation | Frontend, backend, nearest-store algorithm, and module-wise explanation with screenshots |
| 7 | Security Implementation | Authentication, role-based access control, attack protection, and audit logs |
| 8 | Cloud Deployment | AWS setup, HTTPS, database backup, and monitoring |
| 9 | Testing | Test cases for functionality and security, with results |
| 10 | Results and Discussion | Survey analysis, hypothesis testing, data interpretation, and recommendations |
| 11 | Conclusion and Future Scope | Summary, limitations, and future improvements |
| 12 | References and Appendices | APA references, questionnaire, code listings, certificates |

*Source: Author's project plan aligned with Amity University Online BCA Project Guidelines (2026).*

---

## 1.11 References (APA 6th Edition: Complete Verified List, 15 Sources)

All 10 peer-reviewed papers and 5 technical references below are real published sources. Read through the abstracts and core sections of the papers you cite so you can discuss them accurately in your Literature Review and Viva.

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

---

## 1.12 Guide Details & Amity Submission Rules Checklist

- **Guide Name and Designation:** Pawan Saini, Full Stack Developer
- **Guide Qualification & Experience:** `[Insert Postgraduate Degree, e.g., MCA / M.Tech / M.Sc]`, 10+ years of experience in full stack development
- **Title:** 11 words used (max 12 words allowed).
- **Extended Abstract:** 3,000 to 5,000 words total (provided as a separate formatted file: `Hyperlocal_Ecommerce_Extended_Abstract.docx` / `.pdf`).
- **Full Project Report:** 15,000 to 30,000 words.
- **Typography & Layout:** Times New Roman, font size 12, double-spaced, 1-inch (2.5 cm) margins on all four sides, running head on every page.
- **Style & Spelling:** APA 6th edition for figures, tables, appendices, and references; source named under every image, table, and figure; American `"z"` spelling (*organize, recognize, summarize, program, center*).
- **File Size:** PDF (`.pdf`) or Word (`.doc`, `.docx`) strictly under **2 MB** per file.
- **Plagiarism Limit:** Minimum **85% originality** (15% or lower similarity).
- **Stages & Marks:** (1) Extended Abstract + Guide Resume, (2) Project Report (70 marks) + Plagiarism Report, (3) Mandatory 5-question Viva (30 marks). Total = 100 marks; evaluation takes 4 to 6 weeks.

---

# PART 2: Website Content & Module Specification (Ready to Convert to React)

This specification defines every page, UI label, form field, validation message, and behavior across all **19 required modules** so the React frontend matches the Laravel backend (`hyperlocal-backend-laravel.zip`) and the written report 1-to-1.

## 2.1 Roles and Seeded Demo Credentials

*Table 3. User Roles, Demo Credentials, and Route Access*

| Role | Seeded Email | Seeded Password | Home Route After Login |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@hyperlocal.test` | `Admin@1234` | `/admin` |
| **Store Owner** | `owner1@hyperlocal.test` | `Owner@1234` | `/owner` |
| **Customer** | `customer@hyperlocal.test` | `Customer@1234` | `/` |

*Source: Seeded database configuration from Laravel backend (`hyperlocal-backend-laravel.zip`).*

---

## 2.2 Complete 19-Module Blueprint

### A. Customer Website (Modules 1 to 6)

#### Module 1: User Registration and Login (`/register`, `/login`, `/forgot-password`, `/profile`)
- **Registration Fields:** Full Name, Email, Phone Number, Password, Confirm Password.
- **Login Fields:** Email, Password, Remember/Session indicator, link to Forgot Password.
- **Profile Fields:** Edit Name, Phone, Change Password (Current Password, New Password, Confirm New Password), Saved Addresses list (Label, Street Address, City, PIN Code, Latitude, Longitude, Default toggle).
- **UI Error/Security Messages:** Invalid credentials display remaining attempt warning or generic failure message. Locked account displays: *"Your account is temporarily locked for 15 minutes due to 5 failed login attempts."*

#### Module 2: Product Browsing and Search (`/`, `/products`, `/products/:id`)
- **Home Hero Text:** Heading: *"Order Daily Essentials From Nearby Open Stores"*. Subtext: *"Enter your address or share location to see products available within 15 km."*
- **Catalog Controls:** Category filter chips, keyword search bar, stock availability toggle (*"In Stock Nearby Only"*), price sort (`Low to High`, `High to Low`).
- **Product Card Fields:** Image, Category badge, Product Name, Unit/Description snippet, Price (`INR`), Nearby stock badge (*"Available at X open stores"* or *"Unavailable nearby"*), `[Add to Cart]` button.
- **Product Detail View:** Full description, price, store-by-store availability table within 15 km (Store Name, Distance in km, Stock count), quantity selector, `[Add to Cart]`.

#### Module 3: Location and Nearest Store Detection (Global Location Bar + `/stores`)
- **Location Bar Controls:** `[Use Current Location]` button (calls browser `navigator.geolocation.getCurrentPosition` for `lat`, `lng`), manual Address / PIN Code input plus quick coordinate entry for demo/testing, fixed `15 km` search radius indicator.
- **Nearby Stores View:** Lists open stores sorted by Haversine distance (Store Name, Address, PIN Code, Distance in `km`, Open/Closed pill). Closed stores appear disabled or filtered out of eligible checkout routing.

#### Module 4: Shopping Cart and Checkout (`/cart`, `/checkout`)
- **Cart View (`/cart`):** Product thumbnail, name, unit price, `-` / `+` quantity buttons, remove button, item subtotal, cart summary, `[Proceed to Checkout]` button.
- **Checkout View (`/checkout`):**
  1. **Step 1 (Delivery Address):** Select a saved address or create a new address (PIN code, lat, lng).
  2. **Step 2 (Nearest Eligible Store Check):** Displays the automatically matched store (e.g., *"Assigned Store: FreshMart Local, 2.4 km away, all items in stock"*). If no open store within 15 km holds every item in stock, block order placement and show which items are missing nearby.
  3. **Step 3 (Payment Method):** Radio selection between **Cash on Delivery (COD)** and **Online Payment (Simulated)**.
  4. **Action:** `[Confirm & Place Order]` submits the order, deducts store stock, generates payment and delivery records, and redirects to `/orders/:id`.

#### Module 5: Order Management and Tracking (`/orders`, `/orders/:id`)
- **Order History (`/orders`):** Order `#`, Date, Store Name, Item Count, Total Amount, Payment Status (`paid` / `pending`), Order Status (`pending`, `confirmed`, `packing`, `out_for_delivery`, `delivered`, `canceled`).
- **Order Detail (`/orders/:id`):** 5-step progress tracker (`Pending` -> `Confirmed` -> `Packing` -> `Out for Delivery` -> `Delivered`), assigned store info, delivery person details, delivery address, itemized invoice, payment receipt, and `[Cancel Order]` button while eligible.

#### Module 6: Payment Management (Checkout Modal + `/orders/:id` Receipt)
- **Cash on Delivery:** Records payment method `cod`, status `pending` (updated to `paid` on delivery completion).
- **Simulated Online Payment:** Opens a simulated payment panel labeled *"Academic Simulation Mode: No real money charged"*, generates a simulated transaction ID (e.g., `SIM-TXN-...`), marks payment status `paid`, and displays a printable receipt summary.

---

### B. Store Owner & Admin Panels (Modules 7 to 13)

#### Module 7: Admin & Store Owner Dashboard (`/admin`, `/owner`)
- **Admin KPI Cards:** Total Customers, Total Stores (Open vs. Closed), Total Products, Total Orders, Total Revenue, Low-Stock Alerts Count.
- **Store Owner KPI Cards:** Store Open/Closed status toggle, Store Orders Pending, Store Low-Stock Items, Store Revenue.
- **Quick Panels:** Latest 5 orders needing action and top 5 low-stock products.

#### Module 8: Product and Category Management (`/admin/categories`, `/admin/products`)
- **Categories:** List, Add, Edit, Delete categories (Name, Slug, Description, Active status).
- **Products:** List, Search, Add, Edit, Delete products (Category select, Product Name, Description, Base Price, Image URL, Active toggle).

#### Module 9: Store Management (`/admin/stores`, `/owner/store`)
- **Store Fields:** Store Name, Owner user selection, Phone, Street Address, City, PIN Code, Latitude, Longitude, Open/Closed toggle (`is_open`).
- **Actions:** Add store, edit coordinates/address, toggle open status immediately.

#### Module 10: Inventory Management (`/admin/inventory`, `/owner/inventory`)
- **Per-Store Stock Grid (`store_products`):** Filter by store, search product, inline edit Stock Quantity and Low-Stock Threshold, toggle availability.
- **Low-Stock Alerts:** Filter chip *"Low Stock Only"* highlights items where `stock <= low_stock_threshold` or `stock === 0`.

#### Module 11: Order Management (`/admin/orders`, `/owner/orders`)
- **All Orders View:** Filter by Status, Store, or Date.
- **Actions:** View assigned store and Haversine distance, manually assign/reassign to an eligible store, advance order status (`confirmed` -> `packing` -> `out_for_delivery` -> `delivered`), process cancellation and simulated refund status (`refunded`).

#### Module 12: Delivery Management (`/admin/deliveries`, `/owner/deliveries`)
- **Delivery Queue:** Tabs for `Pending Deliveries` and `Completed Deliveries`.
- **Actions:** Assign Delivery Person Name and Phone, update delivery status (`assigned`, `picked_up`, `in_transit`, `delivered`), record delivery timestamp.

#### Module 13: Customer Management and Reports (`/admin/customers`, `/admin/reports`)
- **Customers Table:** Name, Email, Phone, Registered Date, Total Orders, Lockout Status (`Active` / `Locked`).
- **Reports Screen:** Daily/weekly order counts, revenue by store, order status breakdown, and top products table with print/CSV summary support.

---

### C. Cyber Security & Cloud Modules (Modules 14 to 19)

*Table 4. Security and Cloud Module Controls*

| Module | Control | Implementation Across Backend & Frontend |
| :--- | :--- | :--- |
| **14. Secure Authentication** | Bcrypt hashing, 5-attempt 15-min lockout, Sanctum tokens | Strong password rules, lockout message handling, token storage, auto-logout on `401` |
| **15. Role-Based Access Control** | `RoleMiddleware` across `customer`, `store_owner`, `admin` | Protected React routes (`ProtectedRoute`) plus server `403 Forbidden` guards |
| **16. Attack Protection** | SQLi (Eloquent ORM), XSS (React escaping), `SecurityHeaders`, validation, rate limiting | Client validation plus displaying `422` field errors and `429 Too Many Requests` notices |
| **17. Activity & Audit Logs** | `Audit` helper + `audit_logs` table | Admin `/admin/audit-logs` viewer for logins, failed attempts, lockouts, stock edits, and orders |
| **18. Cloud Deployment** | AWS EC2 Ubuntu, Nginx, PHP 8.2, React build, Let's Encrypt HTTPS | Frontend communicates over relative `/api` path via Nginx reverse proxy under HTTPS |
| **19. Backup & Monitoring** | Daily `mysqldump` to AWS S3 (or RDS backups) + AWS CloudWatch | Admin `/admin/cloud-status` view showing backup/log health checklist |

*Source: System security and cloud architecture designed by the author (2026).*

---

## 2.3 Backend File & Database Reference (Already Built in `hyperlocal-backend-laravel.zip`)

- **Controllers:** `AuthController`, `CatalogController`, `CartController`, `OrderController`, `ManageController`
- **Middleware & Helpers:** `RoleMiddleware`, `SecurityHeaders`, `Geo` (Haversine formula, 15 km cutoff), `Audit`
- **Routing & Data:** `routes/api.php`, 12 Eloquent models, 2 migrations, database seeder with demo accounts
- **12 Database Tables:** `users`, `categories`, `products`, `stores`, `store_products`, `addresses`, `cart_items`, `orders`, `order_items`, `payments`, `deliveries`, `audit_logs`

---

# PART 3: Submission Pack (Certificates, Google Form Survey & Viva Prep)

## 3.1 Bonafide Certificate Template (Project Guide to Sign)

Print this text cleanly on paper, fill in `[bracketed]` details, and have **Pawan Saini** sign it physically before scanning to PDF/image inside your report.

> **CERTIFICATE OF BONAFIDE SUPERVISION**
>
> This is to certify that the project report titled **"Hyperlocal E-Commerce Platform with Nearby Store Delivery Using Cloud and Security"** submitted to Amity University Online in partial fulfillment of the requirements for the award of the degree of **Bachelor of Computer Applications (BCA - Cloud and Cyber Security)** is a bonafide record of work carried out by **`[Student Full Name]`** (Enrollment No.: **`[Enrollment Number]`**) under my guidance and supervision during Semester 6 (`[Academic Year]`).
>
> To the best of my knowledge, the work presented in this report has been executed sincerely under my supervision and meets the standards required for academic submission.
>
> **Guide Name:** Pawan Saini  
> **Designation:** Full Stack Developer (`[Postgraduate Qualification]`, 10+ years of experience)  
> **Signature of Project Guide:** __________________________  
> **Date:** `[DD/MM/YYYY]`  
> **Place:** `[City]`

---

## 3.2 Student Originality Certificate Template (Student to Sign)

Print, fill in your details, and sign personally before scanning.

> **STUDENT DECLARATION OF ORIGINALITY**
>
> I, **`[Student Full Name]`**, bearing Enrollment No. **`[Enrollment Number]`**, student of **BCA (Cloud and Cyber Security), Semester 6**, Amity University Online, hereby declare that the project work titled **"Hyperlocal E-Commerce Platform with Nearby Store Delivery Using Cloud and Security"** is an original piece of work carried out by me under the guidance of **Pawan Saini**.
>
> I confirm that this project report has not been submitted earlier to Amity University Online or any other institution for the award of any degree or diploma, and that all secondary sources used have been properly acknowledged in the references.
>
> **Signature of Student:** __________________________  
> **Name:** `[Student Full Name]`  
> **Enrollment No.:** `[Enrollment Number]`  
> **Date:** `[DD/MM/YYYY]`

---

## 3.3 Google Form Survey Questionnaire (Collect 30 to 50 Real Responses)

Copy these 10 questions into Google Forms and collect real responses from 30 to 50 online shoppers. Export the response sheet as charts/tables for Chapter 10 and the Extended Abstract.

1. **Age Group:** `18–24` / `25–34` / `35–44` / `45+`
2. **How often do you order groceries or daily essentials online?** `Weekly` / `2–3 times a month` / `Once a month` / `Rarely`
3. **What is your typical waiting time for regular e-commerce orders?** `Same day` / `1–2 days` / `3–4 days` / `More than 4 days`
4. **Have you experienced late delivery in the past three months?** `Frequently` / `Occasionally` / `Rarely` / `Never`
5. **What is the biggest inconvenience caused by late deliveries?** `Spoiled or unusable items` / `Had to buy locally anyway` / `Wasted follow-up time` / `Order cancellation`
6. **Have you ever canceled an online order because delivery took too long?** `Yes` / `No`
7. **Would you prefer your online order to be fulfilled by an open local store within 15 km if all items are in stock?** `Strongly Agree` / `Agree` / `Neutral` / `Disagree` / `Strongly Disagree`
8. **How much faster do you expect delivery to be from a nearby neighborhood store compared to a central warehouse?** `Much faster` / `Somewhat faster` / `About the same` / `Not sure`
9. **Which payment option do you prefer for hyperlocal store orders?** `UPI / Online Payment` / `Cash on Delivery (COD)` / `Either`
10. **How important are secure login protection and clear order tracking when buying from a local store platform?** `Very Important` / `Important` / `Somewhat Important` / `Not Important`

---

## 3.4 Viva Preparation (7 Core Descriptive Answers)

1. **What problem does your project solve?**  
   Standard e-commerce platforms ship daily goods from distant regional hubs, causing late deliveries and high cancellations, while nearby retail stores remain offline. This platform uses customer coordinates and the Haversine formula to automatically assign each order to the nearest open store within 15 km that carries every cart item in stock.

2. **How does the nearest store detection work?**  
   The customer provides a delivery address with latitude and longitude. For every open store, the `Geo` helper computes great-circle distance using the Haversine formula, discards stores farther than 15 km, sorts the remainder by distance, and checks `store_products` to pick the closest store that can fulfill the full cart in one order.

3. **How did you secure the application?**  
   Passwords are validated for complexity and hashed with bcrypt. Accounts lock for 15 minutes after 5 failed attempts, backed by API rate limiting. Laravel Sanctum manages API tokens, `RoleMiddleware` separates customer, store owner, and admin endpoints, Eloquent ORM blocks SQL injection, React escapes rendered text, `SecurityHeaders` add browser protections, `audit_logs` record key events, and AWS serves traffic over HTTPS.

4. **Why Laravel and React?**  
   Laravel provides built-in bcrypt hashing, Sanctum token auth, Eloquent ORM, request validation, and route throttling out of the box. React builds fast single-page interfaces with reusable components across customer, store owner, and admin workspaces.

5. **How is the project deployed on AWS?**  
   The React production build and Laravel REST API run on an AWS EC2 Ubuntu instance behind Nginx with a Let's Encrypt SSL certificate for HTTPS. MySQL runs on EC2 or AWS RDS with automated daily backups pushed to AWS S3, and CloudWatch collects server metrics and application logs.

6. **What are the limitations and future scope?**  
   Current limitations include simulated online payments (no live payment gateway), no native mobile app, no live rider GPS map, and single-store fulfillment without multi-stop route optimization. Future versions can add Razorpay/Stripe integration, React Native apps, and live GPS tracking.

7. **How did you test the system?**  
   Testing covered two tracks: functional test cases across all 19 modules (registration, location detection, stock checks, Haversine routing, checkout, cancellations, owner/admin CRUD) and security test cases (5-attempt lockout, unauthorized role access `403`, invalid input `422`, and rate limit `429`), alongside a Google Forms shopper survey.
