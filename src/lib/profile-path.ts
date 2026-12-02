// Static app routes take precedence over username routes.
export const appSegments = new Set("about account admin affiliate announcements api auth cart checkout deals escrow feeds forums help marketplace members messages moderation notifications onboarding privacy rules safety search security sell seller sellers settings staff support terms threads welcome _next fonts morpho".split(" "));
const sections = new Set(["threads", "posts", "reputation", "vouches", "about", "activity"]);

export function isProfilePath(path: string) {
  const match = /^\/([a-z0-9_.]{3,30})(?:\/([a-z]+))?\/?$/i.exec(path);
  return !!match && !appSegments.has(match[1].toLowerCase()) && (!match[2] || sections.has(match[2]));
}

export function isForumPreviewPath(path: string) {
  return path === "/" || /^\/forums(?:\/[^/]+)?\/?$/.test(path) || /^\/threads\/[0-9]+\/[^/]+\/?$/.test(path);
}
