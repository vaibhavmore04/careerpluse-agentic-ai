import type { Lesson } from '../../schemas/curriculum';

export const LESSONS_PART_2: Lesson[] = [
  {
    id: 'les-01-04',
    moduleId: 'mod-01',
    chapterId: 'ch-01-02',
    order: 4,
    title: 'Multimodal Generation Overview',
    estimatedMinutes: 35,
    status: 'published',
    version: '1.1.0',
    objectives: [
      'Explain how Generative AI spans Text, Image (Diffusion), Audio (STT/TTS), and Video.',
      'Compare Vision-Language Models (VLMs) with plain text-only OCR.',
      'Understand latency and cost trade-offs across modalities.',
    ],
    prerequisites: ['Lesson 01.3: Introduction to Large Language Models'],
    skillTags: ['multimodal-ai', 'generative-ai'],
    summary:
      'Multimodal AI enables models to process and generate across text, images, audio, and video. Vision-Language Models preserve visual layout on scanned documents, while Speech-to-Text and Text-to-Speech power conversational voice interfaces.',
    keyTakeaways: [
      'Real-world inputs often arrive as screenshots, scanned bills, and voice notes—not clean text.',
      'Diffusion models generate images by gradually denoising random noise guided by text.',
      'Chaining STT -> LLM -> TTS adds latency per hop; streaming reduces perceived wait time.',
    ],
    glossary: [
      {
        term: 'Multimodal AI',
        simpleDefinition: 'AI that understands or creates more than one media type (text, image, audio, video).',
        everydayExample: 'Uploading a photo of fridge ingredients and asking for a recipe.',
      },
      {
        term: 'Vision-Language Model (VLM)',
        simpleDefinition: 'A model that accepts both images and text prompts to reason visually.',
        everydayExample: 'Reading line items and totals directly from a photographed receipt.',
      },
      {
        term: 'STT & TTS',
        simpleDefinition: 'Speech-to-Text (audio -> words) and Text-to-Speech (words -> spoken voice).',
        everydayExample: 'Voice banking helpline transcribing your query and speaking the balance back.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Expecting plain OCR text extraction to preserve multi-column invoice tables accurately.',
        fix: 'Use layout-aware document parsers or VLMs so column alignments and checkboxes stay intact.',
      },
    ],
    interviewQuestions: [
      {
        question: 'Why does a chained STT -> LLM -> TTS pipeline feel slower than text chat?',
        answer:
          'Each model adds serialization and inference time; engineers reduce delay using streaming STT, fast small LLMs, and streaming TTS.',
      },
    ],
    stages: {
      discover: [
        {
          id: 'b-01-04-disc',
          type: 'text',
          title: 'When Users Send Screenshots and Voice Notes',
          markdown:
            'Think about how people actually ask for help on WhatsApp or support desks: they take a photo of a broken device screen, snap a bill, or send a 6-second voice note.\n\n**Multimodal AI** equips your applications to see, hear, speak, and reason across formats.',
          bilingualNote: {
            hinglish:
              'Users hamesha clean text type nahi karte—kabhi screenshot bhejte hain, kabhi scanned bill, kabhi voice note. Multimodal AI text, image, audio aur video sab par kaam karta hai.',
            marathi:
              'वापरकर्ते नेहमीच मजकूर टाइप करत नाहीत—ते स्क्रीनशॉट, बिल फोटो किंवा ऑडिओ मेसेज पाठवतात. Multimodal AI या सर्व प्रकारांवर काम करू शकते.',
          },
        },
      ],
      watch: [
        {
          id: 'b-01-04-vid',
          type: 'video',
          title: 'Gemini AI MultiModal Model Course',
          provenance: 'curated_external',
          provider: 'youtube',
          youtubeId: 'vXjOywyMBN8',
          sourceOrg: 'freeCodeCamp.org',
          sourceUrl: 'https://www.youtube.com/watch?v=vXjOywyMBN8',
          durationLabel: 'Full Course Overview',
          summary:
            'Verified freeCodeCamp.org tutorial demonstrating multimodal reasoning across text, images, and visual prompts.',
          keyTopics: [
            { label: 'Image + Text Prompts', description: 'Passing screenshots and diagrams alongside questions.' },
            { label: 'Practical Multimodal Apps', description: 'Understanding visual inputs in real developer workflows.' },
          ],
          productionPackageId: 'vid-pkg-01-04',
        },
      ],
      understand: [
        {
          id: 'b-01-04-diag',
          type: 'diagram',
          title: 'The Four Generative Modalities',
          caption: 'Modern AI combines specialized or unified models across text, image, audio, and video.',
          engine: 'mermaid',
          mermaidCode: `flowchart TB
    MM["Multimodal AI"]
    MM --> T["Text & Code<br/>(Transformer LLMs)"]
    MM --> I["Images<br/>(Diffusion & VLMs)"]
    MM --> A["Audio & Voice<br/>(STT + Neural TTS)"]
    MM --> V["Video<br/>(Temporal Frame Models)"]`,
        },
        {
          id: 'b-01-04-theory',
          type: 'text',
          title: 'Structured Study Guide: How Modalities Work',
          markdown:
            '### 1. What Is Multimodal AI?\nSystems that accept or generate combinations of **text, images, audio, and video**.\n\n### 2. How Each Modality Works Simply\n- **Image Generation (Diffusion):** Starts from random static noise and removes noise step by step to match your prompt.\n- **Audio (STT & TTS):** Speech-to-Text converts sound waves into text; Text-to-Speech turns replies into natural spoken audio.\n- **Vision-Language Models (VLMs):** Convert image patches into visual tokens so one model understands photos, diagrams, and scanned receipts.\n- **Video:** Extends image generation across sequential time frames so motion stays smooth.',
          advancedMarkdown:
            'VLMs typically pair a ViT (Vision Transformer) patch encoder with a projection adapter mapping visual patch embeddings into the LLM token embedding dimension.',
        },
      ],
      experiment: [
        {
          id: 'b-01-04-sim',
          type: 'interactive_simulation',
          title: 'Experiment: Multimodal Pipeline & Latency Explorer',
          simulationKind: 'multimodal_pipeline_explorer',
          instructions: 'Toggle Text, Image, Audio, and Video combinations to compare architecture choice and expected latency.',
          isIllustrativeSimulation: true,
        },
      ],
      build: [
        {
          id: 'b-01-04-lab',
          type: 'coding_exercise',
          labId: 'lab-01-04',
          title: 'Guided Lab 01.4: Multimodal Pipeline Router',
          summary: 'Write a clean Python router matching incoming media types to the right AI pipeline.',
          assessmentType: 'formative_practice',
        },
      ],
      evaluate: [
        {
          id: 'b-01-04-quiz',
          type: 'quiz',
          quizId: 'quiz-01-04',
          title: 'Concept & Debugging Quiz (5 Questions)',
          passThreshold: 70,
          assessmentType: 'practice_quiz',
        },
      ],
      apply: [
        {
          id: 'b-01-04-apply',
          type: 'project_task',
          title: 'Apply Scenario: Synthetic Rooftop Solar Technician Helper',
          scenario:
            'Fictional field technicians repair solar inverters on noisy rooftops while wearing gloves. They snap a photo of a blinking error code LED and ask a spoken question.',
          requirements: [
            'List the required input and output modalities.',
            'Explain why plain text chat alone would fail.',
          ],
          deliverablePrompt: 'Design the multimodal flow below:',
          checklist: [
            'Image input (VLM) reads the LED / label photo.',
            'Speech input (noise-robust STT) + Audio output (TTS) supports hands-free operation.',
          ],
          referenceSolution:
            'The assistant needs Image input (VLM to inspect the blinking LED and model sticker) + Audio input (noise-tolerant STT) + Audio output (TTS) so technicians keep both hands free on the rooftop.',
          alternativeApproaches: [
            'Provide short visual highlight cards on the phone screen alongside spoken audio when wind noise is extreme.',
          ],
        },
      ],
      reflect: [
        {
          id: 'b-01-04-fc',
          type: 'flashcard',
          cards: [
            { id: 'fc-01-04-1', front: 'What does a Vision-Language Model (VLM) add?', back: 'The ability to reason over images and text together inside one prompt.', skillTag: 'multimodal-ai' },
            { id: 'fc-01-04-2', front: 'How do Diffusion image generators create pictures?', back: 'By iteratively denoising random noise guided by text embeddings.', skillTag: 'multimodal-ai' },
            { id: 'fc-01-04-3', front: 'What is the standard chained voice assistant sequence?', back: 'STT (Speech to Text) -> LLM Reasoning -> TTS (Text to Speech).', skillTag: 'multimodal-ai' },
            { id: 'fc-01-04-4', front: 'Why do VLMs beat plain OCR on receipts?', back: 'They preserve spatial layout (tables, columns, checkboxes) alongside text.', skillTag: 'multimodal-ai' },
            { id: 'fc-01-04-5', front: 'What reduces latency in voice AI?', back: 'Streaming STT, fast smaller LLMs, and streaming TTS.', skillTag: 'multimodal-ai' },
          ],
        },
        {
          id: 'b-01-04-res',
          type: 'downloadable_resource',
          title: 'Lesson 01.4 Study Notes (PDF & Markdown)',
          description: 'Downloadable PDF covering Diffusion, VLMs, and STT/TTS voice pipelines.',
          format: 'pdf',
          downloadKey: 'mod-01-les-04-notes',
        },
      ],
    },
  },
  {
    id: 'les-01-05',
    moduleId: 'mod-01',
    chapterId: 'ch-01-03',
    order: 5,
    title: 'Introduction to AI Agents',
    estimatedMinutes: 45,
    status: 'published',
    version: '1.1.0',
    objectives: [
      'Contrast a passive single-turn chatbot with a goal-directed AI Agent.',
      'Trace the Think → Act (Tools) → Observe (Memory) loop step by step.',
      'Understand mandatory safety guards: `max_steps`, argument checks, and human confirmation.',
    ],
    prerequisites: ['Lesson 01.3: Introduction to Large Language Models'],
    skillTags: ['agent-loops', 'tool-use'],
    summary:
      'An AI Agent pairs an LLM reasoning core with callable Tools, working Memory, and an iterative control loop (ReAct). Bounded step limits (`max_steps`) and human-in-the-loop approvals keep autonomous actions safe.',
    keyTakeaways: [
      'A chatbot answers once from its prompt; an AI Agent plans, calls external tools, observes results, and iterates.',
      'The 4 core pillars are Brain (LLM), Tools (APIs/Search), Memory (Observations), and Guardrails (`max_steps`).',
      'Always store tool observations back into memory—otherwise the agent repeats the same tool call endlessly.',
    ],
    glossary: [
      {
        term: 'AI Agent',
        simpleDefinition: 'An AI system that uses an LLM to plan steps, call external tools, observe outcomes, and reach a goal.',
        everydayExample: 'An assistant that checks your order DB, verifies delivery date, and drafts a refund note.',
      },
      {
        term: 'ReAct Loop',
        simpleDefinition: 'Reason + Act + Observe cycle repeated until the task completes or step limit stops it.',
        everydayExample: 'Think ("I need order status") -> Call `get_order()` -> Observe result -> Reply.',
      },
      {
        term: 'max_steps Guard',
        simpleDefinition: 'A hard cap on how many loop iterations an agent can run for one task.',
        everydayExample: 'Stopping after 5 retries so a broken API never causes an infinite bill.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Giving an agent write/payment permissions without human approval or argument checks.',
        fix: 'Validate tool JSON strictly and require human confirmation for high-impact writes or money transfers.',
      },
    ],
    interviewQuestions: [
      {
        question: 'Walk through the ReAct loop and what happens if tool observations are not fed back.',
        answer:
          'In ReAct, the LLM outputs a Thought and Tool Action, the app runs the tool, and returns the Observation. If observations are missing, the model lacks state and loops repeatedly until `max_steps` halts it.',
      },
    ],
    stages: {
      discover: [
        {
          id: 'b-01-05-disc',
          type: 'text',
          title: 'From Talking About Work to Actually Doing It',
          markdown:
            'Ask a regular chatbot: *"Check whether order #4821 qualifies for a refund and email the summary."* A plain LLM cannot open your database or send an email—it can only guess.\n\n**An AI Agent** connects that LLM brain to **Tools**, **Memory**, and a **Control Loop** so it can look up real facts step by step.',
          bilingualNote: {
            hinglish:
              'Normal chatbot sirf text likh sakta hai; AI Agent ke paas Tools (DB, Search, API) aur Memory hoti hai jisse woh step-by-step kaam complete karta hai.',
            marathi:
              'साधा चॅटबॉट फक्त मजकूर लिहितो; AI Agent कडे Tools आणि Memory असते ज्यामुळे तो प्रत्यक्ष माहिती तपासून काम पूर्ण करू शकतो.',
          },
        },
      ],
      watch: [
        {
          id: 'b-01-05-vid',
          type: 'video',
          title: 'Step-by-Step AI Agent Tutorial: Build, Test, and Deploy with ADK',
          provenance: 'curated_external',
          provider: 'youtube',
          youtubeId: 'p0iMDGBMtrc',
          sourceOrg: 'Google Cloud',
          sourceUrl: 'https://www.youtube.com/watch?v=p0iMDGBMtrc',
          durationLabel: 'Walkthrough',
          summary:
            'Verified Google Cloud tutorial showing how an AI Agent uses tools, reasoning loops, and structured execution.',
          keyTopics: [
            { label: 'Tools & Function Calling', description: 'Connecting LLMs to real functions.' },
            { label: 'Agent Loop Testing', description: 'Verifying multi-step reasoning safely.' },
          ],
          productionPackageId: 'vid-pkg-01-05',
        },
      ],
      understand: [
        {
          id: 'b-01-05-diag',
          type: 'diagram',
          title: 'Interactive AI Agent Loop (Click Any Component)',
          caption: 'Explore how Goal, LLM Planner, Tools, and Memory interact in a bounded cycle.',
          engine: 'interactive_flow',
          nodes: [
            {
              id: 'goal',
              label: 'User Goal',
              role: 'Input',
              detail: 'Defines the objective and constraints (e.g., check eligibility within 5 steps).',
              x: 40,
              y: 110,
            },
            {
              id: 'brain',
              label: 'LLM Planner',
              role: 'Reasoning Core',
              detail: 'Reads goal + memory and chooses either a Tool Call or Final Answer.',
              x: 240,
              y: 110,
            },
            {
              id: 'tools',
              label: 'Tool Executor',
              role: 'External Actions',
              detail: 'Runs validated functions (Search, DB, Calculator) safely outside the LLM.',
              x: 450,
              y: 40,
            },
            {
              id: 'memory',
              label: 'Memory & Guardrails',
              role: 'Observation Log',
              detail: 'Stores tool outputs and tracks `step_count <= max_steps` to prevent infinite loops.',
              x: 450,
              y: 185,
            },
          ],
          edges: [
            { id: 'e1', source: 'goal', target: 'brain', label: 'Objective' },
            { id: 'e2', source: 'brain', target: 'tools', label: 'Tool Call' },
            { id: 'e3', source: 'tools', target: 'memory', label: 'Observation' },
            { id: 'e4', source: 'memory', target: 'brain', label: 'Updated State' },
          ],
        },
        {
          id: 'b-01-05-theory',
          type: 'text',
          title: 'Structured Study Guide: Inside an AI Agent',
          markdown:
            '### 1. Simple Definition\nAn **AI Agent** is a software system where an LLM iteratively plans actions, calls external tools, observes results in memory, and decides the next move until a goal finishes.\n\n### 2. The 4 Essential Components\n1. **Brain (LLM):** Interprets the goal and decides what information is missing.\n2. **Tools:** Typed functions (`lookup_order`, `search_web`) with strict input schemas.\n3. **Memory:** Tracks past observations so the agent does not repeat completed actions.\n4. **Guardrails:** `max_steps` limit + approval prompts before risky writes.',
          advancedMarkdown:
            'Modern agent runtimes represent agent state as an explicit directed graph or state machine (e.g., LangGraph) where each node updates typed state and conditional edges route to tool execution, reflection, or termination.',
        },
      ],
      experiment: [
        {
          id: 'b-01-05-sim',
          type: 'interactive_simulation',
          title: 'Experiment: ReAct Agent Loop & Missing-Memory Bug',
          simulationKind: 'agent_loop_stepper',
          instructions: 'Step through a healthy agent loop, then toggle the Missing Observation Bug to see why `max_steps` saves you.',
          isIllustrativeSimulation: true,
        },
      ],
      build: [
        {
          id: 'b-01-05-lab',
          type: 'coding_exercise',
          labId: 'lab-01-05',
          title: 'Guided Lab 01.5: Bounded ReAct Agent Loop',
          summary: 'Implement a safe Python agent loop enforcing `max_steps`.',
          assessmentType: 'formative_practice',
        },
      ],
      evaluate: [
        {
          id: 'b-01-05-quiz',
          type: 'quiz',
          quizId: 'quiz-01-05',
          title: 'Concept & Debugging Quiz (5 Questions)',
          passThreshold: 70,
          assessmentType: 'practice_quiz',
        },
      ],
      apply: [
        {
          id: 'b-01-05-apply',
          type: 'project_task',
          title: 'Apply Scenario: Synthetic Customer Refund Agent Guardrails',
          scenario:
            'You are designing an agent for a fictional online store that looks up synthetic order IDs (`ORD-101`) and processes refunds via a payment API.',
          requirements: [
            'List 3 mandatory safety guardrails before letting this agent run.',
          ],
          deliverablePrompt: 'Write your 3 guardrails below:',
          checklist: [
            'Enforce `max_steps` budget.',
            'Require human approval above a rupee threshold.',
            'Validate tool JSON inputs before calling payment API.',
          ],
          referenceSolution:
            '1. Cap loop iterations (`max_steps = 5`) to prevent infinite retries. 2. Require human-in-the-loop approval for refunds above ₹2,000 or repeat refunds. 3. Enforce strict schema validation and read-only DB separation so the agent cannot modify arbitrary tables.',
          alternativeApproaches: [
            'Let the agent draft the refund ticket automatically while a support lead clicks "Approve" in one click.',
          ],
        },
      ],
      reflect: [
        {
          id: 'b-01-05-fc',
          type: 'flashcard',
          cards: [
            { id: 'fc-01-05-1', front: 'What are the 4 pillars of an AI Agent?', back: 'LLM Brain, Tools, Memory/State, and Guardrails.', skillTag: 'agent-loops' },
            { id: 'fc-01-05-2', front: 'What does ReAct stand for?', back: 'Reason + Act (call tool) + Observe result iteratively.', skillTag: 'agent-loops' },
            { id: 'fc-01-05-3', front: 'Why is `max_steps` mandatory?', back: 'To stop runaway tool loops and control API costs.', skillTag: 'tool-use' },
            { id: 'fc-01-05-4', front: 'What happens if tool observations are not saved to memory?', back: 'The agent repeats the exact same tool call blindly.', skillTag: 'agent-loops' },
            { id: 'fc-01-05-5', front: 'When should human-in-the-loop approval trigger?', back: 'Before irreversible actions such as payments, deletions, or external emails.', skillTag: 'tool-use' },
          ],
        },
        {
          id: 'b-01-05-res',
          type: 'downloadable_resource',
          title: 'Lesson 01.5 Study Notes (PDF & Markdown)',
          description: 'Downloadable PDF covering ReAct loops, tools, memory, and safety guards.',
          format: 'pdf',
          downloadKey: 'mod-01-les-05-notes',
        },
        {
          id: 'b-01-05-refs',
          type: 'external_reference',
          items: [
            {
              title: 'Hugging Face Agents Course — Unit 1',
              org: 'Hugging Face',
              url: 'https://huggingface.co/learn/agents-course/unit1/introduction',
              note: 'Free open course covering Think-Act-Observe loops and tools.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'les-01-06',
    moduleId: 'mod-01',
    chapterId: 'ch-01-03',
    order: 6,
    title: 'Choosing the Right AI Pattern',
    estimatedMinutes: 40,
    status: 'published',
    version: '1.1.0',
    objectives: [
      'Choose cleanly between Deterministic Code, Direct LLM Prompt, RAG Pipeline, and AI Agents.',
      'Apply the Simplicity Ladder to minimize latency, cost, and failure modes.',
      'Consolidate Module 01 ready for Python & Prompt Engineering (Modules 02–03).',
    ],
    prerequisites: ['Lesson 01.5: Introduction to AI Agents'],
    skillTags: ['ai-architecture', 'agent-loops'],
    summary:
      'Great AI engineers climb the Simplicity Ladder only as high as required: use Deterministic Code for fixed rules, Direct Prompts for text generation, RAG for private document Q&A with citations, and AI Agents when multi-step tool orchestration is needed.',
    keyTakeaways: [
      'Never deploy an autonomous agent for work deterministic code handles in 1ms.',
      'RAG adds fresh private knowledge with citations without retraining model weights.',
      'Real applications often blend deterministic checks + RAG + small targeted agent tools.',
    ],
    glossary: [
      {
        term: 'Simplicity Ladder',
        simpleDefinition: 'An architectural habit of picking Code -> Prompt -> RAG -> Single Agent -> Multi-Agent in order of necessity.',
        everydayExample: 'Checking `CGPA >= 7.0` with `if` code instead of asking an LLM.',
      },
      {
        term: 'RAG (Retrieval-Augmented Generation)',
        simpleDefinition: 'Fetching relevant paragraphs from your private docs and giving them to an LLM to answer with citations.',
        everydayExample: 'Employee handbook Q&A bot citing exact PDF page numbers.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using a multi-agent crew just because it sounds impressive.',
        fix: 'Extra agent hops add latency, cost, and debugging complexity—use single prompts or RAG whenever possible.',
      },
    ],
    interviewQuestions: [
      {
        question: 'When do you choose RAG vs. Fine-Tuning vs. an AI Agent?',
        answer:
          'Choose RAG for updatable factual knowledge with citations; Fine-Tuning for consistent style or domain format; AI Agents for multi-step external tool execution.',
      },
    ],
    stages: {
      discover: [
        {
          id: 'b-01-06-disc',
          type: 'text',
          title: 'Why Senior AI Engineers Avoid Over-Engineering',
          markdown:
            'Beginners often ask *"Which agent framework should I use?"* Experienced AI engineers ask *"Can regular code or a single RAG call solve this faster, cheaper, and more reliably?"*\n\nIn this final Module 01 lesson, you will master the **4-Tier AI Decision Ladder**.',
          bilingualNote: {
            hinglish:
              'Senior AI engineer hamesha sabse simple aur reliable rasta chunta hai: pehle normal code, phir direct prompt, phir RAG, aur tabhi Agent jab tools aur multi-step planning zaroori ho.',
            marathi:
              'अनुभवी AI अभियंता नेहमी सर्वात साधा व विश्वासार्ह पर्याय निवडतो: प्रथम साधा कोड, मग Direct Prompt, मग RAG, आणि गरज असेल तेव्हाच Agent.',
          },
        },
      ],
      watch: [
        {
          id: 'b-01-06-vid',
          type: 'video',
          title: 'Multi AI Agent Systems: When One AI Brain Isn’t Enough',
          provenance: 'curated_external',
          provider: 'youtube',
          youtubeId: 'kYkZI3oj2W4',
          sourceOrg: 'IBM Technology',
          sourceUrl: 'https://www.youtube.com/watch?v=kYkZI3oj2W4',
          durationLabel: 'Explainer',
          summary:
            'Verified IBM Technology breakdown explaining when single models suffice versus when multi-agent collaboration adds genuine value.',
          keyTopics: [
            { label: 'Single vs. Multi-Agent', description: 'Understanding specialization vs. added coordination overhead.' },
          ],
          productionPackageId: 'vid-pkg-01-06',
        },
      ],
      understand: [
        {
          id: 'b-01-06-diag',
          type: 'diagram',
          title: 'The AI Architecture Simplicity Ladder',
          caption: 'Start at the simplest tier and escalate only when requirements demand it.',
          engine: 'mermaid',
          mermaidCode: `flowchart TD
    Q1{"Do exact rules solve it?"} -->|Yes| R1["1. Deterministic Code<br/>(<5ms, 100% predictable, $0 LLM cost)"]
    Q1 -->|No| Q2{"Needs private/fresh docs?"}
    Q2 -->|No| Q3{"Needs dynamic tools & planning?"}
    Q2 -->|Yes, Q&A only| R2["2. RAG Pipeline<br/>(Grounded citations)"]
    Q2 -->|Yes + Actions| R4["4. AI Agent + RAG<br/>(Tools + Retrieval + Guardrails)"]
    Q3 -->|No| R3["3. Direct LLM Prompt<br/>(Drafting, summarizing)"]
    Q3 -->|Yes| R4`,
        },
        {
          id: 'b-01-06-theory',
          type: 'text',
          title: 'Structured Decision Matrix',
          markdown:
            '| Pattern | Typical Latency | Best Use Case |\n| :--- | :--- | :--- |\n| **Deterministic Code** | `< 5 ms` | Math eligibility, PIN/date format, permissions |\n| **Direct LLM Prompt** | `0.5 – 2 s` | Summarizing, translating, drafting replies |\n| **RAG Pipeline** | `1 – 3 s` | Private PDF Q&A, policy bots with citations |\n| **AI Agent** | `3 – 20+ s` | Multi-step research, API calls, workflow automation |',
          advancedMarkdown:
            'Agentic systems trade latency and compounding step failure rates ($p^k$ across $k$ steps) for generality. Constraining workflows into deterministic DAGs whenever steps are known ahead of time dramatically boosts production reliability.',
        },
      ],
      experiment: [
        {
          id: 'b-01-06-sim',
          type: 'interactive_simulation',
          title: 'Experiment: AI Pattern Decision Matrix',
          simulationKind: 'pattern_selector_matrix',
          instructions: 'Toggle Rules, Private Docs, and External Tools checkboxes to test the Simplicity Ladder.',
          isIllustrativeSimulation: true,
        },
      ],
      build: [
        {
          id: 'b-01-06-lab',
          type: 'coding_exercise',
          labId: 'lab-01-06',
          title: 'Guided Lab 01.6: AI Pattern Decision Engine',
          summary: 'Code the Simplicity Ladder priority rules in Python.',
          assessmentType: 'formative_practice',
        },
      ],
      evaluate: [
        {
          id: 'b-01-06-quiz',
          type: 'quiz',
          quizId: 'quiz-01-06',
          title: 'Module 01 Capstone Quiz (5 Questions)',
          passThreshold: 70,
          assessmentType: 'practice_quiz',
        },
      ],
      apply: [
        {
          id: 'b-01-06-apply',
          type: 'project_task',
          title: 'Apply Scenario: Synthetic Campus Placement Assistant',
          scenario:
            'A fictional college placement cell wants an assistant with three features: (1) verify student CGPA >= 7.0, (2) answer questions from 80 company placement brochures, and (3) book mock interview slots via Calendar API.',
          requirements: [
            'Assign each feature (1, 2, 3) to Deterministic Code, RAG, or AI Agent Tooling.',
          ],
          deliverablePrompt: 'Outline your hybrid architecture below:',
          checklist: [
            'Feature 1 uses Deterministic Code (`cgpa >= 7.0`).',
            'Feature 2 uses RAG with brochure citations.',
            'Feature 3 uses a tool-calling Agent step with confirmation.',
          ],
          referenceSolution:
            'Feature 1 runs in deterministic backend code (`cgpa >= 7.0` — exact, free, instant). Feature 2 uses a RAG pipeline indexing the 80 PDF brochures with source citations. Feature 3 uses a bounded tool-calling step to check free slots and book Calendar only after student confirmation.',
          alternativeApproaches: [
            'For Feature 3, display 3 available time buttons directly in the UI instead of letting the LLM generate calendar JSON.',
          ],
        },
      ],
      reflect: [
        {
          id: 'b-01-06-fc',
          type: 'flashcard',
          cards: [
            { id: 'fc-01-06-1', front: 'What is the first rung of the Simplicity Ladder?', back: 'Deterministic Code—whenever exact rules work cleanly.', skillTag: 'ai-architecture' },
            { id: 'fc-01-06-2', front: 'Why use RAG before building an autonomous Agent?', back: 'When you only need cited Q&A over private documents, RAG is faster and cheaper.', skillTag: 'ai-architecture' },
            { id: 'fc-01-06-3', front: 'Why do extra agent steps reduce reliability?', back: 'Errors compound across steps unless constrained with clear workflows and checks.', skillTag: 'agent-loops' },
            { id: 'fc-01-06-4', front: 'Can a single app combine Code, RAG, and Agents?', back: 'Yes—production systems routinely combine all three.', skillTag: 'ai-architecture' },
            { id: 'fc-01-06-5', front: 'What comes next in Phase 1 after Module 01?', back: 'Module 02: Python for AI Development and Module 03: Data & Prompt Engineering.', skillTag: 'ai-foundations' },
          ],
        },
        {
          id: 'b-01-06-res',
          type: 'downloadable_resource',
          title: 'Lesson 01.6 Complete Revision Notes (PDF & Markdown)',
          description: 'Downloadable PDF summary for choosing AI patterns.',
          format: 'pdf',
          downloadKey: 'mod-01-les-06-notes',
        },
        {
          id: 'b-01-06-refs',
          type: 'external_reference',
          items: [
            {
              title: 'Anthropic Engineering — Building Effective Agents',
              org: 'Anthropic',
              url: 'https://www.anthropic.com/engineering/building-effective-agents',
              note: 'Industry reference on workflows vs. autonomous agents.',
            },
          ],
        },
      ],
    },
  },
];
