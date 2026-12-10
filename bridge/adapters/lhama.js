function (gc, fromHub, read, write) {
  // LHAMA: localStorage 'lhama_oficial_profile_v3' = userProfile {name, avatarType, avatarValue, ...}
  // avatarType 'img' aceita foto JPEG do hub; senão emoji vira SVG com a letra; senão mantém o avatar atual.
  var K = 'lhama_oficial_profile_v3';
  var cur = read(K);
  if (!cur || typeof cur !== 'object') cur = null;
  if (cur && cur.name && !fromHub) return; // acesso direto com perfil: não sobrescreve
  var next = Object.assign({ coins: 150, theme: 'classico-oficial', easyRead: false, visualAid: true,
    equippedBack: 'back-style-oficial', equippedSkin: 'skin-chullo', equippedTitle: 'Novato da Lhama',
    unlockedItems: ['back-style-oficial', 'skin-chullo', 'Novato da Lhama'],
    stats: { played: 0, wins: 0, streak: 0, bestStreak: 0, knockouts: 0, zeroPointWins: 0 },
    claimedAchievements: [] }, cur || {});
  next.name = gc.n.slice(0, 16);
  if (gc.p) { next.avatarType = 'img'; next.avatarValue = gc.p; }
  else if (gc.e) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e6007e"/><text x="50" y="72" font-size="52" text-anchor="middle">' + gc.e.replace(/[<>&"]/g, '') + '</text></svg>';
    next.avatarType = 'svg'; next.avatarValue = svg;
  }
  write(K, next);
}
