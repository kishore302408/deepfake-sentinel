import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import { POST_BY_ID } from "../lib/feed";
import { Clue } from "../lib/triage";
import {
  CLUE_WEIGHTS,
  scoreStrength,
  scorePriority,
  verdictFrom,
} from "../lib/triage";

export default defineTool({
  description:
    "Check one simulated post for deepfake/misleading-AI clues. Returns source clues, media clues, evidence strength, priority, and a verdict. If a signal can't be determined it is marked inconclusive explicitly.",
  inputSchema: z.object({
    postId: z.string(),
  }),
  effect: "read",
  async execute(input) {
    const { postId } = input;
    const post = POST_BY_ID.get(postId);
    if (!post) {
      return { error: `Unknown post id: ${postId}` };
    }

    const clues: Clue[] = [];
    const scored: { present: boolean; weight: number }[] = [];

    // --- Source clues ---
    const accountAgeNew = post.accountAgeDays < 30;
    clues.push({
      kind: "source",
      id: "account_age_new",
      label: "Account is new (<30 days)",
      present: accountAgeNew,
      detail: `${post.accountAgeDays} days old`,
    });
    scored.push({ present: accountAgeNew, weight: CLUE_WEIGHTS.source_account_age_new });

    const hasPriorStrikes = post.priorStrikes > 0;
    clues.push({
      kind: "source",
      id: "prior_strikes",
      label: "Author has prior strikes",
      present: hasPriorStrikes,
      detail: `${post.priorStrikes} prior strike(s)`,
    });
    scored.push({ present: hasPriorStrikes, weight: CLUE_WEIGHTS.source_prior_strikes });

    const postingHigh = post.postsPerHour > 30;
    clues.push({
      kind: "source",
      id: "posting_pattern_high",
      label: "Unusually high posting rate",
      present: postingHigh,
      detail: `${post.postsPerHour} posts/hour`,
    });
    scored.push({ present: postingHigh, weight: CLUE_WEIGHTS.source_posting_pattern_high });

    const unverified = !post.verified;
    clues.push({
      kind: "source",
      id: "unverified",
      label: "Author not verified",
      present: unverified,
      detail: post.verified ? "verified" : "unverified",
    });
    scored.push({ present: unverified, weight: CLUE_WEIGHTS.source_unverified });

    // --- Media clues ---
    let revKnownFake = false;
    let revStock = false;

    if (post.mediaType !== "none") {
      const noProvenance = !post.provenanceMarkers;
      clues.push({
        kind: "media",
        id: "no_provenance",
        label: "No provenance markers (C2PA)",
        present: noProvenance,
        detail: post.mediaType + " media",
      });
      scored.push({ present: noProvenance, weight: CLUE_WEIGHTS.media_no_provenance });

      const metaInconsistent = post.metadataTimestamps === "inconsistent";
      const metaMissing = post.metadataTimestamps === "missing";
      clues.push({
        kind: "media",
        id: "metadata_timestamps",
        label: "Metadata timestamps unreliable",
        present: metaInconsistent || metaMissing,
        detail: post.metadataTimestamps,
      });
      scored.push(
        { present: metaInconsistent, weight: CLUE_WEIGHTS.metadata_inconsistent },
        { present: metaMissing, weight: CLUE_WEIGHTS.metadata_missing },
      );

      const editTrace = post.editToolTrace;
      clues.push({
        kind: "media",
        id: "edit_tool_trace",
        label: "Edit-tool trace detected",
        present: editTrace,
        detail: post.mediaType + " media",
      });
      scored.push({ present: editTrace, weight: CLUE_WEIGHTS.edit_tool_trace });

      revKnownFake = post.reverseImageMatch === "known_fake";
      revStock = post.reverseImageMatch === "stock";
      clues.push({
        kind: "media",
        id: "reverse_image_match",
        label: "Reverse-image match",
        present: revKnownFake || revStock || post.reverseImageMatch === "known_real",
        detail: post.reverseImageMatch,
      });
      scored.push(
        { present: revKnownFake, weight: CLUE_WEIGHTS.reverse_image_known_fake },
        { present: revStock, weight: CLUE_WEIGHTS.reverse_image_stock },
      );
    } else {
      clues.push({
        kind: "media",
        id: "no_media",
        label: "No media to inspect",
        present: true,
        detail: "text-only post",
      });
    }

    const canDetermine =
      post.metadataTimestamps !== "missing" ||
      post.reverseImageMatch !== "none" ||
      post.editToolTrace ||
      post.provenanceMarkers;

    const strength = scoreStrength(scored);
    const hasUrgentSignal = hasPriorStrikes || postingHigh || revKnownFake;
    const priority = scorePriority(strength, hasUrgentSignal);
    const verdict = verdictFrom(strength, canDetermine);

    return {
      postId,
      author: post.author,
      text: post.text,
      mediaType: post.mediaType,
      clues,
      evidenceStrength: strength,
      priority,
      verdict,
      inconclusiveReason:
        verdict === "inconclusive"
          ? "Not enough media signals to determine authenticity (missing timestamps, no reverse-image match, no edit trace)."
          : null,
    };
  },
});
