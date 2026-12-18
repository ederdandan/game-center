function (gc, fromHub, read, write) {
  // Mahjong de Empurrar: localStorage 'mahjong_empurrar_profile_v1' =
  // { name, avatar (data URL ou emoji) }. O adaptador só mexe em nome/avatar;
  // preferências, tema e partida salva ficam em chaves próprias do jogo.
  var K = 'mahjong_empurrar_profile_v1';
  var cur = read(K);
  if (!cur || typeof cur !== 'object') cur = null;
  if (cur && cur.name && !fromHub) return; // acesso direto com perfil: não sobrescreve
  var next = Object.assign({}, cur || {});
  next.name = gc.n.slice(0, 16);
  if (gc.p) {
    next.avatar = gc.p;
  } else if (gc.e) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">'
      + '<rect width="128" height="128" rx="64" fill="#0d4a36"/>'
      + '<circle cx="64" cy="64" r="58" fill="none" stroke="#facc15" stroke-opacity="0.65" stroke-width="3"/>'
      + '<text x="64" y="78" font-size="56" text-anchor="middle">' + gc.e.replace(/[<>&"]/g, '') + '</text></svg>';
    try { next.avatar = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg); } catch (e) { /* mantém avatar atual */ }
  }
  write(K, next);
}
