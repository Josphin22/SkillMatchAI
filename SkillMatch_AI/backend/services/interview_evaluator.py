"""
AI Mock Interview Evaluation Engine for SkillMatch AI
Evaluates candidate answers deterministically across Technical, Problem-Solving,
and Behavioral categories. Generates answer-level feedback, overall interview score,
and comprehensive performance reports.
"""

import re

def clean_text(text: str) -> str:
    return (text or "").strip().lower()

def evaluate_single_answer(question_obj: dict, answer_text: str) -> dict:
    """
    Evaluates an individual interview answer based on category, expected concepts,
    depth, structure, and communication clarity.
    Returns: { "question_id", "category", "skill", "score", "strength", "improvement", "status" }
    """
    q_id = question_obj.get('id') or question_obj.get('question_id') or 1
    category = question_obj.get('category') or "Technical"
    skill = question_obj.get('skill') or "Engineering"
    question_str = question_obj.get('question') or ""
    expected_keywords = [k.lower() for k in question_obj.get('expected_keywords') or []]

    clean_ans = clean_text(answer_text)
    word_count = len(clean_ans.split())

    # 1. Empty or Null Answer
    if not clean_ans or word_count == 0:
        return {
            "question_id": q_id,
            "category": category,
            "skill": skill,
            "score": 0,
            "strength": "None identified.",
            "improvement": f"Provide a complete technical explanation for {skill}.",
            "status": "Incomplete"
        }

    # 2. Too Short / Vague (< 6 words)
    if word_count < 6:
        return {
            "question_id": q_id,
            "category": category,
            "skill": skill,
            "score": 20,
            "strength": "Brief initial response provided.",
            "improvement": "Expand your response with detailed technical mechanisms, architectural trade-offs, and examples.",
            "status": "Needs Improvement"
        }

    # 3. Concept / Keyword Match Ratio
    matched_concepts = []
    if expected_keywords:
        for kw in expected_keywords:
            if re.search(rf'\b{re.escape(kw)}\b', clean_ans):
                matched_concepts.append(kw)
        concept_ratio = len(matched_concepts) / len(expected_keywords)
    else:
        concept_ratio = 0.5

    # 4. Length & Depth Score (Max 30 pts)
    if word_count >= 25:
        depth_pts = 30
    elif word_count >= 15:
        depth_pts = 24
    elif word_count >= 10:
        depth_pts = 18
    else:
        depth_pts = 10

    # 5. Category-Specific Semantic Evaluation (Max 70 pts)
    category_pts = 0
    strength = ""
    improvement = ""

    if category == "Technical":
        # Technical correctness based on concept coverage + depth
        matched_count = len(matched_concepts)
        if matched_count >= 2:
            concept_pts = min(50, int(concept_ratio * 35) + 25)
        elif matched_count == 1:
            concept_pts = 25
        else:
            concept_pts = 10

        # Practical explanation bonus
        code_or_metric_bonus = 20 if any(t in clean_ans for t in [
            "for example", "such as", "because", "performance", "memory", "latency", 
            "threads", "scaling", "architecture", "indexes", "acid", "gil", "locks", "async"
        ]) else 10
        category_pts = concept_pts + code_or_metric_bonus
        
        if matched_count >= 2:
            strength = f"Demonstrates strong technical command of {skill} with accurate concepts ({', '.join(matched_concepts[:3])})."
            improvement = "Consider discussing edge cases, concurrency hazards, and performance trade-offs."
        elif matched_count == 1:
            strength = f"Understands foundational principles of {skill} ({matched_concepts[0]})."
            improvement = f"Deepen explanation of underlying runtime mechanisms and production considerations for {skill}."
        else:
            strength = "Clear communication structure."
            improvement = f"Include specific technical keywords and domain terminology relevant to {skill}."

    elif category == "Problem Solving":
        # Problem solving & troubleshooting steps
        troubleshooting_keywords = ["metrics", "monitoring", "latency", "caching", "redis", "indexing", "logs", "bottleneck", "scale", "horizontal", "load balancer", "step", "isolate"]
        tb_hits = [k for k in troubleshooting_keywords if k in clean_ans]
        
        category_pts = min(70, len(tb_hits) * 15 + 20)
        
        if len(tb_hits) >= 2:
            strength = "Systematic, structured troubleshooting methodology addressing both observability and scaling."
            improvement = "Mention fallback mechanisms and disaster recovery procedures."
        else:
            strength = "Recognizes the impact of performance bottlenecks."
            improvement = "Structure your troubleshooting into clear phases: Metrics & Logs -> Root Cause Isolation -> Remediation & Scaling."


    elif category == "Behavioral":
        # STAR methodology indicators (Situation, Task, Action, Result)
        star_indicators = ["situation", "task", "action", "result", "team", "project", "resolved", "outcome", "communication", "collaborat", "agreed", "impact", "delivered"]
        star_hits = [s for s in star_indicators if s in clean_ans]
        
        category_pts = min(70, len(star_hits) * 9 + 15)
        
        if len(star_hits) >= 4:
            strength = "Excellent STAR narrative structure with clear problem context, proactive actions, and measurable outcome."
            improvement = "Quantify the final project result or team velocity improvement."
        else:
            strength = "Constructive and collaborative perspective on team dynamics."
            improvement = "Structure behavioral answers using the STAR method: Situation -> Task -> Action taken -> Final Result."

    else:  # Introduction / Background
        category_pts = min(70, int(concept_ratio * 40) + (20 if word_count >= 30 else 10))
        strength = "Clear, professional introduction articulating relevant background."
        improvement = "Highlight top architectural accomplishments and measurable business impact."

    final_q_score = min(100, max(15, depth_pts + category_pts))
    
    if final_q_score >= 80:
        status = "Strong"
    elif final_q_score >= 60:
        status = "Good"
    elif final_q_score >= 40:
        status = "Needs Improvement"
    else:
        status = "Weak"

    return {
        "question_id": q_id,
        "category": category,
        "skill": skill,
        "score": final_q_score,
        "strength": strength,
        "improvement": improvement,
        "status": status
    }

def evaluate_interview_session(questions_list: list, answers_list: list) -> dict:
    """
    Evaluates complete candidate interview session.
    Calculates weighted overall interview score and produces a comprehensive report.
    """
    if not questions_list:
        return {
            "overall_score": 0,
            "evaluations": [],
            "strong_areas": [],
            "weak_areas": [],
            "recommendations": ["Complete a full mock interview session."],
            "summary": "No questions provided for evaluation."
        }

    # Map answers by question_id or index
    answers_map = {}
    for idx, ans_entry in enumerate(answers_list or []):
        if isinstance(ans_entry, dict):
            qid = ans_entry.get('question_id') or ans_entry.get('id') or (idx + 1)
            answers_map[qid] = ans_entry.get('answer') or ans_entry.get('text') or ''
        elif isinstance(ans_entry, str):
            answers_map[idx + 1] = ans_entry

    evaluations = []
    category_scores = {}
    strong_areas = []
    weak_areas = []

    for idx, q_obj in enumerate(questions_list):
        qid = q_obj.get('id') or (idx + 1)
        ans_text = answers_map.get(qid, '')
        
        eval_result = evaluate_single_answer(q_obj, ans_text)
        eval_result["question"] = q_obj.get('question', '')
        eval_result["answer"] = ans_text
        evaluations.append(eval_result)

        cat = eval_result["category"]
        if cat not in category_scores:
            category_scores[cat] = []
        category_scores[cat].append(eval_result["score"])

        if eval_result["score"] >= 75:
            strong_areas.append(f"{eval_result['skill']} ({cat})")
        elif eval_result["score"] < 60:
            weak_areas.append(f"{eval_result['skill']} ({cat})")

    # Weighted Overall Interview Score
    # Category weights: Technical (40%), Problem Solving (30%), Behavioral (15%), Introduction (15%)
    weights = {
        "Technical": 0.40,
        "Problem Solving": 0.30,
        "Behavioral": 0.15,
        "Introduction": 0.15
    }

    weighted_sum = 0.0
    total_weight = 0.0

    for cat, scores in category_scores.items():
        cat_mean = sum(scores) / len(scores)
        w = weights.get(cat, 0.25)
        weighted_sum += cat_mean * w
        total_weight += w

    if total_weight > 0:
        overall_interview_score = int(round(weighted_sum / total_weight))
    else:
        overall_interview_score = 0

    overall_interview_score = max(0, min(100, overall_interview_score))

    # Recommendations synthesis
    recommendations = []
    for ev in evaluations:
        if ev["score"] < 70 and ev["improvement"] not in recommendations:
            recommendations.append(ev["improvement"])

    if not recommendations:
        recommendations.append("Continue refining advanced system architecture and scalability patterns.")

    # Deduplicate areas
    strong_areas_dedup = list(dict.fromkeys(strong_areas))
    weak_areas_dedup = list(dict.fromkeys(weak_areas))

    summary = (
        f"Candidate achieved an overall interview performance score of {overall_interview_score}%. "
        f"Demonstrated strength in {', '.join(strong_areas_dedup[:3]) if strong_areas_dedup else 'general engineering concepts'}. "
        f"Key growth opportunities identified in {', '.join(weak_areas_dedup[:3]) if weak_areas_dedup else 'advanced architectural edge cases'}."
    )

    return {
        "overall_score": overall_interview_score,
        "evaluations": evaluations,
        "strong_areas": strong_areas_dedup,
        "weak_areas": weak_areas_dedup,
        "recommendations": recommendations,
        "summary": summary
    }
