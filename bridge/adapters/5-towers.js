function (gc, fromHub, read, write) {
  // Perfil do 5 Towers: localStorage '5towers_guild_profile_v1' =
  // { name, avatar (data URL), coins, theme, unlockedCardbacks,
  //   equippedCardback, unlockedFrames, equippedFrame, unlockedMedals,
  //   lastBonusDate }. O adaptador só mexe em name/avatar: moedas, temas,
  //   lojinha e medalhas ficam intactos. Semear o perfil já pula o onboarding
  // (o jogo só o abre quando não há perfil salvo).
  var K = '5towers_guild_profile_v1';
  var cur = read(K);
  if (!cur || typeof cur !== 'object') cur = null;
  if (cur && cur.name && !fromHub) return;
  var next = Object.assign({}, cur || {});
  next.name = gc.n;
  if (gc.p) {
    next.avatar = gc.p;
  } else if (gc.e) {
    // Avatar SVG com o emoji do hub (o jogo não expõe makeAvatarSvgUrl aqui:
    // o bridge roda no <head>, antes do script do jogo).
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">'
      + '<rect width="128" height="128" rx="64" fill="#d97706"/>'
      + '<circle cx="64" cy="64" r="58" fill="none" stroke="#fde047" stroke-opacity="0.65" stroke-width="3"/>'
      + '<text x="64" y="78" font-size="56" text-anchor="middle">' + gc.e + '</text></svg>';
    try { next.avatar = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg); } catch (e) { /* mantém avatar atual */ }
  }
  write(K, next);
}
