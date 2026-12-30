/*
  ============================================================
  SITE CONTENT
  Everything you see on the page is written here. Edit this
  file, save, commit, and the site updates within a minute.
  Text may contain small bits of HTML, e.g.
  <span class="kw">gradient keyword</span>
  ============================================================
*/
const SITE = {

  // ---------- projects ----------
  // Nothing about the projects is public: names, details and art are encrypted in vault/ (see README).
  // title: null shows the title as "name = null"
  // Drawn as a stack: the LAST project in this list is the top of the stack.
  projects: [
    { id: "project-1", tab: "unnamed", title: null }
  ],

  // ---------- 3d ----------
  // Nothing about the pieces is public. title: null shows "unnamed piece".
  threeD: [
    { id: "piece-1", title: null },
    { id: "piece-2", title: null }
  ],

  // ---------- diary ----------
  // A linked list: put NEW entries at the TOP. Dates as YYYY-MM-DD.
  // locked: true hides the entry's title and text until the password is typed (its words never go in this file).
  diary: [
    { id: "entry-4", date: "2026-12-30", locked: true },
    { id: "entry-3", date: "2026-12-29", locked: true },
    { id: "entry-2", date: "2026-12-28", locked: true },
    { date: "2026-12-15", title: "Starting this site", text: "Decided to build my own personal page from scratch and host it on GitHub Pages." },
    { id: "entry-1", date: "2026-12-10", locked: true }
  ],

  // ---------- about ----------
  // shown as the fields of a Java object. value: shown as text. kind: "str" (in quotes) or "num"
  about: {
    fields: [
      ["alias", "numnum", "str"],
      ["age", "21", "num"],
      ["location", "Germany", "str"],
      ["occupation", "first-year computer science student", "str"],
      ["focus", "game development in Unreal Engine", "str"]
    ],
    text: "I study computer science and build games on the side."
  },

  // ---------- education ----------
  // grade: "null" until there is one
  education: {
    program: "computer science",
    term: "semester 1",
    courses: [
      { name: "Concepts of Programming", grade: "null" },
      { name: "Computer Architecture", grade: "null" },
      { name: "Higher Mathematics 1", grade: "null" }
    ]
  },

  // ---------- attributes ----------
  // shown like a game character sheet. lv: 0 to 10 (filled bar segments). via: where it was learned ("education" or "self-taught"). note: one short line.
  // SAMPLE VALUES: change lv and note to your own.
  attributes: {
    title: "game developer",
    stats: [
      { name: "Java", tag: "INT", lv: 4, via: "education", note: "OOP, first semester" },
      { name: "Blender", tag: "ART", lv: 6, via: "self-taught", note: "modelling, materials, animation" },
      { name: "C++", tag: "INT", lv: 3, via: "self-taught", note: "Unreal gameplay code" },
      { name: "Blueprints", tag: "DEX", lv: 6, via: "self-taught", note: "prototyping game systems" },
      { name: "Unreal Engine", tag: "WIS", lv: 5, via: "self-taught", note: "levels, materials, gameplay" },
      { name: "Game design", tag: "CHA", lv: 5, via: "self-taught", note: "systems, pacing" }
    ]
  },

  // ---------- links (footer buttons) ----------
  // put the profile address in url. An empty url shows the button greyed out as "soon".
  links: [
    { id: "instagram", name: "Instagram", url: "" },
    { id: "discord", name: "Discord", url: "https://discord.com/users/278583218653888512" },
    { id: "artstation", name: "ArtStation", url: "" },
    { id: "youtube", name: "YouTube", url: "" },
    { id: "sketchfab", name: "Sketchfab", url: "" },
    { id: "itchdotio", name: "itch.io", url: "" },
    { id: "github", name: "GitHub", url: "" },
    { id: "x", name: "X", url: "" }
  ],

  // ---------- sources ----------
  // shown as:  import <name>."<what>";
  sources: [
    { group: "engines and tools", items: [["engine", "Unreal Engine 5"], ["dcc", "Blender"], ["characters", "Daz 3D"]] },
    { group: "learning", items: [["docs", "Unreal Engine documentation"], ["docs", "Blender manual"], ["community", "Devlogs and talks from other indie developers"]] },
    { group: "inspiration", items: [["games", "Other indie games and how they were made"]] }
  ],

  // ---------- beliefs ----------
  // constant: shown as  public static final boolean CONSTANT = true;
  beliefs: [
    { constant: "MECHANICS_MEAN_SOMETHING", title: "Mechanics should mean something", text: "A system in a game should say something about the world it simulates, not just fill a menu." },
    { constant: "SCOPE_SMALL_FINISH", title: "Small scope, finished", text: "One complete level teaches more than ten half-built ones." },
    { constant: "LEARN_BY_BUILDING", title: "Learn by building", text: "The fastest way to understand a concept is to turn it into something playable." }
  ]
};
