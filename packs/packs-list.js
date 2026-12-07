const packList = [
  {
    title: "Wet Fart",
    description: "Plays a wet fart meme sound on player death.",
    img: "/images/icons/wet_fart_sound.png",
    curseforge: "https://www.curseforge.com/minecraft/texture-packs/wet-fart",
    modrinth: "https://modrinth.com/resourcepack/wet-fart",
    link: "/packs/wet-fart/"
  },
  {
    title: "Yippee Ghastling!",
    description: "Ghastlings say yippee!",
    img: "/images/icons/yippee_ghastling.png",
    curseforge: "https://www.curseforge.com/minecraft/texture-packs/yippee-ghastling",
    modrinth: "https://modrinth.com/resourcepack/yippee-ghastling",
    link: "/packs/yippee-ghastling/"
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = packList;
} else if (typeof renderModCards === 'function') {
  renderModCards(packList);
}
