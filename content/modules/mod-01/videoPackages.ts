import type { VideoProductionPackage } from '../../schemas/curriculum';

export const MOD_01_VIDEO_PACKAGES: Record<string, VideoProductionPackage> = {
  'vid-pkg-01-01': {
    id: 'vid-pkg-01-01',
    lessonId: 'les-01-01',
    videoTitle: 'AI, Machine Learning & Deep Learning — From Everyday Apps to Neural Nets',
    objectives: [
      'Explain AI, ML, and Deep Learning using everyday Indian consumer examples (UPI fraud checks, Maps, photo tagging).',
      'Clarify why Deep Learning works on both structured tables and unstructured media.',
    ],
    suggestedDuration: '6 minutes 30 seconds',
    productionStatus: 'script_and_storyboard_ready',
    narrationScript:
      'Have you ever noticed how Google Maps reroutes around traffic, Gmail blocks spam, and UPI flags risky payments? People call all of it AI—but under the hood, engineers choose between three distinct tiers.\n\nFirst, Rule-Based AI follows exact human-written rules, like rejecting a 9-digit phone number. Second, Machine Learning learns patterns from past examples instead of hardcoded rules—great for predicting house prices or loan risk from spreadsheet columns. Third, Deep Learning stacks many neural network layers so computers can learn complex patterns across both structured tables and unstructured images, audio, and text.\n\nRemember: smarter engineering means picking the simplest tier that solves the job reliably.',
    storyboardScenes: [
      {
        sceneNumber: 1,
        timeRange: '00:00–01:15',
        visualInstructions: 'Split-screen UI showing Gmail Spam folder, Maps traffic route, and UPI OTP alert.',
        animationRequirements: 'Slide-in callout badges highlighting each everyday example.',
        onScreenText: 'Everything is called AI — how do engineers actually build it?',
        narrationCue: 'Have you ever noticed how Google Maps reroutes around traffic...',
      },
      {
        sceneNumber: 2,
        timeRange: '01:15–03:30',
        visualInstructions: 'Animated concentric rings expanding from Rule-Based AI -> ML -> Deep Learning.',
        animationRequirements: 'Smooth radial scale-up with clickable-style label reveals.',
        onScreenText: 'AI (Umbrella) ⊃ Machine Learning (Learns from Data) ⊃ Deep Learning (Multi-Layer Neural Nets)',
        narrationCue: 'First, Rule-Based AI follows exact human-written rules...',
      },
      {
        sceneNumber: 3,
        timeRange: '03:30–06:30',
        visualInstructions: 'Comparison table comparing Latency, Data Needed, and Structured vs. Unstructured fit.',
        animationRequirements: 'Row-by-row highlight matching narrator voice.',
        onScreenText: 'Deep Learning works on BOTH structured & unstructured data.',
        narrationCue: 'Remember: smarter engineering means picking the simplest tier...',
      },
    ],
    captionScriptVtt: `WEBVTT

00:00:00.000 --> 00:00:06.000
Have you ever noticed how Maps reroutes around traffic and Gmail blocks spam?

00:00:06.000 --> 00:00:14.000
Under the hood, AI engineers choose between Rule-Based Software, Machine Learning, and Deep Learning.`,
    technicalReviewChecklist: [
      'Confirm Deep Learning is NOT described as unstructured-only.',
      'Confirm Generative AI is not falsely restricted exclusively to Deep Learning.',
      'Confirm regex examples note format-checking only, not 100% existence accuracy.',
    ],
  },
  'vid-pkg-01-02': {
    id: 'vid-pkg-01-02',
    lessonId: 'les-01-02',
    videoTitle: 'Judge vs. Creator: Discriminative AI and Generative AI Explained',
    objectives: [
      'Contrast classification/scoring (Discriminative) with content creation (Generative).',
      'Show how production apps pair discriminative guardrails around generative LLMs.',
    ],
    suggestedDuration: '5 minutes 45 seconds',
    productionStatus: 'script_and_storyboard_ready',
    narrationScript:
      'Think of a cricket umpire versus a sports journalist. The umpire inspects a delivery and outputs a strict decision: Out or Not Out. That is Discriminative AI—classifying or scoring existing data.\n\nThe journalist watches the match and writes a brand-new summary article. That is Generative AI—synthesizing fresh text, images, audio, or code.\n\nIn production apps, you rarely pick just one: a fast discriminative classifier filters spam and unsafe messages before a generative LLM drafts the customer reply.',
    storyboardScenes: [
      {
        sceneNumber: 1,
        timeRange: '00:00–02:00',
        visualInstructions: 'Side-by-side character card: Umpire (Labels) vs. Journalist (New Story).',
        animationRequirements: 'Flip-card animation contrasting Input -> Label vs. Prompt -> New Content.',
        onScreenText: 'Discriminative = Judge P(y|x) | Generative = Creator',
        narrationCue: 'Think of a cricket umpire versus a sports journalist...',
      },
      {
        sceneNumber: 2,
        timeRange: '02:00–05:45',
        visualInstructions: 'Pipeline flowchart: Message -> Safety Classifier -> LLM -> Reply.',
        animationRequirements: 'Animated packet moving through guardrail gate.',
        onScreenText: 'Hybrid Architecture: Fast Discriminative Guardrails + Generative Core',
        narrationCue: 'In production apps, you rarely pick just one...',
      },
    ],
    captionScriptVtt: `WEBVTT

00:00:00.000 --> 00:00:07.000
Discriminative AI acts like an umpire classifying existing inputs into labels or scores.

00:00:07.000 --> 00:00:14.000
Generative AI acts like a writer synthesizing new text, images, audio, or code.`,
    technicalReviewChecklist: [
      'Verify P(y|x) vs. generative sampling explanation is beginner-accessible.',
      'Verify classic non-DL generative models (e.g. Markov chains) are acknowledged.',
    ],
  },
  'vid-pkg-01-03': {
    id: 'vid-pkg-01-03',
    lessonId: 'les-01-03',
    videoTitle: 'How Large Language Models Read Tokens and Predict the Next Word',
    objectives: [
      'Demystify subword tokenization, context windows, temperature, and hallucinations.',
    ],
    suggestedDuration: '7 minutes 00 seconds',
    productionStatus: 'script_and_storyboard_ready',
    narrationScript:
      'When you type a prompt into ChatGPT or Gemini, the model does not read whole sentences at once like a human. First, a Tokenizer breaks your words into numbered chunks called tokens. Second, Transformer attention layers weigh how every token relates to every other token inside the model’s Context Window—its short-term working memory.\n\nFinally, the model predicts probabilities for the next token, picks one based on Temperature, and repeats until done. Because it predicts plausible text rather than querying a verified database, it can occasionally invent false facts—known as hallucinations.',
    storyboardScenes: [
      {
        sceneNumber: 1,
        timeRange: '00:00–02:30',
        visualInstructions: 'Text string splitting into colored token chips with IDs.',
        animationRequirements: 'Character-to-chip split animation for English and Marathi words.',
        onScreenText: '1 Token ≈ 3–4 English characters (varies by language)',
        narrationCue: 'First, a Tokenizer breaks your words into numbered chunks...',
      },
      {
        sceneNumber: 2,
        timeRange: '02:30–07:00',
        visualInstructions: 'Bar chart of next-token probabilities shifting as Temperature slider moves.',
        animationRequirements: 'Smooth probability bar morph from 0.0 to 1.0 temperature.',
        onScreenText: 'Context Window = Input Tokens + Output Tokens',
        narrationCue: 'Finally, the model predicts probabilities for the next token...',
      },
    ],
    captionScriptVtt: `WEBVTT

00:00:00.000 --> 00:00:08.000
LLMs break text into subword tokens and predict one token at a time inside a fixed context window.`,
    technicalReviewChecklist: [
      'Verify context window includes BOTH input prompt and generated output tokens.',
      'Verify token count (~4 chars/token) is explicitly called an approximation.',
    ],
  },
  'vid-pkg-01-04': {
    id: 'vid-pkg-01-04',
    lessonId: 'les-01-04',
    videoTitle: 'Multimodal AI: Text, Images, Voice & Video Working Together',
    objectives: [
      'Explain Diffusion for images, STT/TTS for voice, and Vision-Language Models for documents.',
    ],
    suggestedDuration: '6 minutes 15 seconds',
    productionStatus: 'script_and_storyboard_ready',
    narrationScript:
      'Real customers rarely send clean typed paragraphs—they share screenshots of errors, scanned bills, and voice notes in Hinglish or Marathi. Multimodal AI lets systems understand and generate across text, images, audio, and video.\n\nImages are often synthesized via Diffusion—gradually sculpting clear pictures out of random noise. Voice assistants combine Speech-to-Text, an LLM brain, and Text-to-Speech. And Vision-Language Models read both visual layout and text inside charts or invoices.',
    storyboardScenes: [
      {
        sceneNumber: 1,
        timeRange: '00:00–03:00',
        visualInstructions: '4-quadrant showcase: Text, Diffusion Image denoising, Audio waveform, Video frames.',
        animationRequirements: 'Progressive denoising reveal on a sample illustration.',
        onScreenText: 'Text • Image (Diffusion) • Audio (STT/TTS) • Video',
        narrationCue: 'Multimodal AI lets systems understand and generate across...',
      },
      {
        sceneNumber: 2,
        timeRange: '03:00–06:15',
        visualInstructions: 'Invoice screenshot parsed by a VLM into clean JSON line items.',
        animationRequirements: 'Bounding-box highlight around invoice table rows.',
        onScreenText: 'VLMs preserve visual layout where plain OCR loses structure',
        narrationCue: 'And Vision-Language Models read both visual layout and text...',
      },
    ],
    captionScriptVtt: `WEBVTT

00:00:00.000 --> 00:00:08.000
Multimodal AI connects text, vision, speech, and video inside unified workflows.`,
    technicalReviewChecklist: [
      'Verify chained STT->LLM->TTS vs native audio-in/out latency trade-off is clear.',
    ],
  },
  'vid-pkg-01-05': {
    id: 'vid-pkg-01-05',
    lessonId: 'les-01-05',
    videoTitle: 'Inside an AI Agent: Perception, Planning, Tools & Memory',
    objectives: [
      'Show how an AI Agent extends a passive chatbot using a bounded Think-Act-Observe loop.',
    ],
    suggestedDuration: '7 minutes 15 seconds',
    productionStatus: 'script_and_storyboard_ready',
    narrationScript:
      'A regular chatbot is like a smart advisor locked in a room with no phone or computer—it can explain how to check an order refund, but it cannot actually look up the order.\n\nAn AI Agent gives that LLM brain safe Tools, working Memory, and a Think-Act-Observe control loop. At each step, the agent decides which tool to call, observes the real result, and repeats until done—always protected by a max_steps limit and human confirmation for high-risk actions.',
    storyboardScenes: [
      {
        sceneNumber: 1,
        timeRange: '00:00–02:30',
        visualInstructions: 'Chatbot in glass box vs. Agent connected to Search, Database, and Calendar icons.',
        animationRequirements: 'Draw animated tool connectors lighting up sequentially.',
        onScreenText: 'Chatbot = Text In/Out | AI Agent = Goal + Brain + Tools + Memory',
        narrationCue: 'A regular chatbot is like a smart advisor locked in a room...',
      },
      {
        sceneNumber: 2,
        timeRange: '02:30–07:15',
        visualInstructions: 'Circular ReAct loop with step counter `step 1/5`, `step 2/5` and guardrail gate.',
        animationRequirements: 'Looping pulse with emergency stop gate at `max_steps`.',
        onScreenText: 'Always enforce max_steps & approval gates for write actions',
        narrationCue: 'At each step, the agent decides which tool to call...',
      },
    ],
    captionScriptVtt: `WEBVTT

00:00:00.000 --> 00:00:08.000
An AI Agent turns a passive LLM into a goal-directed system using tools, memory, and bounded loops.`,
    technicalReviewChecklist: [
      'Verify ReAct (Thought -> Action -> Observation) and max_steps safety are clearly explained.',
    ],
  },
  'vid-pkg-01-06': {
    id: 'vid-pkg-01-06',
    lessonId: 'les-01-06',
    videoTitle: 'The Simplicity Ladder: Rules vs. Prompt vs. RAG vs. AI Agent',
    objectives: [
      'Teach beginners how senior engineers choose the simplest, cheapest reliable architecture.',
    ],
    suggestedDuration: '6 minutes 00 seconds',
    productionStatus: 'script_and_storyboard_ready',
    narrationScript:
      'Here is the secret separating junior hype from senior AI engineering: never use a multi-agent system when five lines of regular code will do.\n\nClimb the Simplicity Ladder one rung at a time: use Deterministic Code for exact math and rules; use a Direct LLM Prompt for summarizing or drafting; add RAG when answers must cite private documents; and reach for an AI Agent only when dynamic multi-step planning and external tools are truly needed.',
    storyboardScenes: [
      {
        sceneNumber: 1,
        timeRange: '00:00–03:30',
        visualInstructions: '4-step ascending ladder showing Latency, Cost, and Reliability per rung.',
        animationRequirements: 'Step-by-step highlight from Rung 1 (Code) to Rung 4 (Agent).',
        onScreenText: '1. Code -> 2. Prompt -> 3. RAG -> 4. AI Agent',
        narrationCue: 'Climb the Simplicity Ladder one rung at a time...',
      },
      {
        sceneNumber: 2,
        timeRange: '03:30–06:00',
        visualInstructions: 'Campus Placement Assistant split across Code (CGPA), RAG (PDFs), and Agent (Calendar).',
        animationRequirements: 'Connect each sub-task to its optimal rung.',
        onScreenText: 'Real products combine simple deterministic checks + RAG + targeted tools',
        narrationCue: 'Use Deterministic Code for exact math and rules...',
      },
    ],
    captionScriptVtt: `WEBVTT

00:00:00.000 --> 00:00:08.000
Always choose the simplest AI architecture that meets accuracy, latency, and cost requirements.`,
    technicalReviewChecklist: [
      'Verify clear comparison of latency, cost, and failure modes across all 4 tiers.',
    ],
  },
};
