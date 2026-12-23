// The list of tools. The front page draws its cards from this and every page draws its menu from it.
// link is relative to the flows/ folder. See README.md for how to add one.
window.TOOLS = [
  {
    name: "Wallet to wallet",
    link: "wallet/",
    description: "Give two sets of addresses and see how much real bitcoin went from the first to the second, with the routes it took.",
  },
  {
    name: "Rule playground",
    link: "play/",
    description: "Make up a few transactions and watch where each coin goes under four different tracing rules.",
  },
  {
    name: "The first 10,000 blocks",
    link: "chain/",
    description: "Real bitcoin. Pick any output unspent after block 9,999 and see which blocks mined the coins in it.",
  },
];
