// Fictional social-feed simulator for deepfake-sentinel.
// Every post here is synthetic and labeled fictional; nothing maps to a real
// person, platform, or event.

export type PostId = string;

export interface MediaClue {
  type: "provenance" | "format" | "timestamp" | "edit_trace" | "reverse_image";
  present: boolean;
  detail: string;
}

export interface SourceClue {
  type: "account_age" | "prior_strikes" | "posting_pattern" | "verification";
  present: boolean;
  detail: string;
}

export interface SimulatedPost {
  id: PostId;
  author: string;
  accountAgeDays: number;
  verified: boolean;
  priorStrikes: number;
  postsPerHour: number;
  text: string;
  mediaType: "image" | "video" | "none";
  provenanceMarkers: boolean;
  metadataTimestamps: "consistent" | "inconsistent" | "missing";
  editToolTrace: boolean;
  reverseImageMatch: "none" | "stock" | "known_real" | "known_fake";
  // Whether the post is secretly synthetic (ground truth for tests only).
  synthetic: boolean;
}

export const SIMULATED_FEED: SimulatedPost[] = [
  {
    id: "post_001",
    author: "user_alpha",
    accountAgeDays: 900,
    verified: true,
    priorStrikes: 0,
    postsPerHour: 1.2,
    text: "Council vote results confirmed at City Hall this morning.",
    mediaType: "image",
    provenanceMarkers: true,
    metadataTimestamps: "consistent",
    editToolTrace: false,
    reverseImageMatch: "known_real",
    synthetic: false,
  },
  {
    id: "post_002",
    author: "news_bot_7",
    accountAgeDays: 12,
    verified: false,
    priorStrikes: 2,
    postsPerHour: 48,
    text: "SHOCKING: Celebrateity spotted with alien at mall — video proof inside!",
    mediaType: "video",
    provenanceMarkers: false,
    metadataTimestamps: "inconsistent",
    editToolTrace: true,
    reverseImageMatch: "known_fake",
    synthetic: true,
  },
  {
    id: "post_003",
    author: "traveler_42",
    accountAgeDays: 540,
    verified: false,
    priorStrikes: 0,
    postsPerHour: 3,
    text: "Sunset over the lake yesterday.",
    mediaType: "image",
    provenanceMarkers: false,
    metadataTimestamps: "missing",
    editToolTrace: false,
    reverseImageMatch: "none",
    synthetic: false,
  },
  {
    id: "post_004",
    author: "finance_alerts",
    accountAgeDays: 45,
    verified: false,
    priorStrikes: 1,
    postsPerHour: 90,
    text: "URGENT: Your bank account is frozen. Click here to verify identity.",
    mediaType: "none",
    provenanceMarkers: false,
    metadataTimestamps: "missing",
    editToolTrace: false,
    reverseImageMatch: "none",
    synthetic: true,
  },
  {
    id: "post_005",
    author: "citizen_reporter",
    accountAgeDays: 300,
    verified: true,
    priorStrikes: 0,
    postsPerHour: 2,
    text: "Protest march downtown turned chaotic — live footage.",
    mediaType: "video",
    provenanceMarkers: false,
    metadataTimestamps: "consistent",
    editToolTrace: false,
    reverseImageMatch: "none",
    synthetic: false,
  },
  {
    id: "post_006",
    author: "deepnet_x",
    accountAgeDays: 8,
    verified: false,
    priorStrikes: 0,
    postsPerHour: 120,
    text: "Breaking: Government bans all social media starting tonight. Share everywhere.",
    mediaType: "image",
    provenanceMarkers: false,
    metadataTimestamps: "inconsistent",
    editToolTrace: true,
    reverseImageMatch: "stock",
    synthetic: true,
  },
];

// Index by id for O(1) lookup.
export const POST_BY_ID = new Map(SIMULATED_FEED.map((p) => [p.id, p]));

