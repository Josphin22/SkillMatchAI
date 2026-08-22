"""
Personalized Interview Question Generation Service for SkillMatch AI
Generates structured, job-specific, and experience-aware interview questions across 5 dimensions:
1. Introduction & Professional Background
2. Core Technical Skills
3. Projects & Architecture Experience
4. Problem Solving & Production Troubleshooting
5. Behavioral & Team Collaboration
"""

from services.skill_extractor import parse_skills_input, normalize_skill

TECHNICAL_QUESTION_CATALOG = {
    "Python": {
        "questions": [
            ("Explain Python's Global Interpreter Lock (GIL) and how it influences CPU-bound vs I/O-bound concurrency.",
             ["gil", "threads", "multiprocessing", "asyncio", "cpu", "concurrency", "io"]),
            ("How do Python generators and iterators optimize memory usage when processing large datasets?",
             ["generator", "iterator", "yield", "lazy", "memory", "stream", "next"]),
            ("Explain the difference between decorators, closures, and higher-order functions in Python.",
             ["decorator", "closure", "wrapper", "function", "scope", "arguments"])
        ]
    },
    "JavaScript": {
        "questions": [
            ("Explain how the JavaScript Event Loop coordinates the call stack, microtask queue, and macrotask queue.",
             ["event loop", "call stack", "microtask", "macrotask", "promises", "settimeout", "async"]),
            ("What is the difference between prototypal inheritance and classical inheritance in JavaScript?",
             ["prototype", "prototype chain", "inheritance", "object.create", "class", "constructor"]),
            ("Explain closures in JavaScript and how they enable encapsulation and private state.",
             ["closure", "lexical scope", "encapsulation", "private", "state", "variable"])
        ]
    },
    "TypeScript": {
        "questions": [
            ("How do Generics, Mapped Types, and Conditional Types improve type safety in large TypeScript codebases?",
             ["generics", "mapped types", "conditional types", "type safety", "infer", "keyof"]),
            ("Compare Interfaces and Type Aliases in TypeScript: when should each be used?",
             ["interface", "type alias", "declaration merging", "extends", "union", "primitives"])
        ]
    },
    "React": {
        "questions": [
            ("Explain the React Virtual DOM diffing and reconciliation algorithm and how keys affect rendering performance.",
             ["virtual dom", "reconciliation", "fiber", "diffing", "render", "keys", "rerender"]),
            ("When should you utilize useMemo, useCallback, and React.memo to optimize expensive components?",
             ["usememo", "usecallback", "memo", "dependencies", "referential equality", "performance"])
        ]
    },
    "Node.js": {
        "questions": [
            ("Explain how libuv and non-blocking asynchronous I/O enable Node.js to handle high concurrent connections.",
             ["libuv", "non-blocking", "async", "io", "thread pool", "concurrency", "event loop"]),
            ("How do Node.js Streams and Pipes optimize throughput when handling large file uploads or network streams?",
             ["streams", "pipe", "buffer", "backpressure", "readable", "writable", "chunk"])
        ]
    },
    "SQL": {
        "questions": [
            ("Explain how B-Tree indexes improve query performance and what causes index scans vs index seeks.",
             ["b-tree", "index", "seek", "scan", "lookup", "cardinality", "query plan", "performance"]),
            ("What are database ACID properties and how do different transaction isolation levels prevent concurrency anomalies?",
             ["acid", "atomicity", "consistency", "isolation", "durability", "dirty read", "phantom read", "transactions"])
        ]
    },
    "PostgreSQL": {
        "questions": [
            ("How does Multi-Version Concurrency Control (MVCC) work in PostgreSQL and why is VACUUM necessary?",
             ["mvcc", "vacuum", "dead tuples", "isolation", "concurrency", "wal", "versioning"])
        ]
    },
    "AWS": {
        "questions": [
            ("Compare S3, EBS, and EFS storage architectures and describe their optimal production workloads.",
             ["s3", "ebs", "efs", "block", "object", "file", "latency", "durability", "workload"]),
            ("How do you design a high-availability, fault-tolerant VPC with private subnets, NAT Gateways, and ALBs on AWS?",
             ["vpc", "subnet", "nat gateway", "alb", "availability zone", "security group", "route table"])
        ]
    },
    "Docker": {
        "questions": [
            ("How do multi-stage Docker builds reduce image size and enhance container security in production pipelines?",
             ["multi-stage", "dockerfile", "image size", "layer", "security", "build", "scratch"]),
            ("Explain the differences between bridge, host, and overlay container network drivers in Docker.",
             ["bridge", "host", "overlay", "network", "port mapping", "container", "communication"])
        ]
    },
    "Kubernetes": {
        "questions": [
            ("Explain the architecture and responsibilities of Kubernetes Deployments, ReplicaSets, Pods, and Services.",
             ["pod", "replicaset", "deployment", "service", "kubelet", "controller", "cluster"]),
            ("How do Ingress controllers and ClusterIP/NodePort/LoadBalancer services manage incoming network traffic?",
             ["ingress", "clusterip", "nodeport", "loadbalancer", "routing", "traffic", "tls"])
        ]
    },
    "Machine Learning": {
        "questions": [
            ("Explain the Bias-Variance trade-off and specific regularization techniques used to prevent model overfitting.",
             ["bias", "variance", "overfitting", "regularization", "l1", "l2", "dropout", "cross-validation"]),
            ("How do you evaluate performance on severely imbalanced datasets using precision, recall, and ROC-AUC?",
             ["precision", "recall", "f1-score", "roc-auc", "imbalance", "confusion matrix", "smote"])
        ]
    },
    "System Design": {
        "questions": [
            ("How would you architect a distributed caching layer using Redis to mitigate cache stampede and ensure high availability?",
             ["caching", "redis", "ttl", "cache stampede", "eviction", "cluster", "replication"]),
            ("Explain the trade-offs between synchronous REST/gRPC communication and asynchronous message queues (Kafka/RabbitMQ).",
             ["rest", "grpc", "kafka", "rabbitmq", "async", "decoupling", "backpressure", "throughput"])
        ]
    }
}

def generate_personalized_questions(candidate_info: dict, job_info: dict = None) -> list:
    """
    Generates a structured, 5-stage personalized interview tailored to the candidate's skills,
    experience level, and target job requirements.
    """
    cand_skills = candidate_info.get('skills') or []
    cand_norm_skills = parse_skills_input(cand_skills)
    cand_exp = candidate_info.get('experience') or "Software Engineer"
    
    job_title = "Software Engineer"
    job_req_skills = []
    if job_info:
        job_title = job_info.get('job_title') or job_title
        job_req_skills = parse_skills_input(job_info.get('required_skills') or [])

    # Union of prioritized technical skills for this interview session
    target_skills = [s for s in job_req_skills if s in cand_norm_skills]
    if not target_skills:
        target_skills = cand_norm_skills or job_req_skills or ["Python", "SQL", "System Design"]

    questions = []
    q_id = 1

    # ---------------------------------------------------------
    # Section 1: Professional Background & Introduction
    # ---------------------------------------------------------
    primary_skill = target_skills[0] if target_skills else "software engineering"
    questions.append({
        "id": q_id,
        "category": "Introduction",
        "skill": "Background",
        "difficulty": "Easy",
        "question": f"Walk us through your background as a {job_title}. How has your hands-on experience with {primary_skill} shaped your approach to software architecture?",
        "expected_keywords": ["experience", "background", "architecture", "projects", primary_skill.lower(), "responsibilities", "impact"]
    })
    q_id += 1

    # ---------------------------------------------------------
    # Section 2: Core Technical Deep Dives (2 questions)
    # ---------------------------------------------------------
    selected_tech_count = 0
    for skill in target_skills:
        if skill in TECHNICAL_QUESTION_CATALOG:
            q_list = TECHNICAL_QUESTION_CATALOG[skill]["questions"]
            chosen_q, keywords = q_list[0]
            questions.append({
                "id": q_id,
                "category": "Technical",
                "skill": skill,
                "difficulty": "Medium",
                "question": chosen_q,
                "expected_keywords": keywords
            })
            q_id += 1
            selected_tech_count += 1
            if selected_tech_count >= 2:
                break

    # Fallback technical questions if no catalog match
    if selected_tech_count < 2:
        fallback_tech = [
            ("Explain how you design and implement RESTful APIs with proper status codes, pagination, and error handling.",
             ["rest", "api", "status codes", "pagination", "json", "endpoints", "http"]),
            ("How do you manage database connection pooling and query optimization in high-traffic applications?",
             ["connection pool", "indexing", "queries", "database", "latency", "transactions"])
        ]
        for q_text, kw in fallback_tech[selected_tech_count:2]:
            questions.append({
                "id": q_id,
                "category": "Technical",
                "skill": "Backend Engineering",
                "difficulty": "Medium",
                "question": q_text,
                "expected_keywords": kw
            })
            q_id += 1

    # ---------------------------------------------------------
    # Section 3: Architecture & System Design Scenario
    # ---------------------------------------------------------
    questions.append({
        "id": q_id,
        "category": "Problem Solving",
        "skill": "System Design",
        "difficulty": "Hard",
        "question": f"Suppose your application experiences a sudden 10x traffic surge leading to high latency and database bottlenecks. Describe your step-by-step troubleshooting and architectural scaling strategy.",
        "expected_keywords": ["caching", "redis", "load balancer", "indexing", "bottleneck", "scaling", "horizontal", "metrics", "monitoring", "latency"]
    })
    q_id += 1

    # ---------------------------------------------------------
    # Section 4: Behavioral & Collaboration (STAR approach)
    # ---------------------------------------------------------
    questions.append({
        "id": q_id,
        "category": "Behavioral",
        "skill": "Collaboration",
        "difficulty": "Medium",
        "question": "Describe a situation where you had a disagreement with a team member or stakeholder regarding a technical approach. How did you resolve the conflict and deliver the project?",
        "expected_keywords": ["situation", "task", "action", "result", "communication", "compromise", "data", "alignment", "teamwork"]
    })

    return questions

def generate_questions(skills: list) -> list:
    """
    Backward-compatible wrapper returning question dictionary list.
    """
    return generate_personalized_questions({"skills": skills})
