# Dheeraj Gajula

Boulder, CO / Bangalore, India | +1 303-520-8554 / +91 6281405953 | dheeraj.gajula@colorado.edu | dheerajgajula2202@gmail.com | [linkedin.com/in/dheerajgajula/](https://www.linkedin.com/in/dheerajgajula/) | [github.com/dheerajgajula02](https://github.com/dheerajgajula02)

## Professional Summary
Production Engineer, Network Systems Specialist, and Machine Learning / Infrastructure Engineer with hands-on experience building event-driven multi-agent orchestration platforms at Meta, high-concurrency Go REST APIs at Versa Networks, and AI/ML research systems. Specialized in network automation (BGP, OSPF, Netmiko, NAPALM, Ansible), infrastructure as code (IaC), distributed systems in C++/Go/Python, agentic orchestration with MCP tooling, and applied machine learning/computer vision.

---

## Work Experience

### Meta — Production Engineer (Network)
*May 2026 – Aug 2026 | Menlo Park, CA*
- Built event-driven multi-agent orchestration systems using **MCP tooling** for autonomous **root-cause analysis** and **user-impact evaluation** of WhatsApp calling incidents, reducing oncall triage time by ~50%.
- Designed a cross-product performance platform (20+ agents, anomaly detection, fan-out coordination) monitoring WhatsApp, IG, FB, and CDN for billions of users with automated SEV-scoped reporting.
- Engineered MCP abstraction layer bridging network infrastructure and AI systems for deterministic tool-calling and telemetry ingestion.

### Versa Networks — Software Engineer 1 (Software Developer 1)
*June 2024 – Aug 2025 | Bangalore, India*
- Developed high-throughput REST APIs and microservices in **GoLang (Go)** and **Cassandra** handling 30,000+ reqs/s (3,000+ reqs/s sustained production loads), reporting metrics through **Prometheus** and building real-time dashboards in **Grafana**.
- Performed **quantitative and qualitative analysis** of VirusTotal malicious feed data by building multiple automated data pipelines using **Python** and **Google BigQuery**.
- Upgraded dynamic malicious file threat detection model processing VirusTotal security feeds; reduced false positives by 9% and false negatives by 15% across production service-provider network traffic.
- Designed and deployed a mathematical reinforcement learning algorithm utilizing sliding-window temporal data to dynamically update threat prediction thresholds.
- Containerized backend microservices using **Docker** and **Kubernetes (K8s)**, deploying zero-downtime release pipelines to **Google Cloud Platform (GCP)** for cloud-managed enterprise SD-WAN.

### Versa Networks — Software Engineer Intern (Software Developer Intern)
*Feb 2024 – June 2024 | Bangalore, India*
- Automated device usage tracking and analytics across enterprise appliances at Versa Networks, reducing customer billing processing turnaround time from 7 days to under 1 hour.
- Analyzed inconsistent director logs, built automated anomaly detection systems, and implemented finite State Machines to track device state transitions and operational anomalies.
- Designed data models in **MongoDB** and Python (Pydantic / BaseModel) to parse hierarchical director log telemetry, exporting granular metrics to Prometheus and Grafana dashboards.
- Built lightweight backend microservices using **Flask** and **FastAPI**, containerizing and deploying services via **Docker** and **Docker Compose** across staging/production servers.

### AppSynergies (Minglewise) — Machine Learning Research Intern
*Jan 2024 – March 2024 | Remote*
- Reduced fake profile and fraud instances on the Minglewise dating platform by 35% utilizing an ensemble of 3 distinct ML/DL models.
- Implemented Regex and Named Entity Recognition (NER) NLP pipelines to evaluate profile bios for policy violations and anomaly detection.
- Fine-tuned ResNet architecture to flag profile picture gender mismatches and deployed DeepFace models to detect multi-person profile photos.
- Wrapped inference pipelines into FastAPI web services and containerized with Docker for deployment on GCP Cloud Run.

### IIT Bhilai (Project Niramaya) — Research Intern
*April 2023 – Jan 2024 | Remote / Bhilai, India*
- Built an AI-driven alternative credit scoring framework enabling collateral-free loans for underprivileged demographics based on transactional spending habits.
- Applied Named Entity Recognition (NER) and Recurrent Neural Networks (RNN) to parse transactional SMS messages for income and spending patterns.
- Applied K-Means Clustering to segment borrowers into distinct financial personas with 78% classification accuracy.
- Developed a facial biometric authentication module utilizing DeepFace combined with OpenCV eye-tracking for real-time user liveness detection during login.
- Deployed Flask APIs on AWS EC2 instances with NGINX reverse proxy routing and load handling.

### AutoSky Aerospace (IISc Aerospace Lab) — Project Intern
*Nov 2023 – Dec 2023 | Bangalore, India*
- Enhanced thermal and low-light drone object detection by applying Custom Histogram Equalization preprocessing to YOLOv8, boosting nighttime image detection accuracy by 20%.

### Brane Enterprises — Software Development Intern
*July 2022 – Aug 2022 | Remote*
- Developed backend infrastructure for automated ML model validation pipelines using FastAPI and Redis for asynchronous execution and result caching.

### Amazon — Machine Learning Apprentice
*June 2022 – Dec 2022 | Remote*
- Selected for Amazon's competitive ML Apprenticeship (Amazon Summer School 2022); completed intensive practical training in core ML, Deep Learning, and industrial AI architectures.

---

## Publications & Research Papers

### Explainable AI in the Context of Schizophrenia
*presented at International Conference for Advanced Data Driven Intelligence (Jan 11, 2024)*
- Applied Explainable AI (GradCAM, LIME, SHAP) to interpret ResNet deep learning detections on preprocessed EEG signals for early-stage Schizophrenia diagnosis.
- Implemented Artifact Subspace Reconstruction (ASR) for noise removal and Continuous Wavelet Transform (CWT) with Morse Wavelets to clean raw multi-channel EEG signals.

---

## Education

### University of Colorado Boulder
*Aug 2025 – May 2027 | Boulder, CO*
- **Master of Science in Computer Science (Network Engineering)** | GPA: 3.8 / 4.0
- **Relevant Coursework**: Enterprise Networks, Network Systems, Machine Learning, Network Management & Automation, IP Routing Protocols & Policies, Software Defined Networking (SDN), Advanced Network Automation, Advanced Database Systems.

### Dayananda Sagar College of Engineering
*Nov 2020 – May 2024 | Bangalore, India*
- **Bachelor of Engineering in Computer Science and Engineering** | GPA: 3.76 / 4.0 (8.78 / 10.0)
- **Relevant Coursework**: Data Structures & Algorithms, Database Systems, Operating Systems, Computer Networks, Cloud Computing, Automata Theory, Software Engineering, Machine Learning, Deep Learning, NLP, Computer Vision, Statistical Foundations for AI/ML, Linear Algebra, Probability & Statistics.

---

## Technical Projects

### Network Automation Lab
*Jan 2026 – Present | Python, Ansible, NETCONF, Jenkins, SNMP, Scapy, CI/CD*
- Automated BGP and OSPF deployment, validation, and config collection on Cisco enterprise routers using Python, Netmiko, and NAPALM.
- Built Flask-based tools for automated configuration generation, diff checking, and web-driven router provisioning.
- Developed Ansible playbooks, Jinja2 templates, and NETCONF workflows for repeatable multi-device configuration management.
- Utilized SNMP, Nmap, Wireshark, TCPDUMP, and Scapy for real-time network monitoring, packet analysis, and troubleshooting.
- Integrated GitHub and Jenkins CI/CD pipelines for automated code linting, testing, and deployment.

### Enterprise Network Labs
*Sept 2025 – Present | STP, VLANs, HSRP, OSPF, EIGRP, RIP, MPLS, RSVP-TE, IPsec, IPv6*
- Built fault-tolerant Cisco enterprise and multi-site network topologies with VLANs, 802.1Q trunking, STP/RSTP, and HSRP for high availability default gateway redundancy.
- Configured wireless LANs, DHCP/DHCPv6, inter-VLAN routing, NAT/PAT, and Stateful NAT for seamless Internet connectivity.
- Implemented RIP, EIGRP, OSPFv2/v3 multi-area routing, and route redistribution with convergence and failover tuning.
- Designed ISP-style topologies with MPLS and RSVP-TE tunnels to support traffic engineering and bandwidth guarantees.
- Integrated IPv4/IPv6 dual-stack services with IPsec-encrypted tunnels and NAT-PT for secure cross-protocol translation.
- Validated routing, redundancy, and end-to-end network behavior using Wireshark, ping/traceroute, and Cisco IOS verification tools.

### Network Applications
*Sept 2025 – Present | C++, Network Programming, Multithreading, Sockets*
- Built multithreaded TCP/UDP socket servers, an HTTP proxy, and a custom UDP file transfer protocol in C/C++.
- Implemented RFC-compliant HTTP parsing, pipelining, persistent connections, cache expiration, and MD5-based page caching.
- Enabled concurrent clients using POSIX threading/forking, dual-socket architecture, and graceful error recovery routines.
- Added URL blocklist filtering, link prefetching, and a secure chat system backed by PostgreSQL and SQLite persistence.
- Developed a distributed file system with chunking, redundancy, MD5-based placement, and file retrieval commands.

### Schizo AI
*Sept 2023 – Jan 2024 | FastAPI, Explainable AI (GradCAM), ResNet, Streamlit, Matplotlib, Seaborn*
- Processed raw multi-channel EEG signals and generated diagnostic heatmaps and feature plots using Matplotlib and Seaborn.
- Fine-tuned ResNet deep learning models for early schizophrenia detection with GradCAM visualization for clinical interpretability.
- Engineered lightweight memory-cached inference pipelines capable of running complex models on resource-constrained hardware (8GB RAM).

### Green Guru
*Oct 2022 – May 2023 | Deep Learning, NLP, Computer Vision, Random Forest, ResNet, Streamlit*
- Integrated geo-location, weather APIs, and soil classification into a Random Forest crop recommendation system for farmers.
- Developed an ANN and NLP-driven emotional support & advisory chatbot for agricultural queries and pesticide guidelines.
- Fine-tuned ResNet to classify leaf diseases from uploaded photos and return targeted remediation strategies.

### Tenali (DRDO - Smart India Hackathon Winner)
*May 2022 – Aug 2022 | NLP, Hugging Face, TF-IDF, Cosine Similarity, Neural Networks, LLM Summarizer*
- Built an automated legal assistance engine (Problem Statement NR 1174 by DRDO) to reduce court trial backlogs.
- Matched historical precedent cases using TF-IDF and Cosine Similarity metrics across legal document corpora.
- Developed an ANN urgency classifier and leveraged LLM summarization to synthesize courtroom proceedings.

---

## Awards & Hackathon Achievements

1. **Smart India Hackathon 2022 Winner (DRDO Track)**: Won India's largest nationwide hackathon organised by the Ministry of Education & DRDO for Project Tenali (Problem Statement NR 1174).
2. **UNESCO India Africa Hackathon Finalist (2022/2023)**: Selected among the top 200 developers from India to optimize national energy flow models; awarded the Best Contributor medal by the Ministry of Education.

---

## Certifications

- **ServiceNow Certified Developer**: ServiceNow (Scripting, Sprint Management, System Setup)
- **Pragmatic Approach to Cyber Security**: CDAC (OSI Layers, TCP/UDP Protocols, Packet Tracer, Network Security)
- **Natural Language Processing**: Infosys (RNN, LSTM, NLTK, Feature Engineering)
- **Machine Learning for All**: University of London / Coursera

---

## Technical Skills Matrix

- **Concepts & Protocols**: TCP/IP, IPv4, IPv6, ARP, STP/RSTP, DNS, DHCP, NAT/PAT, RIP, EIGRP, OSPFv2/v3, MPLS, RSVP-TE, VPN, IPsec Tunnels, BGP, SDN
- **Programming Languages**: Python, GoLang (Go), C/C++, Java, Shell Scripting (Bash), SQL (PostgreSQL), HTML/CSS
- **Databases & Caching**: PostgreSQL, Google BigQuery, Cassandra, MongoDB, InfluxDB, Redis, SQLite, Firebase
- **Tools, Cloud & DevOps**: Linux/Unix (Fedora, Debian, Ubuntu), Git, Docker, Docker Compose, Kubernetes (K8s), Google Cloud Platform (GCP - Cloud Run, Compute Engine), AWS (EC2, S3), NGINX, Prometheus, Grafana, Wireshark, GNS3, Postman
- **Infrastructure Automation**: IaC (Infrastructure as Code), Netmiko, NAPALM, Ansible, Jinja2, NETCONF, Flask, FastAPI, Jenkins, CI/CD, Unit Testing
- **Agentic AI & Machine Learning**: MCP (Model Context Protocol), Multi-Agent Systems, Agentic Orchestration, Autonomous RCA, Tool Calling, TensorFlow, PyTorch, Scikit-Learn, OpenCV, Pandas, NumPy, NLTK, Hugging Face, GradCAM, LIME, SHAP, ResNet, DeepFace, YOLOv8
