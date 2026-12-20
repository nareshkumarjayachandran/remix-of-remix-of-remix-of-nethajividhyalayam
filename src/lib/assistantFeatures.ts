import { websiteFeatures } from "../../supabase/functions/school-chat/websiteKnowledge";

/** Use the same reviewed public instructions when the assistant cannot reach its service. */
export function offlineFeatureAnswer(query: string): string | null {
  const aliases: [RegExp, string][] = [
    [/presentation.{0,12}tour|animated.{0,12}presentation|parent q\s*&?\s*a|speaker notes/i, "animated-presentation"],
    [/kingfisher|flying bird|website bird|bird tour|bird guide/i, "kingfisher-guide"],
    [/live.translat|nethaji translat|headphone interpreter/i, "live-translator"],
    [/spoken english|sparky/i, "spoken-english"],
    [/worksheet/i, "worksheet-maker"],
    [/question paper/i, "question-paper"],
    [/kindle|voice reader/i, "kindle-reader"],
    [/parents.{0,12}gallery|album passcode/i, "parents-gallery"],
    [/celebration studio|banner studio|daily broadcast/i, "celebration-studio"],
    [/feedesk|fee desk/i, "feedesk"],
  ];
  const id = aliases.find(([pattern]) => pattern.test(query))?.[1];
  const feature = websiteFeatures.find((item) => item.id === id);
  return feature ? `📶 Offline guide: **${feature.title}**\n\n${feature.description}\n\n${feature.usage}\n\n[Open ${feature.title}](${feature.path})` : null;
}