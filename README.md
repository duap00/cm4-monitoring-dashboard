# KebunData ERP, AI & Smart Farming Platform

[![Odoo 18](https://img.shields.io/badge/Odoo-18.0_Community-714B67?style=for-the-badge&logo=odoo&logoColor=white)](https://www.odoo.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Oracle Cloud](https://img.shields.io/badge/OCI-Cloud_Infrastructure-F80000?style=for-the-badge&logo=oracle&logoColor=white)](https://cloud.oracle.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

This repository is the central ERP and IoT core of the **KebunData** platform—integrating **Odoo 18 Community**, real-time IoT water quality telemetry, and automated AI orchestration on **Oracle Cloud Infrastructure (OCI)**.

---

## 🏛️ System Architecture Overview

KebunData uses a decoupled, containerized multi-service architecture:

```mermaid
flowchart LR
    subgraph Edge["📡 Senses & Ingestion"]
        Leads["Meta / WhatsApp Leads"]
        IoT["Water Sensors (pH, EC, TDS)"]
    end

    subgraph Host["☁️ OCI Host (Docker Compose)"]
        NPM["Nginx Proxy (SSL :443)"]
        Odoo["Odoo 18 ERP (:8069)"]
        n8n["n8n Automation (:5678)"]
        Hermes["Hermes AI Agent (:8000)"]
        DB[("PostgreSQL 15 (:5432)")]
    end

    Leads --> NPM
    IoT --> NPM
    NPM --> Odoo
    NPM --> n8n
    NPM --> Hermes
    n8n <--> Odoo
    n8n <--> Hermes
    Odoo <--> DB
```

> 📖 **Deep Dive:** For full port mappings, network isolation policies, and container topology, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 🚀 Key Modules & Capabilities

### 1. `addons/kebun_iot/` (Active Core Module)
- **Real-Time Telemetry Dashboard:** Built using **Odoo Web Library (OWL)** and **Chart.js** for responsive live monitoring.
- **Public Solution Page:** Integrated at the `/solution` web route for public-facing metrics and client demonstrations.
- **Tracked Water Metrics:**
  - **pH** & **EC** (Electrical Conductivity)
  - **TDS** (Total Dissolved Solids)
  - **Salinity**, **Specific Gravity (SG)**, & **Water Temperature**
- **Sensor Ingestion Controller:** Endpoints configured for periodic telemetry snapshotting and simulated drift generation.

### 2. Multi-Agent & Workflow Automation Integration
- Seamless webhook ingestion from **Meta Ads (Facebook/Instagram)** and messaging channels into `n8n`.
- Automated lead scoring and copy generation via **Hermes AI Agent** powered by Gemini LLM.
- Direct sync into Odoo CRM Opportunities and Gantt-based crop scheduling.

---

## 📁 Project Structure

```text
kebundata-odoo/
├── docker-compose.yml          # Containerized Odoo 18 & PostgreSQL 15 stack
├── config/                     # Odoo server configuration (odoo.conf)
├── addons/
│   └── kebun_iot/              # Active IoT dashboard & OWL telemetry module
├── ARCHITECTURE.md             # Detailed container & network topology
├── project_blueprint.md        # Cloud architecture & multi-repo strategy
├── marketing_agent_plan.md     # 30-Day AI agent implementation plan
└── README.md                   # Repository overview
```

---

## ⚡ Quick Start

### Prerequisites
- Docker Engine & Docker Compose (v2.0+)
- Git

### 1. Clone & Setup Environment
```bash
git clone https://github.com/duap00/KebunData-Odoo.git
cd KebunData-Odoo

# Copy sample environment file and set your secure passwords
cp .env.example .env
```

### 2. Start the Stack
```bash
docker compose up -d
```

### 3. Access Odoo & Install Modules
1. Open your browser at `http://localhost:8069`.
2. Log into Odoo with credentials specified in your `.env`.
3. Navigate to **Apps** -> **Update App List**.
4. Search for `kebun_iot` and click **Activate**.
5. Visit `http://localhost:8069/solution` to view the live water quality dashboard.

---

## 🗺️ Engineering Roadmap

- [x] Initial OCI compute & Docker Compose infrastructure setup.
- [x] Fixed SCSS asset bundles and migrated to inline OWL templates (`xml` tag).
- [x] Deployed live telemetry charts using Chart.js inside Odoo Web Library (OWL).
- [x] Consolidated website routes and telemetry assets into `kebun_iot`.
- [x] Purged legacy modules (`kebun_water_quality`, `water_quality_monitor`).
- [ ] **Phase 2:** Finalize n8n + Hermes AI agent webhook synchronization.
- [ ] **Phase 3:** Edge robotics vision pipeline for automated crop leaf disease dataset collection.

---

## 📚 Technical Documentation

- 📐 [Container Architecture & Topology](ARCHITECTURE.md)
- 🏗️ [Project Blueprint & Cloud Strategy](project_blueprint.md)
- 🤖 [AI Marketing & Lead-Gen Plan](marketing_agent_plan.md)
