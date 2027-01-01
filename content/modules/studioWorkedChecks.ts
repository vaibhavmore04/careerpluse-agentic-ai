/** One original worked check per published mission, indexed by mission order. */
const checks: Record<number, readonly string[]> = {
  1: [
    'An ID format rule rejects every nine-digit ID the same way. A fraud classifier can instead assign two valid IDs different risk scores using patterns learned from examples. A multilayer neural classifier is both deep learning and machine learning.',
    'A sentiment classifier answers "Which label fits this review?" A text generator drafts a new review response. Some probabilistic generative classifiers do predict labels, so compare how a model represents or produces data, not just the visible output.',
    'If a toy model accepts 100 tokens and reserves 25 for its answer, the instructions, history and question must fit in 75 together. Lower temperature concentrates sampling probability; it does not verify the answer.',
    'A screenshot can show a damaged cable while a transcript says it was replaced. Keep both inputs with timestamps; the apparent contradiction may disappear if the image predates the repair.',
    'A lookup tool returns "not found." An agent records that result, tries a permitted alternative only within its budget, then stops. Repeating the same lookup indefinitely is not autonomous problem-solving.',
    'For a policy assistant, start with retrieval plus a cited response if the work ends at answering a question. Add a controlled workflow only if the product also needs approval or a case update.',
  ],
  2: [
    'Parse an imported count as a number before adding it. In Python, adding strings "2" and "3" gives "23"; adding the integer values gives 5.',
    'Three waiting requests can overlap with asynchronous I/O, but a CPU-heavy loop can still block the event loop. An object can hold the configuration; asynchronous execution is a separate concern.',
    'For an API response containing an empty list, return "no results" rather than treating the first row as guaranteed. Handle HTTP errors separately from valid but empty responses.',
  ],
  3: [
    'Split support tickets by customer before evaluation if near-duplicate tickets from one customer would otherwise appear in both splits. A random row split can overstate performance.',
    'Ask for a JSON object with a defined status and evidence field. Test the structure and the evidence separately: valid JSON does not make a claim true.',
    'Run the same question with a relevant passage and with no relevant passage. The second run should abstain; a prompt that always produces an answer is not reliably grounded.',
  ],
  4: [
    'A tokenizer can represent an uncommon word as several pieces. Measure the exact text with the deployed tokenizer rather than budgeting one token per word.',
    'In greedy decoding the model takes the highest-scoring next token. Sampling can choose a different token; either method can produce an incorrect claim.',
    'Quantization changes numerical precision to save resources. Fine-tuning changes learned behavior. Compare quality, memory and latency separately before deciding whether to combine them.',
  ],
  5: [
    'Evaluate a generated caption against the details visible in the image, not just wording fluency. A plausible description that adds a nonexistent object is still wrong.',
    'A short audio clip has dependencies across time; stitching individually plausible chunks can break rhythm or continuity. Check the join as well as each chunk.',
    'If an image answer is wrong despite a correct transcript, inspect the visual processing and fusion stages before replacing the final decoder.',
  ],
  6: [
    'If two SDKs report rate limits differently, map both to one application-level result while retaining diagnostic details. Callers should not guess from provider error strings.',
    'A sentiment pipeline bundles preprocessing, model inference and postprocessing. Confirm its label mapping before interpreting the highest score as positive.',
    'Separate document indexing from query-time retrieval. Adding a chain or library does not make stale indexed documents current.',
  ],
  7: [
    'Cosine similarity compares vector directions. For normalized vectors their dot product gives the same score, but the score is not a probability that the documents agree.',
    'Measure approximate search recall against exact nearest neighbors on a sample. A faster index is useful only if it still returns enough of the relevant results.',
    'For a rare product code, keyword search may recover an exact match missed by semantic search. Combine rankings, then check whether the cited passage actually answers the question.',
  ],
  8: [
    'An agent may need a second search after getting an ambiguous result. Record what changed after each step and stop once the needed evidence is found or the step budget runs out.',
    'A JSON field can be a correctly typed account ID that the current user is not allowed to access. Schema validation and authorization solve different problems.',
    'Save the completed step and its output before resuming a workflow. Restarting from scratch can repeat an external action already performed.',
  ],
  9: [
    'Give research and review agents distinct responsibilities and a defined handoff. If both can publish without review, adding a second agent has not added an approval control.',
    'A team can stop when the reviewer produces an accepted result or after a turn limit. An unrestricted dialogue does not guarantee convergence.',
    'Checkpoint before a human approval step so a pause does not erase state. Replaying from a checkpoint still requires care around actions with side effects.',
  ],
  10: [
    'If a create request times out, do not assume it failed. Reconcile it through the service contract before deciding whether to retry.',
    'Store the URL and the exact claim supported by each retrieved passage. A page that shares a keyword but makes a different claim is not evidence.',
    'For a spreadsheet automation, allow only the intended workspace and test with a temporary file. A successful dry run should not change the original.',
  ],
  11: [
    'If two reports disagree on a count, compare their date ranges and definitions before picking a value. Record the disagreement when it cannot be resolved.',
    'Log the filter and grouping columns used before calculating a total. A reviewer needs both the result and the transformation that produced it.',
    'A drafted customer announcement can be factually correct but still require approval. Keep drafting and publication as separate workflow states.',
  ],
  12: [
    'A rerun should read the existing conversation state rather than reinitialize it. Also handle a new session with no stored turns.',
    'Validate the request before streaming begins. Once output has started, use a documented stream event for an interrupted response rather than pretending no response was sent.',
    'If a user starts a new request before an older stream ends, associate each fragment with its original turn so old text cannot attach to the new message.',
  ],
  13: [
    'A deadline spanning two pages should carry both page references when needed. A citation to a section title alone may not prove the actual deadline.',
    'Exclude documents the requester cannot read before returning an answer. A strong retrieval score never grants access.',
    'A hypothetical answer can help retrieve evidence but might contain invented terms. Rank real passages and never cite the generated query as evidence.',
  ],
  14: [
    'Near-identical examples in training and validation can hide poor generalization. Split by document or customer when examples are related.',
    'A low-rank adapter changes a smaller set of trainable parameters than full fine-tuning. Check whether the smaller update is sufficient for the target domain.',
    'QLoRA can lower memory needs by quantizing the base model during adapter training. Retest quality and peak memory under your deployment configuration.',
  ],
  15: [
    'If OCR reads an invoice total but mixes table columns, text confidence alone cannot repair the row association. Retain the bounding boxes or table structure.',
    'An answer about a spoken phrase should include the timestamp range. For a video, check whether the audio and frame evidence refer to the same event.',
    'Route a text-only request away from the vision stage. When both are required, preserve separate provenance so the final response can explain which input supported a claim.',
  ],
  16: [
    'Test an answerable question and one for which approved evidence is absent. A useful guardrail permits the first and abstains on the second.',
    'An unchanged average score can conceal worse results for a subgroup. Compare subgroup results and show sample sizes; avoid drawing broad conclusions from tiny samples.',
    'Replace customer identifiers in review logs when they are not needed. Also check free-text fields, which may contain identifiers outside the structured schema.',
  ],
  17: [
    'Record the model version, configuration and dataset revision with each score. A score without those identifiers cannot reliably reproduce a run.',
    'A candidate that passes a smoke test can still fail the quality gate. Keep the baseline deployable and block promotion if a required threshold fails.',
    'Separate input drift from quality degradation: a changing input distribution is a signal to investigate, not proof that accuracy dropped.',
  ],
  18: [
    'A Docker image contains filesystem layers and defaults; a container is a running instance with runtime settings. Avoid baking environment-specific configuration into the image.',
    'Run a cold-start test separately from a warm request test. Average latency can hide a problem that only appears after an idle period.',
    'Estimate per-task cost from model and infrastructure usage, then load-test. A cheaper task can be more expensive overall if it triggers repeated retries.',
  ],
  19: [
    'Rate answer relevance separately from factual support. An answer can address the question directly while failing to cite evidence for a key claim.',
    'Read nested spans in the context of their parents. Concurrent spans may overlap, so adding all span durations need not equal request time.',
    'Inspect tail latency alongside request volume and error rate. A percentile from a tiny traffic sample is not a stable alert by itself.',
  ],
  20: [
    'Map an external contact ID to a stable internal record before updating it. Two contacts with the same display name are not necessarily duplicates.',
    'Deliver the same event twice in a test and check that only one update exists. An HTTP success response alone does not prove that deduplication worked.',
    'Apply changes in the intended transaction and test a mid-operation error. The visible state should remain consistent after a partial failure.',
  ],
  21: [
    'An empty invoice date should return a missing value and the page location, not a plausible date guessed from neighboring documents.',
    'Compare summary totals with the source rows and mark any mismatched reporting period. A neat narrative cannot reconcile inconsistent figures.',
    'An email saying "someone should follow up" has no confirmed owner. Mark the action unassigned rather than inventing a person.',
  ],
  22: [
    'A finance or healthcare assistant can organize records for review, but that does not authorize it to make consequential decisions.',
    'Compare a draft rubric comment with an automated eligibility decision. The first supports a reviewer; the second needs explicit authority and oversight.',
    'A support answer should cite the active policy. If a marketing claim is not supported by evidence, send it for verification instead of publishing it.',
  ],
  23: [
    'Validate a mapped timestamp before writing a ticket. A visual node can succeed technically while passing an incorrectly formatted field downstream.',
    'Run the same held-out examples before and after changing a Flowise graph. A visual wiring change can alter behavior even when each node still runs.',
    'Trigger a retry in a test environment and verify that it does not create a second record. Route validation failures separately from transient failures.',
  ],
  24: [
    'Set the step budget before an agent starts a plan. For a task with an explicit dependency, do not permit an execution step before the prerequisite succeeds.',
    'Give the critic a measurable criterion, such as missing citations, and stop at the revision limit. More iterations do not guarantee improvement.',
    'Separate a session preference from durable memory. A durable entry needs a permitted scope and a way to expire or remove it.',
  ],
  25: [
    'Model "Team owns Policy" as a relationship and keep the source for that assertion. A shared word in two records does not establish an edge.',
    'Limit graph traversal by relationship type and depth. An unbounded neighborhood can introduce irrelevant records and hide the evidential path.',
    'Let a deterministic rule check a proposed result against known facts. When facts are missing, return unknown instead of assuming the proposal is false.',
  ],
  26: [
    'Treat a model tool request as a proposal. Independently check the current user role, requested operation and record scope before any update.',
    'Test that a learner in one tenant sees only their own documents, even when another tenant has a document with an identical title.',
    'Link a release approval to its evaluation and artifact version. A generic approval message is not enough to establish which change was reviewed.',
  ],
  27: [
    'A partial transcript can change as new audio arrives. Wait for the configured turn boundary before treating it as the final user request.',
    'Measure capture, transport and inference separately. A faster connection does not fix a model that takes too long to produce its first result.',
    'When a caller interrupts, cancel generation and clear queued playback. Stopping only the model can leave outdated audio playing.',
  ],
  28: [
    'Compare the time it takes users to complete one real task with and without the prototype. Positive comments are not a substitute for the task measure.',
    'Set the maximum acceptable per-task cost before launching a pilot, and include retries or review time in the estimate.',
    'Group repeated failures by cause before tuning prompts. A missing data connection and a poor explanation usually need different fixes.',
  ],
  29: [
    'Write a testable acceptance criterion before building: a supported answer cites the expected page; an unsupported question returns an explicit abstention.',
    'Record which documents the pipeline retrieved and which it cited. Debug missing evidence at retrieval before changing the generation prompt.',
    'Practice rollback in a staging environment. A release handoff should tell the next owner how to verify recovery, not just how to redeploy.',
  ],
  30: [
    'Include a reproducible demo and a test result in the case study. Explain your role and avoid claiming deployment impact if the work was only a prototype.',
    'For a resume statement, name the action, artifact and measured result. State the test conditions when a number would otherwise be misleading.',
    'In a design interview, state the constraints first, compare two approaches, and explain one failure test. A framework list is not a design argument.',
  ],
};

export function getStudioWorkedCheck(moduleId: string, order: number) {
  return checks[Number(moduleId.split('-')[1])]?.[order - 1];
}
