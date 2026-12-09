import type { LabDefinition } from '../../schemas/curriculum';

export const MOD_01_LABS: Record<string, LabDefinition> = {
  'lab-01-01': {
    id: 'lab-01-01',
    moduleId: 'mod-01',
    lessonId: 'les-01-01',
    title: 'Classify AI vs. ML vs. Deep Learning Systems',
    difficulty: 'guided',
    executionMode: 'pyodide',
    assessmentType: 'formative_practice',
    xpReward: 75,
    prompt:
      'Complete `classify_ai_approach(uses_learned_weights, uses_multi_layer_neural_net)` so it returns `"Rule-Based AI"`, `"Machine Learning"`, or `"Deep Learning"`. If `uses_multi_layer_neural_net` is True while `uses_learned_weights` is False, raise a `ValueError`.',
    starterCodeGuide: [
      'Do not worry if you have not studied Python yet (covered in Module 02): `def` defines a reusable rule block, and `if ...:` checks a True/False condition.',
      'Lines starting with `return "..."` send back the final label.',
      'Replace the `pass` line inside the function with `if ...:` checks in order.',
    ],
    starterCode: `def classify_ai_approach(uses_learned_weights: bool, uses_multi_layer_neural_net: bool) -> str:
    """
    Return "Rule-Based AI", "Machine Learning", or "Deep Learning".
    Raise ValueError if uses_multi_layer_neural_net is True and uses_learned_weights is False.
    """
    # Step 1: Reject impossible state (neural net without learned weights)
    # Step 2: Check if it uses multi-layer neural nets -> "Deep Learning"
    # Step 3: Check if it learns weights from data -> "Machine Learning"
    # Step 4: Otherwise -> "Rule-Based AI"
    pass

# Try running to see output!
print(classify_ai_approach(False, False))
print(classify_ai_approach(True, False))
print(classify_ai_approach(True, True))
`,
    expectedOutput: `Rule-Based AI
Machine Learning
Deep Learning`,
    hints: [
      'Start with: `if uses_multi_layer_neural_net and not uses_learned_weights: raise ValueError("Invalid state")`',
      'Next add: `if uses_multi_layer_neural_net: return "Deep Learning"`',
      'Finally: `if uses_learned_weights: return "Machine Learning"` and `return "Rule-Based AI"`.',
    ],
    publicTests: [
      {
        name: 'Rule-based system (no learned weights)',
        assertionCode: 'assert classify_ai_approach(False, False) == "Rule-Based AI"',
      },
      {
        name: 'Classical ML (learned weights, no deep neural net)',
        assertionCode: 'assert classify_ai_approach(True, False) == "Machine Learning"',
      },
      {
        name: 'Deep Learning (learned weights + multi-layer neural net)',
        assertionCode: 'assert classify_ai_approach(True, True) == "Deep Learning"',
      },
      {
        name: 'Raises ValueError on invalid combination',
        assertionCode:
          'try:\n    classify_ai_approach(False, True)\n    assert False, "Expected ValueError"\nexcept ValueError:\n    pass',
      },
    ],
    referenceSolution: `def classify_ai_approach(uses_learned_weights: bool, uses_multi_layer_neural_net: bool) -> str:
    if uses_multi_layer_neural_net and not uses_learned_weights:
        raise ValueError("Deep learning networks must learn weights from data.")
    if uses_multi_layer_neural_net:
        return "Deep Learning"
    if uses_learned_weights:
        return "Machine Learning"
    return "Rule-Based AI"
`,
  },
  'lab-01-02': {
    id: 'lab-01-02',
    moduleId: 'mod-01',
    lessonId: 'les-01-02',
    title: 'Discriminative Scorer vs. Generative Sampler',
    difficulty: 'guided',
    executionMode: 'pyodide',
    assessmentType: 'formative_practice',
    xpReward: 75,
    prompt:
      'Build two small functions: (1) `discriminative_spam_label(spam_probability, threshold=0.7)` returning `"SPAM"` if `spam_probability >= threshold` else `"HAM"`; (2) `generative_next_token(candidates)` returning the word with the highest probability from a Python dictionary (raising `ValueError` if empty).',
    starterCodeGuide: [
      'In Python, `>=` means "greater than or equal to".',
      'A `dict` stores pairs like `{"agent": 0.62, "server": 0.38}`.',
      '`max(candidates, key=candidates.get)` picks the word with the highest score.',
    ],
    starterCode: `def discriminative_spam_label(spam_probability: float, threshold: float = 0.7) -> str:
    # TODO: return "SPAM" if spam_probability >= threshold else "HAM"
    pass

def generative_next_token(candidates: dict[str, float]) -> str:
    # TODO: if candidates is empty raise ValueError, else return highest-scoring key
    pass

print(discriminative_spam_label(0.84))
print(generative_next_token({"agent": 0.62, "database": 0.21, "server": 0.17}))
`,
    expectedOutput: `SPAM
agent`,
    hints: [
      'Inside `discriminative_spam_label`, write: `return "SPAM" if spam_probability >= threshold else "HAM"`',
      'Inside `generative_next_token`, write: `if not candidates: raise ValueError("Empty")` then `return max(candidates, key=lambda k: candidates[k])`',
    ],
    publicTests: [
      {
        name: 'High score classified as SPAM',
        assertionCode: 'assert discriminative_spam_label(0.85) == "SPAM"',
      },
      {
        name: 'Below threshold classified as HAM',
        assertionCode: 'assert discriminative_spam_label(0.69) == "HAM"',
      },
      {
        name: 'Selects highest-probability next token',
        assertionCode: 'assert generative_next_token({"RAG": 0.55, "SQL": 0.45}) == "RAG"',
      },
      {
        name: 'Rejects empty candidate dictionary',
        assertionCode:
          'try:\n    generative_next_token({})\n    assert False\nexcept ValueError:\n    pass',
      },
    ],
    referenceSolution: `def discriminative_spam_label(spam_probability: float, threshold: float = 0.7) -> str:
    return "SPAM" if spam_probability >= threshold else "HAM"

def generative_next_token(candidates: dict[str, float]) -> str:
    if not candidates:
        raise ValueError("Candidate distribution cannot be empty.")
    return max(candidates, key=lambda tok: candidates[tok])
`,
  },
  'lab-01-03': {
    id: 'lab-01-03',
    moduleId: 'mod-01',
    lessonId: 'les-01-03',
    title: 'Context Window Budget & Approximate Token Estimator',
    difficulty: 'intermediate',
    executionMode: 'pyodide',
    assessmentType: 'formative_practice',
    xpReward: 75,
    prompt:
      'Implement `estimate_tokens(text)` using the common 4-characters-per-token rule of thumb (`math.ceil(len(text) / 4)`), and `check_context_fit(prompt_text, max_output_tokens, window_limit)` returning `{"input_tokens": int, "total_needed": int, "fits": bool, "remaining": int}`.',
    starterCodeGuide: [
      '`len(text)` counts the characters in a string, and `math.ceil(...)` rounds up to a whole number.',
      '`total_needed` must include BOTH `input_tokens` and `max_output_tokens`.',
      '`fits` is `True` when `total_needed <= window_limit`.',
    ],
    starterCode: `import math

def estimate_tokens(text: str) -> int:
    # TODO: return math.ceil(len(text) / 4)
    pass

def check_context_fit(prompt_text: str, max_output_tokens: int, window_limit: int) -> dict:
    # TODO: return dict with input_tokens, total_needed, fits, remaining
    pass

print(check_context_fit("Explain AI agents in simple terms.", 200, 4096))
`,
    expectedOutput: `{'input_tokens': 9, 'total_needed': 209, 'fits': True, 'remaining': 3887}`,
    hints: [
      '`estimate_tokens`: `return math.ceil(len(text) / 4)`',
      'Compute `input_tokens = estimate_tokens(prompt_text)` and `total_needed = input_tokens + max_output_tokens`.',
    ],
    publicTests: [
      { name: 'Empty string needs 0 tokens', assertionCode: 'assert estimate_tokens("") == 0' },
      { name: 'Rounds up fractional chunks', assertionCode: 'assert estimate_tokens("Hello") == 2' },
      {
        name: 'Detects context overflow accurately',
        assertionCode:
          'res = check_context_fit("A" * 400, 50, 120)\nassert res["input_tokens"] == 100 and res["fits"] is False and res["remaining"] == -30',
      },
    ],
    referenceSolution: `import math

def estimate_tokens(text: str) -> int:
    return math.ceil(len(text) / 4)

def check_context_fit(prompt_text: str, max_output_tokens: int, window_limit: int) -> dict:
    input_tokens = estimate_tokens(prompt_text)
    total_needed = input_tokens + max_output_tokens
    return {
        "input_tokens": input_tokens,
        "total_needed": total_needed,
        "fits": total_needed <= window_limit,
        "remaining": window_limit - total_needed,
    }
`,
  },
  'lab-01-04': {
    id: 'lab-01-04',
    moduleId: 'mod-01',
    lessonId: 'les-01-04',
    title: 'Multimodal Pipeline Router',
    difficulty: 'intermediate',
    executionMode: 'pyodide',
    assessmentType: 'formative_practice',
    xpReward: 75,
    prompt:
      'Implement `select_multimodal_pipeline(modalities)` so it normalizes inputs to lowercase unique values and routes: `"video"` or 3+ modalities -> `"Unified Multimodal Agent"`; `{"image", "text"}` -> `"Vision-Language Pipeline"`; `{"audio", "text"}` -> `"Speech STT/TTS Pipeline"`; else `"LLM Text Pipeline"`.',
    starterCodeGuide: [
      '`{m.strip().lower() for m in modalities if m.strip()}` creates a lowercase set of unique modalities.',
      'Check `"video" in unique or len(unique) >= 3` first.',
    ],
    starterCode: `def select_multimodal_pipeline(modalities: list[str]) -> str:
    # TODO: normalize to lowercase unique set and return pipeline name
    pass

print(select_multimodal_pipeline(["text", "image"]))
`,
    expectedOutput: `Vision-Language Pipeline`,
    hints: [
      'Create `unique = {m.strip().lower() for m in modalities if m.strip()}`.',
      'Compare `if unique == {"image", "text"}: return "Vision-Language Pipeline"`.',
    ],
    publicTests: [
      { name: 'Text only', assertionCode: 'assert select_multimodal_pipeline(["text"]) == "LLM Text Pipeline"' },
      { name: 'Vision-Language', assertionCode: 'assert select_multimodal_pipeline(["Image", "Text"]) == "Vision-Language Pipeline"' },
      { name: 'Audio + Text', assertionCode: 'assert select_multimodal_pipeline(["audio", "text"]) == "Speech STT/TTS Pipeline"' },
      { name: 'Video or 3+ modalities', assertionCode: 'assert select_multimodal_pipeline(["text", "image", "audio"]) == "Unified Multimodal Agent"' },
    ],
    referenceSolution: `def select_multimodal_pipeline(modalities: list[str]) -> str:
    unique = {m.strip().lower() for m in modalities if m.strip()}
    if "video" in unique or len(unique) >= 3:
        return "Unified Multimodal Agent"
    if unique == {"image", "text"}:
        return "Vision-Language Pipeline"
    if unique == {"audio", "text"}:
        return "Speech STT/TTS Pipeline"
    return "LLM Text Pipeline"
`,
  },
  'lab-01-05': {
    id: 'lab-01-05',
    moduleId: 'mod-01',
    lessonId: 'les-01-05',
    title: 'Simulate a Bounded ReAct Agent Loop',
    difficulty: 'independent',
    executionMode: 'pyodide',
    assessmentType: 'formative_practice',
    xpReward: 100,
    prompt:
      'Implement `run_agent_loop(steps, max_steps=5)` to model a safe agent control loop. Walk through `steps[:max_steps]`, append `step["action"]` to `trace`, and stop immediately if `step["final"]` is True returning `{"status": "completed", "steps_used": len(trace), "trace": trace}`. If no step is final within `max_steps`, return `"stopped_max_steps"`.',
    starterCodeGuide: [
      '`steps[:max_steps]` slices the list so the loop can never exceed `max_steps` iterations.',
      'Each item in `steps` is a dictionary with `"action"` and `"final"`.',
    ],
    starterCode: `def run_agent_loop(steps: list[dict], max_steps: int = 5) -> dict:
    # TODO: iterate safely up to max_steps and track trace
    pass

sample = [
    {"thought": "Need invoice total", "action": "read_pdf", "final": False},
    {"thought": "Got total, reply", "action": "final_answer", "final": True},
]
print(run_agent_loop(sample, max_steps=3))
`,
    expectedOutput: `{'status': 'completed', 'steps_used': 2, 'trace': ['read_pdf', 'final_answer']}`,
    hints: [
      'Initialize `trace = []` and loop `for step in steps[:max_steps]:`.',
      'Inside the loop: `trace.append(step["action"])` and `if step.get("final"): return ...`.',
    ],
    publicTests: [
      {
        name: 'Completes cleanly within budget',
        assertionCode:
          'res = run_agent_loop([{"thought":"a","action":"search","final":False},{"thought":"b","action":"answer","final":True}], 5)\nassert res == {"status": "completed", "steps_used": 2, "trace": ["search", "answer"]}',
      },
      {
        name: 'Enforces max_steps guard on looping steps',
        assertionCode:
          'looping = [{"thought":"retry","action":"search","final":False}] * 10\nres = run_agent_loop(looping, 3)\nassert res == {"status": "stopped_max_steps", "steps_used": 3, "trace": ["search", "search", "search"]}',
      },
    ],
    referenceSolution: `def run_agent_loop(steps: list[dict], max_steps: int = 5) -> dict:
    trace: list[str] = []
    for step in steps[:max_steps]:
        trace.append(step["action"])
        if step.get("final"):
            return {"status": "completed", "steps_used": len(trace), "trace": trace}
    return {"status": "stopped_max_steps", "steps_used": len(trace), "trace": trace}
`,
  },
  'lab-01-06': {
    id: 'lab-01-06',
    moduleId: 'mod-01',
    lessonId: 'les-01-06',
    title: 'AI Architecture Simplicity Ladder Decision Engine',
    difficulty: 'independent',
    executionMode: 'pyodide',
    assessmentType: 'formative_practice',
    xpReward: 100,
    prompt:
      'Implement `recommend_pattern(needs_external_tools, needs_private_docs, deterministic_rules_exist)` returning `"Deterministic Code"`, `"AI Agent"`, `"RAG Pipeline"`, or `"Direct LLM Prompt"` following the Simplicity Ladder priority.',
    starterCodeGuide: [
      'Priority 1: If `deterministic_rules_exist` is True and neither tools nor private docs are needed -> `"Deterministic Code"`.',
      'Priority 2: If `needs_external_tools` is True -> `"AI Agent"`.',
      'Priority 3: If `needs_private_docs` is True -> `"RAG Pipeline"`.',
      'Priority 4: Otherwise -> `"Direct LLM Prompt"`.',
    ],
    starterCode: `def recommend_pattern(
    needs_external_tools: bool,
    needs_private_docs: bool,
    deterministic_rules_exist: bool,
) -> str:
    # TODO: return the simplest suitable pattern
    pass

print(recommend_pattern(False, True, False))
`,
    expectedOutput: `RAG Pipeline`,
    hints: [
      'Check `if deterministic_rules_exist and not needs_external_tools and not needs_private_docs:` first.',
    ],
    publicTests: [
      { name: 'Deterministic rules win', assertionCode: 'assert recommend_pattern(False, False, True) == "Deterministic Code"' },
      { name: 'Tools trigger AI Agent', assertionCode: 'assert recommend_pattern(True, True, False) == "AI Agent"' },
      { name: 'Private docs trigger RAG', assertionCode: 'assert recommend_pattern(False, True, False) == "RAG Pipeline"' },
      { name: 'General text uses Direct LLM', assertionCode: 'assert recommend_pattern(False, False, False) == "Direct LLM Prompt"' },
    ],
    referenceSolution: `def recommend_pattern(
    needs_external_tools: bool,
    needs_private_docs: bool,
    deterministic_rules_exist: bool,
) -> str:
    if deterministic_rules_exist and not needs_external_tools and not needs_private_docs:
        return "Deterministic Code"
    if needs_external_tools:
        return "AI Agent"
    if needs_private_docs:
        return "RAG Pipeline"
    return "Direct LLM Prompt"
`,
  },
};
