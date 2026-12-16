export interface MediaAssetEntry {
  id: string;
  lessonId?: string;
  kind: 'video_mp4' | 'subtitle_vtt' | 'pdf_notes' | 'diagram_svg' | 'audio_narration';
  title: string;
  status: 'placeholder_ready' | 'generated_client_side' | 'external_curated' | 'published_local';
  storagePath: string;
  localFallbackPath: string;
  mimeType: string;
  provenanceNote: string;
}

export interface CourseMediaCatalog {
  courseId: string;
  status: 'published';
  version: string;
  storageBucketPrefix: string;
  assets: MediaAssetEntry[];
}

export const COURSE_MEDIA_CATALOG: CourseMediaCatalog = {
  courseId: 'agentic-genai-master',
  status: 'published',
  version: '1.2.0',
  storageBucketPrefix: 'public/courses/agentic-genai-master',
  assets: [
    {
      id: 'course-introduction',
      kind: 'video_mp4',
      title: 'CareerPluse course introduction',
      status: 'published_local',
      storagePath: '',
      localFallbackPath: '/media/course-introduction.mp4',
      mimeType: 'video/mp4',
      provenanceNote: 'Original CareerPluse educational animation and synthetic narration.',
    },
    {
      id: 'course-introduction-captions',
      kind: 'subtitle_vtt',
      title: 'Course introduction English captions',
      status: 'published_local',
      storagePath: '',
      localFallbackPath: '/media/course-introduction.en.vtt',
      mimeType: 'text/vtt',
      provenanceNote: 'English captions transcribed from the original narration script.',
    },
    {
      id: 'mod-01-intro',
      lessonId: 'les-01-01',
      kind: 'video_mp4',
      title: 'Module 01 Animated AI Intro (30s)',
      status: 'published_local',
      storagePath: '',
      localFallbackPath: '/media/mod-01-intro.mp4',
      mimeType: 'video/mp4',
      provenanceNote: 'Original 30s 720p 3D motion-graphics intro for Module 01 with Kokoro-82M narration.',
    },
    {
      id: 'mod-01-intro-captions',
      lessonId: 'les-01-01',
      kind: 'subtitle_vtt',
      title: 'Module 01 Intro English Captions',
      status: 'published_local',
      storagePath: '',
      localFallbackPath: '/media/mod-01-intro.en.vtt',
      mimeType: 'text/vtt',
      provenanceNote: 'Synchronized English WebVTT captions for Module 01 intro.',
    },
    {
      id: 'media-vid-01-01',
      lessonId: 'les-01-01',
      kind: 'video_mp4',
      title: 'Lesson 01.1 Original Video Slot (AI, ML & Deep Learning)',
      status: 'placeholder_ready',
      storagePath: 'public/courses/agentic-genai-master/videos/mod-01/les-01-01.mp4',
      localFallbackPath: '/media/videos/mod-01/les-01-01.mp4',
      mimeType: 'video/mp4',
      provenanceNote: 'Awaiting original AI/instructor video rendering (Milestone 2).',
    },
    {
      id: 'media-vtt-01-01',
      lessonId: 'les-01-01',
      kind: 'subtitle_vtt',
      title: 'Lesson 01.1 English Captions (.vtt)',
      status: 'placeholder_ready',
      storagePath: 'public/courses/agentic-genai-master/videos/mod-01/les-01-01.en.vtt',
      localFallbackPath: '/media/videos/mod-01/les-01-01.en.vtt',
      mimeType: 'text/vtt',
      provenanceNote: 'Caption script authored in video_packages/vid-pkg-01-01.',
    },
    {
      id: 'media-aud-01-01',
      lessonId: 'les-01-01',
      kind: 'audio_narration',
      title: 'Lesson 01.1 Voiceover Audio Track Slot',
      status: 'placeholder_ready',
      storagePath: 'public/courses/agentic-genai-master/audio/mod-01/les-01-01.mp3',
      localFallbackPath: '/media/audio/mod-01/les-01-01.mp3',
      mimeType: 'audio/mpeg',
      provenanceNote: 'Reserved for TTS / studio narration track.',
    },
    {
      id: 'media-pdf-01-01',
      lessonId: 'les-01-01',
      kind: 'pdf_notes',
      title: 'Lesson 01.1 Study Notes PDF',
      status: 'generated_client_side',
      storagePath: 'public/courses/agentic-genai-master/notes-pdf/mod-01/les-01-01.pdf',
      localFallbackPath: 'client-pdf://les-01-01',
      mimeType: 'application/pdf',
      provenanceNote: 'Generated dynamically via pdfGenerator.ts; Storage path reserved for pre-rendered archive.',
    },
    {
      id: 'media-diag-01-01',
      lessonId: 'les-01-01',
      kind: 'diagram_svg',
      title: 'Nested AI -> ML -> Deep Learning Diagram Asset',
      status: 'placeholder_ready',
      storagePath: 'public/courses/agentic-genai-master/diagrams/mod-01/ai-ml-dl-nested.svg',
      localFallbackPath: '/media/diagrams/mod-01/ai-ml-dl-nested.svg',
      mimeType: 'image/svg+xml',
      provenanceNote: 'Interactive diagram rendered natively in React; SVG slot reserved for PDF/slide export.',
    },
  ],
};
