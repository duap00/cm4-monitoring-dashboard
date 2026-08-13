# System Architecture & Container Topology

This document details the architectural design, container orchestration, networking model, and deployment topology for **KebunData ERP, AI, and IoT Platform**.

---

## 1. High-Level System Architecture

KebunData integrates ERP business logic, AI marketing & lead qualification, and edge IoT smart farming telemetry into a cohesive, secure cloud ecosystem hosted on **Oracle Cloud Infrastructure (OCI)**.

```mermaid
flowchart TD
    subgraph Ingestion["🌐 External Sources & Ingestion"]
        Meta["Meta Ads / WhatsApp / Telegram"]
        IoT["Edge IoT Sensors & Farm Robots"]
        Client["Web Browsers & Public Users"]
    end

    subgraph OCI_Host["☁️ OCI Compute Instance (Docker Host)"]
        NPM["🛡️ Nginx Proxy Manager (SSL: 80 / 443)"]
        
        subgraph App_Containers["Application & Automation Tier"]
            Odoo["📦 Odoo 18 Community (:8069)<br/>CRM, Inventory, Gantt & IoT"]
            n8n["⚡ n8n Workflow Engine (:5678)<br/>Event Orchestration & Webhooks"]
            Hermes["🧠 Python AI Agent Service (:8000)<br/>Hermes / CrewAI Lead Classifier"]
        end

        subgraph Data_Tier["Data & Storage Tier"]
            Postgres[("🗄️ PostgreSQL 15 (:5432)<br/>Relational & ERP Storage")]
            Redis[("⚡ Redis Cache (:6379)<br/>Session & Task Broker")]
            Volumes[("💾 Named Docker Volumes<br/>odoo-web-data, odoo-db-data")]
        end
    end

    subgraph Cloud_AI["✨ Cloud AI & Object Storage"]
        Gemini["Google Gemini API / OpenRouter"]
        OCIStorage["OCI Object Storage (Disease Dataset)"]
    end

    %% Ingress Connections
    Client -->|HTTPS :443| NPM
    Meta -->|Webhooks| NPM
    IoT -->|Sensor Telemetry / Images| NPM
    IoT -.->|Raw Image Upload| OCIStorage

    %% Reverse Proxy Routing
    NPM -->|erp.kebundata.my| Odoo
    NPM -->|n8n.kebundata.my| n8n
    NPM -->|ai.kebundata.my| Hermes

    %% Internal Container Network
    n8n <-->|JSON-RPC / Odoo API| Odoo
    n8n <-->|HTTP REST / Prompts| Hermes
    Hermes <-->|LLM Inference / Reasoning| Gemini
    Odoo <-->|Internal TCP 5432| Postgres
    n8n -.->|Execution State| Postgres
    Hermes -.->|State Cache| Redis
    Odoo --- Volumes
    Postgres --- Volumes
```

---

## 2. Container Topology & Port Mapping

All services are containerized via Docker and connected through an internal Docker bridge network (`odoo18_default` or unified overlay).

| Container Service | Base Image | Internal Port | Exposed / Proxy Port | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`odoo18-web`** | `odoo:18.0` | `8069` | `8069` *(Local)* / `443` *(Via NPM)* | Main Odoo application running custom addons (`kebun_iot`) |
| **`odoo18-db`** | `postgres:15` | `5432` | `5432` *(Internal Only)* | Primary relational database for Odoo ERP and telemetry |
| **`n8n_automation`** | `n8nio/n8n:latest` | `5678` | `5678` *(Via NPM)* | Workflow engine capturing webhooks & triggering AI tasks |
| **`hermes-agent`** | `python:3.11-slim` | `8000` | `8000` *(Internal/NPM)* | FastAPI/CrewAI agent microservice for lead qualification |
| **`redis_cache`** | `redis:7-alpine` | `6379` | `6379` *(Internal Only)* | High-speed cache for session management and rate limiting |
| **`nginx-proxy-manager`** | `jc21/nginx-proxy-manager` | `80, 443, 81` | `80, 443, 81` | Reverse proxy, SSL auto-renewal (Let's Encrypt), and ingress firewall |

---

## 3. Data Flow & Orchestration Patterns

### A. Lead Generation & AI Qualification Flow
1. **Lead Ingestion:** A potential customer submits an inquiry via Facebook/Instagram Ads or WhatsApp.
2. **Webhook Trigger:** Nginx Proxy Manager forwards the webhook to `n8n` (`:5678`).
3. **AI Evaluation:** `n8n` sends lead context to `hermes-agent` (`:8000`), which leverages **Gemini** to score intent and generate personalized responses.
4. **ERP Sync:** `n8n` uses Odoo's JSON-RPC / External API to automatically create a CRM Opportunity and schedule operational tasks in the Gantt crop scheduler.
5. **Customer Response:** Outbound notification dispatched via WhatsApp / Email.

### B. Smart Farming & IoT Telemetry Flow
1. **Sensor Reading:** Water quality sensors snapshot pH, EC, TDS, Salinity, Specific Gravity, and Temperature.
2. **Data Ingestion:** Pushed to Odoo's `/kebun_iot` controller endpoints.
3. **Real-Time Visualization:** Rendered using **Odoo Web Library (OWL)** and **Chart.js** on the public `/solution` route and backend monitoring actions.

---

## 4. Multi-Repository Ecosystem

To ensure clean architecture, avoid dependency bloat, and maintain security isolation, the KebunData project follows a **modular multi-repository strategy**:

```text
KebunData Ecosystem
├── 📁 kebundata-odoo (Current Repository)
│   ├── Odoo 18 Community Docker Stack
│   ├── PostgreSQL 15 Configuration
│   └── Custom Addons (kebun_iot, Gantt View, Water Quality Dashboards)
│
├── 📁 kebundata-marketing-agents
│   ├── n8n Workflow JSON definitions & backups
│   ├── CrewAI / Hermes Agent Python microservice
│   └── Prompt Engineering & Lead Qualification Rules
│
└── 📁 kebundata-robotics-vision
    ├── Edge Robot Controller (Raspberry Pi / Jetson Nano)
    ├── Camera Capture & Sensor Ingestion Scripts
    └── OCI Object Storage SDK & Disease Model Training Pipeline
```

---

## 5. Security & Deployment Best Practices

- **Strict Network Isolation:** PostgreSQL (`5432`) and Redis (`6379`) are isolated within the internal Docker bridge network and never exposed to the public internet.
- **Environment Variable Segregation:** All sensitive credentials (`POSTGRES_PASSWORD`, `ADMIN_PASSWORD`, API tokens) are strictly stored in `.env` files and excluded via `.gitignore`.
- **SSL / TLS Termination:** Automated via Let's Encrypt on Nginx Proxy Manager.
- **Persistent Storage:** Named Docker volumes (`odoo-web-data`, `odoo-db-data`) ensure zero data loss across container lifecycles.
