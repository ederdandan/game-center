function (gc, fromHub, read, write) {
  // Perfil do Battle Matemática: localStorage 'bm_profile' = { name, icon, photo }.
  // icon é qualquer emoji (o jogo renderiza profile.icon direto); photo é
  // data URL de foto da galeria/câmera (renderizada com prioridade sobre o ícone).
  // Sem flag de perfil criado: o onboarding aparece só quando não há perfil,
  // então semear o perfil já pula o onboarding. Stats ('bm_stats') e tema
  // ('bm_theme') ficam em chaves separadas e nunca são tocados aqui.
  var K = 'bm_profile';
  var cur = read(K);
  if (!cur || typeof cur !== 'object') cur = null;
  if (cur && cur.name && !fromHub) return;
  var next = Object.assign({}, cur || {});
  next.name = gc.n;
  if (gc.p) {
    next.photo = gc.p;
    if (gc.e) next.icon = gc.e;
  } else if (gc.e) {
    next.icon = gc.e;
    next.photo = null;
  }
  if (!next.icon) next.icon = '🎮';
  if (!('photo' in next)) next.photo = null;
  write(K, next);
}
