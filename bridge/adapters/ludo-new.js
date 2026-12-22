function (gc, fromHub, read, write) {
  // Ludo New (com servidor, ludo-new.pages.dev): localStorage
  // 'ludo-new:profile' = { name, avatar }. Conta/ranking do servidor ficam
  // em 'ludo-new:account' e nunca são tocados pela ponte.
  var K = 'ludo-new:profile';
  var cur = read(K);
  if (!cur || typeof cur !== 'object') cur = null;
  var has = !!(cur && typeof cur.name === 'string' && cur.name.trim());
  if (has && !fromHub) return;
  var next = Object.assign({ avatar: '😀' }, cur || {}, { name: gc.n });
  if (gc.p) next.avatar = gc.p;
  else if (gc.e) next.avatar = gc.e;
  write(K, next);
}
