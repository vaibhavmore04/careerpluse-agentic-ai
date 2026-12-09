import type { Lesson } from '../../schemas/curriculum';

export const LESSONS_PART_1: Lesson[] = [
  {
    id: 'les-01-01',
    moduleId: 'mod-01',
    chapterId: 'ch-01-01',
    order: 1,
    title: 'AI vs. Machine Learning vs. Deep Learning',
    estimatedMinutes: 35,
    status: 'published',
    version: '1.1.0',
    objectives: [
      'Explain Artificial Intelligence, Machine Learning, and Deep Learning in plain everyday words.',
      'Understand why engineers still use deterministic code alongside ML and Deep Learning.',
      'Recognize that Deep Learning works on both structured tables and unstructured images, audio, and text.',
    ],
    prerequisites: ['No prior AI or coding knowledge required — we guide every Python snippet step by step.'],
    skillTags: ['ai-foundations', 'ml-mental-models'],
    summary:
      'Artificial Intelligence is the broad goal of building smart software. Machine Learning is a subset of AI that learns patterns from examples rather than hardcoded rules. Deep Learning is a subset of ML that uses multi-layer neural networks—capable of handling both structured data and unstructured text, audio, and images.',
    keyTakeaways: [
      'AI ⊃ Machine Learning ⊃ Deep Learning is a nested hierarchy, not three unrelated buzzwords.',
      'Deterministic code (including regex format checks) validates specified patterns cheaply, though format checks cannot prove real-world existence.',
      'Classical ML is often faster and simpler on small structured tables, while Deep Learning excels on large or unstructured datasets (and can also model structured data).',
    ],
    glossary: [
      {
        term: 'Artificial Intelligence (AI)',
        simpleDefinition: 'Any computer program that performs tasks normally requiring human intelligence.',
        everydayExample: 'Google Maps choosing a faster route around heavy traffic.',
      },
      {
        term: 'Machine Learning (ML)',
        simpleDefinition: 'Software that learns patterns from past data examples instead of following hand-typed rules.',
        everydayExample: 'Gmail learning which emails belong in Spam from millions of user reports.',
      },
      {
        term: 'Deep Learning (DL)',
        simpleDefinition: 'A type of ML built from stacked layers of artificial neurons that learn rich patterns.',
        everydayExample: 'Face unlock on a phone recognizing your face in dim light.',
      },
      {
        term: 'Overfitting',
        simpleDefinition: 'When a model memorizes training examples too tightly and fails on new real-world inputs.',
        everydayExample: 'Memorizing exact textbook questions without understanding the concept.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Assuming Deep Learning only works on images/text and never on tables.',
        fix: 'Deep Learning can model both structured tabular data and unstructured media; engineers simply prefer classical ML on smaller tables for speed and simplicity.',
      },
      {
        mistake: 'Thinking a regex check guarantees 100% real-world accuracy (e.g., phone numbers).',
        fix: 'A regex only checks whether text matches a specified format (such as 10 digits starting with 6–9)—it cannot check whether the number is active or genuine.',
      },
    ],
    interviewQuestions: [
      {
        question: 'How do you explain AI vs. ML vs. Deep Learning to a non-technical stakeholder?',
        answer:
          'AI is the overall goal of smart machines; ML is teaching machines using historical examples instead of fixed rules; Deep Learning is an ML technique using layered neural networks for complex patterns.',
      },
      {
        question: 'When would you avoid Deep Learning and choose classical ML or plain rules?',
        answer:
          'Use plain rules for exact format or math checks, and classical ML (like tree-based models) when working with smaller structured tables where interpretability and speed matter.',
      },
    ],
    stages: {
      discover: [
        {
          id: 'b-01-01-disc',
          type: 'text',
          title: 'Why Everything Looks Like "AI" on Your Phone',
          markdown:
            'Every day you rely on three very different kinds of smart software without noticing:\n\n1. A form rejects a 9-digit mobile number immediately.\n2. Your email inbox moves suspicious lottery messages straight to **Spam**.\n3. Your phone’s camera searches your gallery for `"birthday cake"` photos.\n\n**Why this matters:** Companies often waste budget trying to use complex neural networks where a simple check or lightweight ML model works better. In this lesson, you will build a rock-solid mental model of **AI**, **Machine Learning**, and **Deep Learning**.',
          bilingualNote: {
            hinglish:
              'Roz ke apps mein 3 alag cheezein chalti hain: simple format rules, data se seekhne wala Machine Learning (jaise Spam filter), aur photo/voice samajhne wala Deep Learning.',
            marathi:
              'आपण रोज वापरत असलेल्या अ‍ॅप्समध्ये तीन प्रकार असतात: साधे नियम (Rules), डेटामधून शिकणारे Machine Learning (Spam फिल्टर), आणि फोटो/आवाज ओळखणारे Deep Learning.',
          },
        },
      ],
      watch: [
        {
          id: 'b-01-01-vid',
          type: 'video',
          title: 'But what is a neural network? | Deep learning chapter 1',
          provenance: 'curated_external',
          provider: 'youtube',
          youtubeId: 'aircAruvnKk',
          sourceOrg: '3Blue1Brown',
          sourceUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
          durationLabel: '~19 mins',
          summary:
            'Verified visual introduction by 3Blue1Brown showing how stacked neural network layers recognize handwritten digits—building intuition for Machine Learning and Deep Learning.',
          keyTopics: [
            { label: 'Layered Neurons', description: 'How simple mathematical units connect across layers.' },
            { label: 'Pattern Hierarchy', description: 'How early layers detect edges and deeper layers recognize full shapes.' },
          ],
          productionPackageId: 'vid-pkg-01-01',
        },
      ],
      understand: [
        {
          id: 'b-01-01-diag',
          type: 'diagram',
          title: 'Nested Relationship: AI ⊃ Machine Learning ⊃ Deep Learning',
          caption: 'Click any ring or box inside this nested diagram to inspect how the three fields fit together.',
          engine: 'nested_spectrum',
        },
        {
          id: 'b-01-01-theory',
          type: 'text',
          title: 'Structured Study Guide (Beginner-Friendly Sequence)',
          markdown:
            '### 1. What Is It & Simple Definition?\n- **Artificial Intelligence (AI):** Any software that performs tasks requiring human-like reasoning, perception, or decision-making.\n- **Machine Learning (ML):** A subset of AI that learns patterns from past data examples instead of following manually written `if/else` rules.\n- **Deep Learning (DL):** A subset of ML using multi-layer neural networks inspired loosely by connected neurons.\n\n### 2. Why Is It Needed? (Everyday Examples)\n- **Navigation Apps:** Combine map search algorithms (AI) with learned traffic speed patterns (ML).\n- **Recommendation Systems:** Movie and shopping apps learn your preferences from clicks rather than static rules.\n- **Image & Speech Recognition:** Deep Learning detects faces, handwriting, and voice commands automatically.\n\n### 3. How Does It Work?\n1. Collect examples (`features` like amount + `label` like fraud/safe).\n2. The model makes an initial guess and measures error (`loss`).\n3. During training, internal numbers (`weights`) adjust step by step until guesses improve on **unseen test examples**.\n\n### 4. Structured vs. Unstructured Data\nDeep Learning can work with **both structured tabular data and unstructured data** (images, audio, text). However, for small or medium structured tables, classical ML is often faster and easier to interpret.\n\n### 5. Practical Comparison\n| Tier | Learns From Data? | Best Everyday Fit | Example |\n| :--- | :--- | :--- | :--- |\n| **Rule-Based Software** | No (Fixed rules) | Format & exact math checks | Checking 6-digit PIN format |\n| **Classical ML** | Yes | Small/medium structured tables | House price or loan risk |\n| **Deep Learning** | Yes (Multi-layer) | Large data & images/audio/text | Speech-to-text, face unlock |',
          advancedMarkdown:
            'In mathematical terms, classical ML often optimizes convex or tree-split objectives over hand-crafted features $x \\in \\mathbb{R}^d$, whereas Deep Learning learns hierarchical non-linear representations $f_L(\\dots f_1(x))$ end-to-end via backpropagation and stochastic gradient descent.',
          bilingualNote: {
            hinglish:
              'Yaad rakho: Rule-based code mein human rules likhta hai. ML mein machine data se weights seekhti hai. Deep Learning mein multiple neural layers complex patterns (structured aur unstructured dono) seekh leti hain.',
            marathi:
              'लक्षात ठेवा: साध्या कोडमध्ये माणूस नियम लिहितो. ML मध्ये संगणक डेटामधून नियम शिकतो. Deep Learning मध्ये अनेक स्तरांचे Neural Networks गुंतागुंतीचे पॅटर्न शिकतात.',
          },
        },
        {
          id: 'b-01-01-code',
          type: 'code',
          title: 'Walkthrough: Fixed Format Rule vs. Learned Risk Weighting (No Python Prerequisite)',
          language: 'python',
          code: `# A "def" block is just a reusable recipe with a name.
def check_pin_format(pin: str) -> bool:
    # Checks ONLY whether the text has 6 numeric digits.
    # It cannot check if a real post office uses that PIN!
    return len(pin) == 6 and pin.isdigit()

def simple_ml_risk(amount_inr: float, is_new_device: bool) -> float:
    # Weights learned from past fraud examples:
    w_amount = 0.00002
    w_device = 0.45
    bias = -0.15
    score = (w_amount * amount_inr) + (w_device * int(is_new_device)) + bias
    return round(min(max(score, 0.0), 1.0), 2)

print("PIN format valid?", check_pin_format("411001"))
print("Risk score:", simple_ml_risk(35000, True))`,
          expectedOutput: `PIN format valid? True
Risk score: 1.0`,
          explanation:
            'The first function checks an exact text format deterministically. The second multiplies inputs by learned weights to produce a continuous risk score.',
        },
      ],
      experiment: [
        {
          id: 'b-01-01-sim',
          type: 'interactive_simulation',
          title: 'Experiment: Deterministic Format Check vs. ML Risk Weights',
          simulationKind: 'ai_ml_dl_classifier',
          instructions:
            'Change the phone number, slide transaction amount, and toggle device status to observe deterministic format validation versus learned risk scoring.',
          isIllustrativeSimulation: true,
        },
      ],
      build: [
        {
          id: 'b-01-01-lab',
          type: 'coding_exercise',
          labId: 'lab-01-01',
          title: 'Guided Lab 01.1: Classify AI vs. ML vs. Deep Learning',
          summary: 'Step-by-step guided Python exercise running safely inside your browser Web Worker.',
          assessmentType: 'formative_practice',
        },
      ],
      evaluate: [
        {
          id: 'b-01-01-quiz',
          type: 'quiz',
          quizId: 'quiz-01-01',
          title: 'Concept & Debugging Quiz (5 Questions)',
          passThreshold: 70,
          assessmentType: 'practice_quiz',
        },
      ],
      apply: [
        {
          id: 'b-01-01-apply',
          type: 'project_task',
          title: 'Apply Scenario: Synthetic Neighborhood Clinic Intake',
          scenario:
            'A fictional neighborhood clinic wants software for three tasks using synthetic patient IDs only: (A) check that appointment dates follow DD-MM-YYYY format, (B) estimate whether a booking might be missed based on 15,000 synthetic past appointment rows, and (C) read handwritten paper prescriptions uploaded as photos.',
          requirements: [
            'Assign each task (A, B, C) to Deterministic Rules, Classical ML, or Deep Learning.',
            'Explain in 1 sentence why task (A) does not need ML or Deep Learning.',
          ],
          deliverablePrompt: 'Write your mapping for A, B, and C below:',
          checklist: [
            'Task A mapped to Deterministic format validation.',
            'Task B mapped to Classical ML on structured tabular records.',
            'Task C mapped to Deep Learning (Vision/OCR) for handwriting photos.',
          ],
          referenceSolution:
            'Task A uses deterministic date-format parsing (fast, zero training needed, though it only checks format rather than clinic holiday schedules). Task B uses Classical ML on structured booking tables. Task C uses Deep Learning (Vision/OCR) to read unstructured handwriting photos.',
          alternativeApproaches: [
            'A Vision-Language Model (VLM) can also assist Task C when prescriptions mix printed headers and handwritten notes.',
          ],
        },
      ],
      reflect: [
        {
          id: 'b-01-01-fc',
          type: 'flashcard',
          cards: [
            {
              id: 'fc-01-01-1',
              front: 'What is the nested relationship between AI, ML, and Deep Learning?',
              back: 'AI is the broadest field; Machine Learning is a subset of AI that learns from data; Deep Learning is a subset of ML using multi-layer neural networks.',
              skillTag: 'ai-foundations',
            },
            {
              id: 'fc-01-01-2',
              front: 'Can Deep Learning work on structured tabular data?',
              back: 'Yes—Deep Learning works on both structured and unstructured data, though classical ML is often preferred for small/medium structured tables.',
              skillTag: 'ml-mental-models',
            },
            {
              id: 'fc-01-01-3',
              front: 'What are the limits of a regex phone-number validator?',
              back: 'Regex only validates a specified text pattern/format—it cannot verify whether the phone number actually exists or is active.',
              skillTag: 'ai-foundations',
            },
            {
              id: 'fc-01-01-4',
              front: 'What does "overfitting" mean?',
              back: 'When a model memorizes training examples instead of learning patterns that generalize to unseen test data.',
              skillTag: 'ml-mental-models',
            },
            {
              id: 'fc-01-01-5',
              front: 'Why use deterministic code instead of ML when exact rules work?',
              back: 'Deterministic code is predictable, runs in sub-milliseconds, needs zero training data, and costs zero AI compute.',
              skillTag: 'ai-foundations',
            },
          ],
        },
        {
          id: 'b-01-01-res',
          type: 'downloadable_resource',
          title: 'Lesson 01.1 Complete Study Notes (PDF & Markdown)',
          description: 'Real generated PDF containing summary, glossary, mistakes, and interview Q&As.',
          format: 'pdf',
          downloadKey: 'mod-01-les-01-notes',
        },
        {
          id: 'b-01-01-refs',
          type: 'external_reference',
          items: [
            {
              title: 'Google Machine Learning Crash Course',
              org: 'Google Developers',
              url: 'https://developers.google.com/machine-learning/crash-course',
              note: 'Beginner-friendly free foundational course on features, labels, and loss.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'les-01-02',
    moduleId: 'mod-01',
    chapterId: 'ch-01-01',
    order: 2,
    title: 'Discriminative vs. Generative AI',
    estimatedMinutes: 35,
    status: 'published',
    version: '1.1.0',
    objectives: [
      'Contrast Discriminative models (judge/classifier) with Generative models (creator/synthesizer).',
      'Understand why Generative AI includes both Deep Learning models and classical statistical models.',
      'See how production apps pair fast discriminative checks with generative AI.',
    ],
    prerequisites: ['Lesson 01.1: AI vs. Machine Learning vs. Deep Learning'],
    skillTags: ['generative-ai', 'ai-foundations'],
    summary:
      'Discriminative models evaluate existing data to predict a label or risk score (Spam vs. Inbox). Generative models learn data patterns to synthesize new text, images, audio, or code. Modern production systems often place discriminative safety filters around generative models.',
    keyTakeaways: [
      'Discriminative AI draws decision boundaries over existing inputs; Generative AI creates novel outputs.',
      'Generative AI is dominated today by Deep Learning (Transformers, Diffusion), though classical probabilistic models (like Markov chains) are also generative.',
      'Combining fast discriminative classifiers with generative models improves speed, safety, and cost.',
    ],
    glossary: [
      {
        term: 'Discriminative Model',
        simpleDefinition: 'A model trained to classify or score existing inputs into categories.',
        everydayExample: 'Spam filter labeling an email as Spam or Inbox.',
      },
      {
        term: 'Generative Model',
        simpleDefinition: 'A model trained to produce brand-new content resembling its training distribution.',
        everydayExample: 'An AI assistant drafting a fresh cover letter or illustration.',
      },
      {
        term: 'Decision Threshold',
        simpleDefinition: 'The cutoff probability (e.g., 0.70) that turns a continuous score into a Yes/No decision.',
        everydayExample: 'Flagging a message as Spam only if confidence >= 70%.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Claiming all Generative AI belongs exclusively to Deep Learning.',
        fix: 'While modern GenAI uses Deep Learning (Transformers, Diffusion), classical statistical generative models like Hidden Markov Models and Gaussian Mixture Models predate Deep Learning.',
      },
      {
        mistake: 'Using a slow Generative LLM for high-volume binary scoring.',
        fix: 'Use a lightweight discriminative classifier for millisecond scoring and reserve LLMs for drafting or synthesis.',
      },
    ],
    interviewQuestions: [
      {
        question: 'How would you pair Discriminative and Generative AI in a customer chat product?',
        answer:
          'Use a fast discriminative classifier to detect language, intent, and unsafe content first, then invoke a generative LLM only for approved queries.',
      },
    ],
    stages: {
      discover: [
        {
          id: 'b-01-02-disc',
          type: 'text',
          title: 'The Umpire vs. The Sports Writer',
          markdown:
            'Imagine watching a cricket match. The **umpire** watches a ball and outputs one fixed decision: *Out* or *Not Out*. Meanwhile, a **sports journalist** watches the same match and writes a brand-new 200-word match report.\n\nIn AI engineering, **Discriminative AI** acts like the umpire (judging/classifying), while **Generative AI** acts like the journalist (creating new content).',
          bilingualNote: {
            hinglish:
              'Discriminative AI ek umpire jaisa hai jo fixed label deta hai (Spam / Not Spam). Generative AI ek writer ya artist jaisa hai jo naya text, code, ya image banata hai.',
            marathi:
              'Discriminative AI पंचासारखे निर्णय देते (उदा. Spam आहे की नाही), तर Generative AI लेखकासारखे नवीन मजकूर, कोड किंवा चित्र तयार करते.',
          },
        },
      ],
      watch: [
        {
          id: 'b-01-02-vid',
          type: 'video',
          title: 'Generative AI in a Nutshell - how to survive and thrive in the age of AI',
          provenance: 'curated_external',
          provider: 'youtube',
          youtubeId: '2IK3DFHRFfw',
          sourceOrg: 'Henrik Kniberg',
          sourceUrl: 'https://www.youtube.com/watch?v=2IK3DFHRFfw',
          durationLabel: '~18 mins',
          summary:
            'Beginner-friendly illustrated explanation of Generative AI, how models learn to generate content, hallucinations, and practical workflows.',
          keyTopics: [
            { label: 'Core GenAI Intuition', description: 'How generative systems differ from traditional software.' },
            { label: 'Prompting & Hallucinations', description: 'Why grounded context matters when models create text.' },
          ],
          productionPackageId: 'vid-pkg-01-02',
        },
      ],
      understand: [
        {
          id: 'b-01-02-diag',
          type: 'diagram',
          title: 'Hybrid Production Architecture: Discriminative Guardrails + Generative Core',
          caption: 'Fast discriminative checks protect and route traffic before the generative model responds.',
          engine: 'mermaid',
          mermaidCode: `flowchart LR
    In["User Message"] --> Guard["Discriminative Classifier<br/>(Intent + Safety Score)"]
    Guard -->|Approved| Gen["Generative Model<br/>(Drafts Helpful Reply)"]
    Guard -->|Flagged| Safe["Safe Policy Message"]
    Gen --> Out["Final Response"]`,
        },
        {
          id: 'b-01-02-theory',
          type: 'text',
          title: 'Structured Breakdown: Discriminative vs. Generative',
          markdown:
            '### 1. Simple Definitions\n- **Discriminative AI:** Learns the boundary between existing categories ($P(y \\mid x)$ — given email $x$, what is the chance it is Spam $y$?).\n- **Generative AI:** Learns patterns of the data itself so it can sample and create brand-new outputs.\n\n### 2. Why Both Are Needed\n- **Discriminative strengths:** Sub-10ms latency, predictable labels, ideal for fraud checks, sentiment tagging, and safety filtering.\n- **Generative strengths:** Summarizing long reports, drafting emails, generating code, and creating illustrations.\n\n### 3. Technical Scope Note\nModern Generative AI (ChatGPT, Gemini, Stable Diffusion) relies heavily on Deep Learning, **but not all Generative AI is exclusively Deep Learning**—classical probabilistic models such as Markov chains and Gaussian Mixture Models also generate new samples.',
          advancedMarkdown:
            'Discriminative models directly parameterize conditional likelihood $P(y \\mid x)$, avoiding the harder task of modeling $P(x)$. Generative models learn joint or conditional synthesis distributions $P(x)$ or $P(x \\mid c)$, enabling sampling via autoregressive decoding or iterative denoising.',
        },
      ],
      experiment: [
        {
          id: 'b-01-02-sim',
          type: 'interactive_simulation',
          title: 'Experiment: Probability Threshold vs. Generative Tone',
          simulationKind: 'discriminative_vs_generative',
          instructions: 'Adjust the Spam probability and cutoff threshold on the left, then tune generative creativity on the right.',
          isIllustrativeSimulation: true,
        },
      ],
      build: [
        {
          id: 'b-01-02-lab',
          type: 'coding_exercise',
          labId: 'lab-01-02',
          title: 'Guided Lab 01.2: Discriminative Scorer & Next-Token Selector',
          summary: 'Practice writing a threshold classifier and a probability picker in Python.',
          assessmentType: 'formative_practice',
        },
      ],
      evaluate: [
        {
          id: 'b-01-02-quiz',
          type: 'quiz',
          quizId: 'quiz-01-02',
          title: 'Concept & Debugging Quiz (5 Questions)',
          passThreshold: 70,
          assessmentType: 'practice_quiz',
        },
      ],
      apply: [
        {
          id: 'b-01-02-apply',
          type: 'project_task',
          title: 'Apply Scenario: Synthetic E-Commerce Review Pipeline',
          scenario:
            'A fictional online bookstore receives 40,000 customer reviews per day. Management wants (1) star-sentiment tagging (`Positive/Neutral/Negative`), (2) spam-link removal, and (3) a clean 3-bullet "Reader Pros & Cons" summary per book.',
          requirements: [
            'Specify which tasks use Discriminative AI and which use Generative AI.',
            'Explain why running an LLM on every single spam check would hurt latency and budget.',
          ],
          deliverablePrompt: 'Describe your pipeline split below:',
          checklist: [
            'Sentiment & spam detection assigned to Discriminative models.',
            'Pros & Cons summary assigned to a Generative LLM.',
          ],
          referenceSolution:
            'Use fast Discriminative classifiers for spam-link filtering and sentiment tagging across all 40,000 reviews at minimal cost, then batch verified reviews into a Generative LLM once per book to synthesize the 3-bullet Pros & Cons summary.',
          alternativeApproaches: [
            'Batch summaries only when a book receives 10+ new verified reviews to reduce token spend further.',
          ],
        },
      ],
      reflect: [
        {
          id: 'b-01-02-fc',
          type: 'flashcard',
          cards: [
            { id: 'fc-01-02-1', front: 'What does a Discriminative model output?', back: 'A category label or probability score for an existing input.', skillTag: 'ai-foundations' },
            { id: 'fc-01-02-2', front: 'What does a Generative model output?', back: 'Newly synthesized data such as text, code, images, or audio.', skillTag: 'generative-ai' },
            { id: 'fc-01-02-3', front: 'Why pair discriminative guardrails with an LLM?', back: 'To filter unsafe or off-topic inputs cheaply before calling the generative model.', skillTag: 'generative-ai' },
            { id: 'fc-01-02-4', front: 'What does a decision threshold control?', back: 'The cutoff probability above which a continuous score maps to a positive label.', skillTag: 'ai-foundations' },
            { id: 'fc-01-02-5', front: 'Are all generative models Deep Learning?', back: 'No—classical statistical models like Markov chains are generative too, though modern GenAI primarily uses Deep Learning.', skillTag: 'generative-ai' },
          ],
        },
        {
          id: 'b-01-02-res',
          type: 'downloadable_resource',
          title: 'Lesson 01.2 Study Notes (PDF & Markdown)',
          description: 'Downloadable PDF summary covering Discriminative vs. Generative AI.',
          format: 'pdf',
          downloadKey: 'mod-01-les-02-notes',
        },
      ],
    },
  },
  {
    id: 'les-01-03',
    moduleId: 'mod-01',
    chapterId: 'ch-01-02',
    order: 3,
    title: 'Introduction to Large Language Models',
    estimatedMinutes: 40,
    status: 'published',
    version: '1.1.0',
    objectives: [
      'Understand how LLMs split text into subword tokens and predict one token at a time.',
      'Explain Context Windows and why both input and output tokens share that limit.',
      'Understand Temperature and why hallucinations occur.',
    ],
    prerequisites: ['Lesson 01.2: Discriminative vs. Generative AI'],
    skillTags: ['llm-basics', 'tokenization'],
    summary:
      'Large Language Models (LLMs) convert text into numbered subword tokens and predict the next token probabilistically inside a bounded Context Window. Understanding tokens, temperature, and hallucinations helps you control accuracy and API costs.',
    keyTakeaways: [
      'LLMs read and generate subword tokens (~3–4 English characters on average, approximate).',
      'Context Window = System instructions + chat history + retrieved docs + generated output tokens.',
      'Hallucinations happen because LLMs predict statistically plausible continuations rather than looking up verified facts.',
    ],
    glossary: [
      {
        term: 'Token',
        simpleDefinition: 'A subword chunk of text converted to a number ID for the model.',
        everydayExample: '"unbelievable" splitting into ["un", "believ", "able"].',
      },
      {
        term: 'Context Window',
        simpleDefinition: 'The maximum total tokens (input + output) an LLM can hold in memory at once.',
        everydayExample: 'Like a desk that can only fit 20 pages open at the same time.',
      },
      {
        term: 'Temperature',
        simpleDefinition: 'A setting controlling how predictable (0.0) or varied/creative (0.8+) token choices are.',
        everydayExample: 'Low temperature for invoice extraction; higher temperature for brainstorming slogans.',
      },
      {
        term: 'Hallucination',
        simpleDefinition: 'Confident-sounding generated text that is factually wrong or invented.',
        everydayExample: 'An AI inventing a book title that an author never wrote.',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting that generated output tokens count toward the Context Window.',
        fix: 'Always reserve space for `max_output_tokens` alongside your prompt and retrieved documents.',
      },
      {
        mistake: 'Assuming `4 characters = 1 token` is exact for every language.',
        fix: 'It is only a rough English approximation; Devanagari/Marathi scripts and code often tokenize differently depending on the model tokenizer.',
      },
    ],
    interviewQuestions: [
      {
        question: 'Why do LLMs hallucinate, and what are two practical ways to reduce it?',
        answer:
          'They sample plausible next tokens from compressed weights rather than querying live ground truth. Reduce hallucinations by grounding prompts with RAG citations, lowering temperature, and adding output verification checks.',
      },
    ],
    stages: {
      discover: [
        {
          id: 'b-01-03-disc',
          type: 'text',
          title: 'How Does "Next-Word Prediction" Answer Complex Questions?',
          markdown:
            'When you type `"The capital of Maharashtra is..."` into an AI chatbot, it predicts `"Mumbai"`—not by looking up a fixed spreadsheet, but by computing probabilities learned from massive amounts of text.\n\nUnderstanding **tokens**, **context windows**, and **temperature** turns an LLM from a mysterious black box into a predictable engineering component.',
          bilingualNote: {
            hinglish:
              'LLM har baar agla "token" (shabd ka tukda) predict karta hai. Context window uski working memory hai, aur Temperature decide karta hai jawab kitna strict ya creative hoga.',
            marathi:
              'LLM प्रत्येक वेळी पुढील Token (शब्दाचा भाग) अंदाज लावतो. Context Window म्हणजे त्याची तात्पुरती स्मृती, आणि Temperature उत्तराची सर्जनशीलता ठरवते.',
          },
        },
      ],
      watch: [
        {
          id: 'b-01-03-vid',
          type: 'video',
          title: 'Large Language Models explained briefly',
          provenance: 'curated_external',
          provider: 'youtube',
          youtubeId: 'LPZh9BOjkQs',
          sourceOrg: '3Blue1Brown',
          sourceUrl: 'https://www.youtube.com/watch?v=LPZh9BOjkQs',
          durationLabel: '~8 mins',
          summary:
            'Verified visual explainer by 3Blue1Brown covering next-token prediction, pretraining, and alignment (RLHF).',
          keyTopics: [
            { label: 'Next-Token Prediction', description: 'How probabilities select each subsequent token.' },
            { label: 'Pretraining vs. Alignment', description: 'How raw text prediction becomes a helpful assistant.' },
          ],
          productionPackageId: 'vid-pkg-01-03',
        },
      ],
      understand: [
        {
          id: 'b-01-03-diag',
          type: 'diagram',
          title: 'Step-by-Step LLM Text Generation Loop',
          caption: 'Text splits into token IDs, passes through Transformer layers, and appends one predicted token per cycle.',
          engine: 'mermaid',
          mermaidCode: `flowchart LR
    Prompt["User Prompt"] --> Tok["Tokenizer<br/>(Subword IDs)"]
    Tok --> Trans["Transformer Layers<br/>(Attention + Weights)"]
    Trans --> Probs["Next-Token Probabilities"]
    Probs -->|Temperature Sampling| Next["Append 1 Token"]
    Next -.->|Repeat until STOP| Trans`,
        },
        {
          id: 'b-01-03-theory',
          type: 'text',
          title: 'Structured Study Guide: Tokens, Context & Temperature',
          markdown:
            '### 1. What Is an LLM?\nA **Large Language Model** is a deep neural network (based on the Transformer architecture) trained on huge text corpora to model language patterns and predict next tokens.\n\n### 2. How Does It Work Step by Step?\n1. **Tokenize:** Split text into subword pieces (~3–4 English characters per token on average).\n2. **Attend:** Transformer layers weigh relationships between every token in the Context Window.\n3. **Sample:** Pick the next token using **Temperature** (`0.0` = mostly top choice; `0.8+` = more variety).\n4. **Repeat:** Append the chosen token and repeat until an end-of-reply token appears.\n\n### 3. Why Hallucinations Happen\nBecause the model optimizes fluency rather than database lookup, if a prompt asks about private company rules it never saw, it may confidently invent plausible-sounding policy numbers.',
          advancedMarkdown:
            'Transformers compute scaled dot-product attention $\\text{Attention}(Q,K,V)=\\text{softmax}(QK^T/\\sqrt{d_k})V$ across multiple heads, allowing tokens to exchange contextual meaning regardless of distance within the context window.',
        },
      ],
      experiment: [
        {
          id: 'b-01-03-sim',
          type: 'interactive_simulation',
          title: 'Experiment: Approximate Tokenizer & Temperature Explorer',
          simulationKind: 'token_next_word_lab',
          instructions: 'Edit the prompt text to see approximate chunk splitting, then slide Temperature to watch next-token probabilities shift.',
          isIllustrativeSimulation: true,
        },
      ],
      build: [
        {
          id: 'b-01-03-lab',
          type: 'coding_exercise',
          labId: 'lab-01-03',
          title: 'Guided Lab 01.3: Context Window Budget Checker',
          summary: 'Write a beginner-guided Python estimator preventing context-window overflow.',
          assessmentType: 'formative_practice',
        },
      ],
      evaluate: [
        {
          id: 'b-01-03-quiz',
          type: 'quiz',
          quizId: 'quiz-01-03',
          title: 'Concept & Debugging Quiz (5 Questions)',
          passThreshold: 70,
          assessmentType: 'practice_quiz',
        },
      ],
      apply: [
        {
          id: 'b-01-03-apply',
          type: 'project_task',
          title: 'Apply Scenario: Synthetic Contract Summarizer Overflow',
          scenario:
            'A fictional legal-tech tool sends a 90,000-token synthetic lease document plus a 4,000-token summary request to a model whose maximum context window is 32,768 tokens.',
          requirements: [
            'Calculate total tokens needed and identify why the single call fails.',
            'Propose two practical fixes.',
          ],
          deliverablePrompt: 'Explain the failure and two fixes below:',
          checklist: [
            'Identified 94,000 > 32,768 tokens.',
            'Proposed chunking (map-reduce) or routing to a larger-context model.',
          ],
          referenceSolution:
            '90,000 input + 4,000 output = 94,000 tokens needed, exceeding the 32,768-token window by 61,232 tokens. Fix 1: Split the document into 10,000-token chunks, summarize each, then combine summaries. Fix 2: Route the request to a verified long-context model (e.g., 128k+ window) or retrieve only relevant clauses via RAG.',
          alternativeApproaches: [
            'Use RAG when users only ask targeted questions (like "What is the security deposit?") instead of summarizing every page.',
          ],
        },
      ],
      reflect: [
        {
          id: 'b-01-03-fc',
          type: 'flashcard',
          cards: [
            { id: 'fc-01-03-1', front: 'What is a token in an LLM?', back: 'A subword text chunk (approx. 3–4 English characters) mapped to an integer ID.', skillTag: 'tokenization' },
            { id: 'fc-01-03-2', front: 'What shares the Context Window?', back: 'System prompt + conversation history + retrieved context + generated output tokens.', skillTag: 'tokenization' },
            { id: 'fc-01-03-3', front: 'When should Temperature be near 0.0?', back: 'For factual Q&A, code fixes, and strict JSON extraction where repeatability matters.', skillTag: 'llm-basics' },
            { id: 'fc-01-03-4', front: 'Why do LLMs hallucinate?', back: 'They predict statistically fluent tokens rather than verifying facts against an external ground-truth store.', skillTag: 'llm-basics' },
            { id: 'fc-01-03-5', front: 'Why do non-English scripts often use more tokens per sentence?', back: 'Subword vocabularies are frequently English-heavy, splitting other scripts into smaller pieces.', skillTag: 'tokenization' },
          ],
        },
        {
          id: 'b-01-03-res',
          type: 'downloadable_resource',
          title: 'Lesson 01.3 Study Notes (PDF & Markdown)',
          description: 'Printable PDF covering tokens, context windows, temperature, and hallucinations.',
          format: 'pdf',
          downloadKey: 'mod-01-les-03-notes',
        },
        {
          id: 'b-01-03-refs',
          type: 'external_reference',
          items: [
            {
              title: '3Blue1Brown — Transformers, the tech behind LLMs',
              org: '3Blue1Brown',
              url: 'https://www.youtube.com/watch?v=wjZofJX0v4M',
              note: 'Optional deeper visual follow-up on Transformer layers.',
            },
          ],
        },
      ],
    },
  },
];
