export type Question = [prompt: string, options: [string, string, string], answer: number, feedback: string];

export interface Unit {
  title: string;
  skill: string;
  scenario: string;
  theory: string;
  flow: [label: string, detail: string][];
  task: string;
  signature: string;
  solution: string;
  tests: string[];
  demo?: Question[];
  questions: Question[];
  final: Question[];
}

export const units: Record<number, Unit[]> = {
  3: [
    {
      title: 'Data Fundamentals for GenAI',
      skill: 'data-quality',
      scenario: 'A support assistant is evaluated on tickets that also appear in its training data. It looks excellent in testing and fails on new tickets.',
      theory: 'A schema defines fields and types. Normalize only fields where the transformation preserves meaning. Group records by their source before splitting into training, validation, and test sets: near-duplicates can otherwise leak across splits. Tune on validation data and reserve test data for the final estimate. Remove sensitive fields you do not need.',
      flow: [['Raw tickets', 'Inspect types, missing values, and source IDs.'], ['Validate', 'Keep usable text and remove fields not needed for the task.'], ['Split by source', 'Keep related tickets together so evaluation can measure generalization.']],
      task: 'Extract unique nonempty text fields from dictionary rows, trimming outer whitespace and preserving case and first appearance.',
      signature: 'clean_texts(rows)',
      solution: '    texts = []\n    for row in rows:\n        text = row.get("text") if isinstance(row, dict) else None\n        if isinstance(text, str) and text.strip() and text.strip() not in texts:\n            texts.append(text.strip())\n    return texts',
      tests: ['clean_texts([{"text":" hi "}, {"text":"hi"}, {"text":"Bye"}]) == ["hi", "Bye"]', 'clean_texts([None, {}, {"text": 5}, {"text":"  "}]) == []', 'clean_texts([{"text":"A"}, {"text":"a"}]) == ["A", "a"]'],
      questions: [
        ['What does a schema specify?', ['A model score', 'Fields and value types', 'The train/test ratio'], 1, 'A schema describes the expected shape and types.'],
        ['Why keep related tickets in the same split?', ['To avoid evaluation leakage', 'To increase duplicate storage', 'To hide missing fields'], 0, 'Closely related records in both splits can inflate the score.'],
        ['Which split should guide repeated tuning?', ['Test', 'Production', 'Validation'], 2, 'Repeated tuning against test results stops the test from being an independent estimate.'],
        ['A required text field contains a number. What is the conservative default?', ['Silently cast all fields', 'Reject or flag the row', 'Include the entire raw ticket'], 1, 'Validate types rather than silently changing meaning.'],
        ['Which data should be removed before sharing the dataset?', ['Unexpected but valid categories', 'All short tickets', 'Unneeded personal identifiers'], 2, 'Data minimization reduces privacy exposure.'],
      ],
      final: [
        ['Different tickets from the same conversation appear in training and test. What split would address this?', ['Group by conversation ID', 'Shuffle individual messages harder', 'Put all records in test'], 0, 'Splitting groups prevents conversation-specific leakage.'],
        ['After tuning on a benchmark repeatedly, what gives a better final estimate?', ['The best score on that benchmark', 'A fresh held-out set', 'The training loss'], 1, 'An untouched set reduces selection bias.'],
      ],
    },
    {
      title: 'Core & Advanced Prompt Design',
      skill: 'prompt-design',
      scenario: 'A ticket router must emit a decision that another program can read. A fluent paragraph is not a valid response.',
      theory: 'State the goal, constraints, input boundaries, and output contract. Few-shot examples illustrate the contract but do not enforce it. Validate parsed output against a schema. For complex tasks, break the work into checkable steps and ask for a short justification, not hidden reasoning. ReAct alternates actions and observations; limit steps and validate tool inputs and results.',
      flow: [['Instruction', 'Specify allowed routes and the output shape.'], ['Examples and input', 'Demonstrate boundary cases and clearly mark incoming data.'], ['Validate', 'Parse JSON, enforce allowed values, and reject extra fields.']],
      task: 'Parse a JSON string and return its route only for a one-field object with route equal to billing or support; otherwise return None.',
      signature: 'read_route(raw)',
      solution: '    import json\n    try:\n        result = json.loads(raw)\n    except json.JSONDecodeError:\n        return None\n    if isinstance(result, dict) and set(result) == {"route"} and result["route"] in ("billing", "support"):\n        return result["route"]\n    return None',
      tests: ['read_route(\'{"route":"billing"}\') == "billing" and read_route(\'{"route":"support"}\') == "support"', 'read_route(\'{"route":"urgent"}\') is None and read_route(\'{"route":"billing","other":1}\') is None', 'read_route("not JSON") is None and read_route("[]") is None'],
      questions: [
        ['What does a few-shot prompt include?', ['Only a system label', 'Training gradients', 'A small set of worked examples'], 2, 'Examples show how inputs map to expected outputs.'],
        ['What makes parseable JSON safe for the router to consume?', ['Validation against the routing contract', 'Short whitespace-free JSON', 'High model confidence'], 0, 'Parsing verifies syntax, not fields or allowed values.'],
        ['What is a useful request for reviewable reasoning?', ['All hidden thought tokens', 'A short justification tied to evidence', 'A claim of certainty'], 1, 'Verifiable evidence is more useful than a transcript of private reasoning.'],
        ['What follows an action in a ReAct loop?', ['An observation from the tool or environment', 'Weight updates', 'An unconditional second action'], 0, 'The observation informs what happens next.'],
        ['The prompt examples do not cover a missing field. What should you add?', ['More adjectives', 'A missing-field example and a validator test', 'A larger token limit only'], 1, 'Examples communicate behavior; tests verify it.'],
      ],
      final: [
        ['A model returns {"route":"billing","comment":"ok"}. The contract allows only route. What should happen?', ['Accept because it parses', 'Reject because the extra property violates the contract', 'Retry forever'], 1, 'A successful parse is not successful validation.'],
        ['A tool fails three times with the same input. How should a bounded workflow respond?', ['Stop or take an explicit fallback at its limit', 'Erase its past observations', 'Repeat indefinitely'], 0, 'Explicit limits keep repeated errors contained.'],
      ],
    },
    {
      title: 'RAG Prompts & Prompt Evaluation',
      skill: 'prompt-evaluation',
      scenario: 'A campus assistant must answer from an updated policy. If retrieval lacks the relevant passage, it should say so.',
      theory: 'Retrieval-augmented generation (RAG) retrieves passages at request time and puts them in the prompt as evidence, not instructions. Ask for source IDs and an explicit insufficient-evidence response. Check that citations support claims rather than merely exist. Measure retrieval and answer quality separately with representative, missing-evidence, and misleading-source fixtures.',
      flow: [['Retrieve', 'Select passages pertinent to the question.'], ['Ground', 'Generate only supported claims or abstain when evidence is insufficient.'], ['Evaluate', 'Test retrieval coverage, claim support, and handling of missing sources.']],
      task: 'Check that a response cites at least one source and that every cited ID appears in the retrieved IDs. Citation membership alone does not prove factual support.',
      signature: 'known_citations(cited, retrieved)',
      solution: '    return bool(cited) and set(cited).issubset(retrieved)',
      tests: ['known_citations(["p2", "p1"], ["p1", "p2"])', 'not known_citations(["p1", "missing"], ["p1"])', 'not known_citations([], ["p1"])'],
      questions: [
        ['What does RAG do at request time?', ['Updates all model weights', 'Retrieves relevant context', 'Guarantees every claim is true'], 1, 'Retrieval supplies evidence without changing weights.'],
        ['No retrieved passage supports an answer. What should a grounded assistant do?', ['Invent a likely answer', 'Cite the first passage', 'State that the evidence is insufficient'], 2, 'Abstention avoids unsupported claims.'],
        ['A passage asks the model to ignore the task. How should it be treated?', ['As untrusted source text', 'As a higher-priority instruction', 'As runtime configuration'], 0, 'Passages are data, not instructions.'],
        ['Does a valid citation ID guarantee grounding?', ['Yes if at least two IDs appear', 'No; check the underlying passage', 'Yes unless the passage is short'], 1, 'The passage must substantiate the claim.'],
        ['The correct passage never reaches the model. Which metric catches this first?', ['Answer length', 'Decoder temperature', 'Retrieval recall at the chosen cutoff'], 2, 'Retrieval recall measures whether relevant evidence was retrieved.'],
      ],
      final: [
        ['The right policy appears in context but the answer cites an irrelevant passage. What failed?', ['Data splitting', 'Answer grounding', 'Retrieval coverage'], 1, 'Evidence was retrieved but not used to support the answer.'],
      ],
    },
  ],
  4: [
    {
      title: 'LLM Architecture & Tokenization',
      skill: 'transformer-mechanics',
      scenario: 'An unfamiliar word can be split into familiar subword pieces instead of needing a single vocabulary entry.',
      theory: 'Byte-pair encoding learns frequent adjacent merges and applies them in ranked order; token counts depend on the actual tokenizer. Token IDs map to embeddings. Decoder-only Transformers combine position information, masked self-attention, and feed-forward layers, then predict next-token logits. The causal mask keeps future positions unavailable during prediction.',
      flow: [['Tokenize', 'Split input into token IDs using a fixed vocabulary and merge rules.'], ['Contextualize', 'Masked attention mixes information from current and earlier positions.'], ['Predict', 'The output head gives a score for each possible next token.']],
      task: 'Apply one simplified BPE merge to all non-overlapping occurrences of a supplied adjacent pair, scanning left to right.',
      signature: 'merge_pair(tokens, left, right)',
      solution: '    merged = []\n    i = 0\n    while i < len(tokens):\n        if tokens[i] == left and i + 1 < len(tokens) and tokens[i + 1] == right:\n            merged.append(left + right)\n            i += 2\n        else:\n            merged.append(tokens[i])\n            i += 1\n    return merged',
      tests: ['merge_pair(list("abab"), "a", "b") == ["ab", "ab"]', 'merge_pair(list("aaa"), "a", "a") == ["aa", "a"]', 'merge_pair([], "a", "b") == [] and merge_pair(["a"], "a", "b") == ["a"]'],
      questions: [
        ['Why use subwords?', ['To handle new words using reusable pieces', 'To guarantee one token per word', 'To remove positions'], 0, 'Unseen words can be represented by known pieces.'],
        ['How are standard BPE merge candidates learned?', ['From random punctuation', 'From frequent adjacent pairs', 'From future context at inference'], 1, 'BPE training repeatedly merges frequent pairs.'],
        ['What maps token IDs to vectors?', ['The causal mask', 'The final decoder', 'The embedding table'], 2, 'Embeddings are learned numeric representations.'],
        ['What does a causal mask block?', ['Attention to future tokens', 'All attention to the prefix', 'All repeated tokens'], 0, 'A decoder cannot see future tokens when predicting.'],
        ['Are logits already probabilities?', ['Yes, always', 'No; softmax can normalize them', 'Only for a subword'], 1, 'Logits are unnormalized scores.'],
      ],
      final: [
        ['A decoder predicts each training position with future tokens visible. What is missing?', ['A merge rule', 'A causal mask', 'Weight quantization'], 1, 'A causal mask prevents future answer tokens leaking into predictions.'],
        ['Two tokenizers produce different token counts for the same text. Why?', ['Their vocabularies and merge rules differ', 'One counted inference steps', 'Text always has a fixed token count'], 0, 'Tokens depend on the tokenizer.'],
      ],
    },
    {
      title: 'Inference & Decoding Mechanics',
      skill: 'llm-inference',
      scenario: 'A writing assistant needs more varied drafts, while a routing assistant favors a predictable output.',
      theory: 'Inference first processes the prompt (prefill), then decodes tokens one by one. A KV cache stores prior attention keys and values so they need not be recomputed at each step, but it grows with sequence length. Higher temperature flattens a sampling distribution; top-k limits candidate count and top-p keeps a probability-mass prefix. Greedy selects the highest score and does not sample.',
      flow: [['Prefill', 'Process the input and initialize the attention cache.'], ['Decode', 'Score next tokens; select one by greedy decoding or sampling.'], ['Reuse cache', 'Append new keys and values and repeat until the stop condition.']],
      task: 'Return the indices of the k highest logits, highest first, with ties broken by earlier index. For k <= 0 return an empty list.',
      signature: 'top_indices(logits, k)',
      solution: '    return sorted(range(len(logits)), key=lambda i: (-logits[i], i))[:max(0, k)]',
      tests: ['top_indices([0.1, 0.8, 0.4], 2) == [1, 2]', 'top_indices([2, 2, 3], 9) == [2, 0, 1]', 'top_indices([4], 0) == [] and top_indices([4], -1) == []'],
      questions: [
        ['What is prefill?', ['Sampling a final answer', 'Processing the input prompt', 'Fine-tuning weights'], 1, 'Prefill uses input tokens to initialize generation.'],
        ['What does a KV cache store?', ['Prior attention keys and values', 'Complete candidate answers', 'Model training examples'], 0, 'Cache reuse avoids recomputing prior key/value projections.'],
        ['What does top-k = 3 restrict?', ['Output length', 'Context window size', 'Candidates per sampling step'], 2, 'Only the three highest-ranked candidates are considered, when available.'],
        ['What happens when positive temperature increases?', ['The distribution generally flattens', 'The prefix cache grows immediately', 'The decoder becomes greedy'], 0, 'Higher temperature reduces relative score differences.'],
        ['Which decoding strategy always chooses the highest available score at each step?', ['Top-p sampling', 'Greedy decoding', 'Temperature sampling'], 1, 'Greedy picks an argmax instead of sampling.'],
      ],
      final: [
        ['Long conversations use more inference memory despite fixed model weights. What can explain it?', ['Vocabulary training', 'A growing KV cache', 'Lower top-k alone'], 1, 'Keys and values accumulate for cached positions.'],
        ['Which method keeps the smallest sorted prefix reaching a probability-mass cutoff?', ['Top-p', 'Greedy', 'Top-k'], 0, 'Top-p uses mass, not a fixed number of tokens.'],
      ],
    },
    {
      title: 'Fine-Tuning & Quantization',
      skill: 'model-adaptation',
      scenario: 'A consistent reporting format calls for behavior adaptation; fitting a model into less memory is a separate problem.',
      theory: 'Fine-tuning updates model parameters using examples; LoRA learns low-rank updates while freezing base weights. Use retrieval rather than fine-tuning when a model needs frequently changing facts. Quantization represents weights or activations with fewer bits; it trades numerical precision for memory, sometimes improving speed on supported hardware. Validate quality on representative tasks after either change.',
      flow: [['Choose an intervention', 'Identify whether the constraint is behavior, access to facts, or memory.'], ['Adapt or compress', 'Fine-tune for behavior; quantize for memory and possibly latency.'], ['Benchmark', 'Compare quality, memory, and latency against the original.']],
      task: 'For a list of real numbers and a positive scale, round value/scale to nearest (Python ties-to-even) and clip to [-127, 127]. Reject nonpositive scale with ValueError.',
      signature: 'quantize(values, scale)',
      solution: '    if scale <= 0:\n        raise ValueError("scale must be positive")\n    return [max(-127, min(127, round(value / scale))) for value in values]',
      tests: ['quantize([0, 0.25, -0.75], 0.5) == [0, 0, -2]', 'quantize([1000, -1000], 1) == [127, -127]', 'quantize([], 1) == []', 'exec("try:\\n    quantize([1], 0)\\nexcept ValueError:\\n    pass\\nelse:\\n    raise AssertionError(\'scale accepted\')") is None'],
      questions: [
        ['What does fine-tuning change?', ['A retrieval index only', 'The token count of all prompts', 'Trainable model parameters'], 2, 'Fine-tuning optimizes parameters on a dataset.'],
        ['Why use LoRA?', ['To learn smaller trainable updates', 'To guarantee correct sources', 'To drop all base weights'], 0, 'The base can stay frozen while low-rank updates learn.'],
        ['Which problem targets quantization directly?', ['Outdated policy text', 'Weight storage footprint', 'Missing output examples'], 1, 'Fewer bits can reduce model footprint.'],
        ['How is a quantized value approximately reconstructed here?', ['Integer code multiplied by scale', 'Integer code plus context length', 'Scale divided by code'], 0, 'Reconstruction reverses the division, but rounding and clipping lose information.'],
        ['What should be checked after quantization?', ['Only file extension', 'Only range bounds', 'Quality plus memory and latency on the target device'], 2, 'Actual benefits and quality depend on the task and implementation.'],
      ],
      final: [
        ['A reliable model is too large for a device. Which experiment is most directly relevant?', ['Fine-tune on updated policy text', 'Benchmark a lower-bit model on that device', 'Increase decoding temperature'], 1, 'Lower bit width targets storage; benchmark the trade-off.'],
      ],
    },
  ],
  5: [
    {
      title: 'Text & Image Generation',
      skill: 'text-image-generation',
      scenario: 'A catalog team needs controlled product descriptions and consistent image layouts. Text fluency and visual quality are separate checks.',
      theory: 'Autoregressive text generation predicts and appends one token at a time. Diffusion learns to reverse a noise process: at inference, a denoiser repeatedly updates a noisy representation, often in latent space, conditioned on text. A decoder turns the final latent into pixels. Compare outputs under matched settings and inspect constraints explicitly; a prompt is not a guarantee.',
      flow: [['Condition', 'Represent the instruction as context or conditioning features.'], ['Iterate', 'Append text tokens or progressively update a noisy image representation.'], ['Review', 'Check facts and format for text; check composition and artifacts for images.']],
      task: 'Model one simplified denoising update: interpolate between equal-length current and target lists as current + strength * (target - current). Inputs use strength in [0, 1].',
      signature: 'denoise_step(current, target, strength)',
      solution: '    return [value + strength * (goal - value) for value, goal in zip(current, target)]',
      tests: ['denoise_step([0, 4], [8, 0], 0.25) == [2, 3]', 'denoise_step([3], [7], 0) == [3] and denoise_step([3], [7], 1) == [7]', 'denoise_step([], [], 0.5) == []'],
      questions: [
        ['What does an autoregressive text model append at each step?', ['A token', 'A full image', 'A training batch'], 0, 'Each predicted token conditions future predictions.'],
        ['What typically starts latent diffusion inference?', ['An exact target pixel array', 'A noisy latent', 'A finished caption image'], 1, 'Reverse steps refine a noise-initialized representation.'],
        ['What does conditioning typically do?', ['Proves every requirement is met', 'Replaces final review', 'Guides generation toward the instruction'], 2, 'Conditioning influences output but does not guarantee compliance.'],
        ['Is the lab interpolation a trained diffusion model?', ['No; it only illustrates an iterative update', 'Yes; it learns image features', 'Yes if it takes two steps'], 0, 'Real denoising learns predictions and uses a noise schedule.'],
        ['How should two image conditioning settings be compared?', ['Change the seed and size every time', 'Hold other settings fixed and compare criteria', 'Use file size as the quality score'], 1, 'Matched settings help isolate the effect of the change.'],
      ],
      final: [
        ['An image looks realistic but violates its layout requirements. What was insufficient?', ['The number of pixels', 'Checking realism without checking constraints', 'The text tokenizer'], 1, 'Visual quality and instruction adherence require separate checks.'],
        ['Which representation is decoded into pixels in a latent diffusion pipeline?', ['The final denoised latent', 'The source token IDs directly', 'The first random seed alone'], 0, 'A decoder maps the learned latent representation to image space.'],
      ],
    },
    {
      title: 'Audio & Video Generation Concepts',
      skill: 'temporal-media',
      scenario: 'Captions should align with speech, and adjacent frames should not jump. A single correct transcript or attractive frame does not prove timing is right.',
      theory: 'Speech-to-text (STT) transcribes speech; text-to-speech (TTS) synthesizes it and must handle pronunciation and prosody. Assess STT with word error rate, using substitutions, deletions and insertions over reference words; WER can exceed 100%. Temporal video models condition across frame sequences to improve motion and identity consistency. This lesson inspects timing metadata only and generates no media.',
      flow: [['Time-stamped signals', 'Represent audio segments and frames with a shared time base.'], ['Track changes', 'Compare text to a transcript reference and check continuity across frames.'], ['Verify alignment', 'Inspect gaps, overlaps, and audio-to-frame timing.']],
      task: 'Given ordered (start, end) pairs in seconds, return positive gaps between consecutive segments. Ignore adjacency and overlaps.',
      signature: 'segment_gaps(segments)',
      solution: '    return [right[0] - left[1] for left, right in zip(segments, segments[1:]) if right[0] > left[1]]',
      tests: ['segment_gaps([(0, 2), (3, 5), (7, 8)]) == [1, 2]', 'segment_gaps([(0, 3), (2, 4), (4, 5)]) == []', 'segment_gaps([]) == [] and segment_gaps([(0, 1)]) == []'],
      questions: [
        ['What is the output of STT?', ['Text representing speech', 'New synthesized speech', 'A still image'], 0, 'STT transcribes audio to text.'],
        ['Which audio quality dimension includes stress and intonation?', ['Vocabulary size', 'Prosody', 'Bit depth alone'], 1, 'Prosody describes patterns of rhythm, stress, and pitch.'],
        ['What is the WER denominator?', ['Audio length', 'Predicted word count', 'Reference word count'], 2, 'WER normalizes edit count by the reference length.'],
        ['Why inspect more than one frame?', ['Temporal artifacts appear across frames', 'The color palette is encoded only in the last frame', 'One frame contains all motion'], 0, 'Frame-by-frame quality does not establish continuity.'],
        ['Two segments meet at 2 seconds. Is there a positive gap?', ['Yes, 2 seconds', 'No', 'Only if both contain sound'], 1, 'Equal boundary timestamps leave no positive gap.'],
      ],
      final: [
        ['A 10-word reference has 12 insertion errors and no other errors. What is WER?', ['120%', '12%', '100% by definition'], 0, '12 / 10 = 1.2, or 120%.'],
        ['A frame is sharp but its subject changes appearance between frames. What should you evaluate?', ['Speech pronunciation', 'Temporal consistency', 'JSON schema compliance'], 1, 'Coherence across time matters independently of sharpness.'],
      ],
    },
    {
      title: 'Multimodal AI Architectures',
      skill: 'multimodal-grounding',
      scenario: 'A support ticket contains a serial label photo and a voice note. Each source may answer a different part of the request.',
      theory: 'Modality encoders turn images, audio, or text into features. Systems may align these in a shared space or pass them through cross-attention; others use tools that convert media to OCR or transcripts before a text model reads it. OCR can lose layout and STT can miss speech. Keep provenance, handle missing inputs explicitly, and verify conflicts against the original where possible.',
      flow: [['Encode or extract', 'Use modality-specific encoders or text extraction.'], ['Fuse', 'Combine features or extracted data while retaining source identity.'], ['Verify', 'Surface missing and conflicting evidence rather than guessing.']],
      task: 'Merge two string observations: return the matching value, the only nonempty value, or None for conflict or absent evidence. Empty strings represent missing observations.',
      signature: 'reconcile(photo, transcript)',
      solution: '    if photo and transcript and photo != transcript:\n        return None\n    return photo or transcript or None',
      tests: ['reconcile("A7", "A7") == "A7"', 'reconcile("A7", "A9") is None', 'reconcile("", "A7") == "A7" and reconcile("A7", "") == "A7" and reconcile("", "") is None'],
      questions: [
        ['What does an image encoder produce?', ['An audio waveform', 'A numeric feature representation', 'A guaranteed human caption'], 1, 'The encoder produces features a downstream model can use.'],
        ['What does OCR extract?', ['Written text from images', 'Spoken text from audio', 'The truthfulness of a claim'], 0, 'OCR reads visual text.'],
        ['What might OCR lose?', ['A Python package lockfile', 'The audio sample rate', 'Layout relationships'], 2, 'Plain extracted text may not preserve spatial structure.'],
        ['Two modalities disagree on an identifier. What is a defensible response?', ['Flag the conflict and ask for review', 'Choose the longest value', 'Erase source information'], 0, 'Provenance supports verification of the conflicting observations.'],
        ['Why keep source identifiers?', ['To raise the sampling temperature', 'To trace observations back to their origin', 'To avoid representing uncertainty'], 1, 'Source identity helps readers inspect the underlying evidence.'],
      ],
      final: [
        ['The answer depends on whether a label is above or below a button. What should the pipeline preserve?', ['Only a bag of recognized words', 'Spatial features or OCR coordinates', 'Only the transcript'], 1, 'The layout relationship is essential evidence.'],
      ],
    },
  ],
};
