export const names = {
  home: "Home",
  services: "Services",
  technology: "Technology",
  industries: "Industries",
  projects: "Projects",
  privacy: "Privacy",
  approach: "Approach",
  about: "About",
  team: "Team",
  contact: "Contact",
};
export type Section = keyof typeof names;
export const pages = Object.keys(names) as Section[];
export const pathFor = (k: Section) => (k === "home" ? "/" : "/" + k + "/");
