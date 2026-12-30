/* Ink Penguins site config — edit these values before launch. */
window.INK_CONFIG = {
  projectName: "Ink Penguins",
  xHandle: "Inkpenguins",
  // Paste the full pinned-post URL here, e.g. https://x.com/Inkpenguins/status/1234567890
  pinnedPostUrl: "https://x.com/Inkpenguins",
  // Google Apps Script backend: paste the Web app /exec URL here, e.g.
  // "https://script.google.com/macros/s/AKfycb.../exec"
  // Leave blank only when using the included Node server locally.
  apiBase: "https://script.google.com/macros/s/AKfycbyBlIBpDg0YRaqU7C9BcgstiY09twwCkyqHAYur4zv6mZqt1tirL73kggFlXhBDPxkcQw/exec",
  taskDelaySeconds: 5,
  tasks: [
    {
      id: "follow",
      title: "Follow @Inkpenguins",
      description: "So you hear about the list first.",
      action: "Follow"
    },
    {
      id: "like",
      title: "Like the pinned post",
      description: "One tap on the pinned post.",
      action: "Like"
    },
    {
      id: "repost",
      title: "Repost the pinned post",
      description: "Spread the word. More penguins, better odds.",
      action: "Repost"
    },
    {
      id: "comment",
      title: "Tag 2 friends in the comments",
      description: "Pick two friends who should waddle in with you.",
      action: "Tag"
    }
  ]
};
