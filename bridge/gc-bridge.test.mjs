// Testes da ponte SSO: node --test bridge/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { buildBlock } from './inject.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAMES = readdirSync(join(here, 'adapters')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
const HUB_KEY = 'gc_player_profile';

function scriptFor(game) {
  const block = buildBlock(readFileSync(join(here, 'adapters', game + '.js'), 'utf8'));
  return block.slice(block.indexOf('<script>') + 8, block.lastIndexOf('</script>'));
}

function encode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Executa a ponte num ambiente falso de navegador.
function run(game, { url = 'https://ederdandan.github.io/' + game + '/', storage = {}, throwingStorage = false } = {}) {
  const store = new Map(Object.entries(storage));
  const u = new URL(url);
  const loc = { pathname: u.pathname, search: u.search, hash: u.hash };
  let replaced = null;
  const localStorage = {
    getItem: k => { if (throwingStorage) throw new Error('blocked'); return store.has(k) ? store.get(k) : null; },
    setItem: (k, v) => { if (throwingStorage) throw new Error('blocked'); store.set(k, String(v)); },
  };
  const window = { localStorage };
  const ctx = {
    window, localStorage, location: loc, atob: s => Buffer.from(s, 'base64').toString('latin1'), TextDecoder,
    history: { state: null, replaceState: (_s, _t, next) => { replaced = next; } },
  };
  vm.runInNewContext(scriptFor(game), ctx);
  return { store: Object.fromEntries(store), replaced, player: window.GC_PLAYER };
}

const HUB = { v: 1, id: 'gc_abc', n: 'Eder', c: '#8a2be2', e: '🦊', ts: 1 };
const PHOTO = 'data:image/jpeg;base64,' + 'A'.repeat(400);

// Perfis já existentes em cada jogo (com stats/ids que nunca podem sumir).
const EXISTING = {
  snake: { serpente_arena_profile_v1: { name: 'Cobra', avatar: { type: 'emoji', value: '🐉' }, extra: 1 } },
  dobro: { sobrecarga2x_profile: { name: 'Dobra', avatar: 'preset:bolt' } },
  pife: { pife_varanda_profile_v3: { name: 'Pifeiro', avatarId: 'owl', photoDataUrl: null, theme: 'x', wins: 7, games: 9, matchesWon: 2, registered: true } },
  'taco-chaos': { taco_chaos_user: { userId: 'usr_keep', name: 'Taco', avatar: '🌮', stats: { matches: 3, wins: 1, slaps: 9 }, loggedIn: true } },
  ludo: { 'ludo:profile': { name: 'Ludista', avatar: '🐼' } },
  'ludo-new': { 'ludo-new:profile': { name: 'Ludista Novo', avatar: '🐼' }, 'ludo-new:account': { id: 'acc_keep', secret: 'segredo' } },
  adivinha: { 'adv-name': 'Adivinho' },
  murdoku: { murdoku_v2: { profile: { name: 'Inspetor', icon: '🎩', photo: null, createdAt: 5 }, solved: { a: 1 }, theme: 'noir' } },
  'trinca-oculta': { 'trinca-oculta.profiles.v1': { activeId: 'p1', profiles: [{ id: 'p1', name: 'Trinqueiro', avatar: { type: 'emoji', value: '🙂' }, stats: { played: 4, wins: 2, losses: 2, draws: 0 }, createdAt: 1 }] } },
  'olho-vivo': {},
  bandit: { fuga_cela_profile_v1: { name: 'Capitão', avatar: '<svg viewBox="0 0 64 64"></svg>' } },
  hitori: { monolito_hitori_profile_v1: { name: 'Explorador', avatar: 'data:image/jpeg;base64,BBBB' } },
  murdle: { dossie_noir_profile_v2: { name: 'Inspetor', avatar: '<svg viewBox="0 0 64 64"></svg>' } },
  soroban: { soroban_mestre_profile_v1: { name: 'Mestre', avatar: '<svg viewBox="0 0 64 64"></svg>' } },
  kakuro: { abaco_zen_kakuro_v1: { onboarded: true, profile: { name: 'Zen', avatarType: 'svg', avatarVal: 'zen2' }, coins: 333, streak: 4, theme: 'sumi', unlocks: { vipAvatars: true } } },
  pacman: { eclipse_maze_profile_v1: { nickname: 'Vulto', avatar: 'data:image/jpeg;base64,CCCC' } },
  'palavra-cruzada': { almanaque_letra_pwa_v2: { profile: { name: 'Leitor', icon: '📚', photo: null }, coins: 77, completed: { ws_1: true }, theme: 'moleskine', shop: { goldFrame: true } } },
  truco: { truco_raiz_profile_v1: { name: 'Zapeiro', avatarId: 'bull', photoDataUrl: null, theme: 'fazenda', wins: 5, games: 8, muted: true } },
  'git-flow-game': { git_flow_aventura_v1: { created: true, name: 'Dev', picType: 'avatar', picVal: 'git', coins: 40, stars: { 1: 3 }, maxStage: 5 } },
  runaquest: { runaquest_floating_islands_v1: { profile: { created: true, name: 'Runa', avatarType: 'icon', avatarValue: '🐉' }, coins: 900, completedLevels: { 1: 3 }, selectedHero: 'kitsu' } },
  enigma: { enigma_io_sha256_v2: { profile: { created: true, name: 'Agente X', avatarType: 'icon', avatarValue: '🕵️' }, coins: 260, solvedCases: { 1: true }, purchasedItems: ['lens'], notes: { 1: 'x' }, theme: 'noir' } },
  'enigma-rede': { voidbreach_proto_zero_v3: { profile: { created: true, name: 'Ghost', avatarType: 'icon', avatarValue: '👾' }, coins: 480, solvedNodes: { 1: 'p1' }, unlockedHints: { 1: true }, purchasedItems: ['f1'], equippedFrame: 'f1', notes: { 1: 'x' }, theme: 'crimson', sig: 'SIG' } },
  'wordle-catholic': { verbum_catolico_ux_v4: { profile: { name: 'Peregrino', avatar: { type: 'icon', value: 'pomba' } }, coins: 50, stats: { played: 9, won: 6, streak: 2, maxStreak: 3 } } },
  'battle-wordle': { bw_profile: { name: 'Luna', icon: '🌙', photo: null } },
  'battle-math': { bm_profile: { name: 'Luna', icon: '🌙', photo: null } },
  lhama: { lhama_oficial_profile_v3: { name: 'Lhameiro', avatarType: 'svg', avatarValue: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>', coins: 250, theme: 'classico-oficial', easyRead: false, visualAid: true, equippedBack: 'back-style-oficial', equippedSkin: 'skin-chullo', equippedTitle: 'Novato da Lhama', unlockedItems: ['back-style-oficial', 'skin-chullo', 'Novato da Lhama'], stats: { played: 12, wins: 4, streak: 2, bestStreak: 3, knockouts: 1, zeroPointWins: 1 }, claimedAchievements: [] } },
  'mahjong-de-empurrar': { mahjong_empurrar_profile_v1: { name: 'Empurrador', avatar: 'data:image/svg+xml;utf8,peca' } },
  '5-towers': { '5towers_guild_profile_v1': { name: 'Arquiteto', avatar: 'data:image/svg+xml;utf8,torre', coins: 150, theme: 'classico', unlockedCardbacks: ['classic'], equippedCardback: 'classic', unlockedFrames: ['frame-classic'], equippedFrame: 'frame-classic', unlockedMedals: [], lastBonusDate: '2026-12-10' } },
};
const ser = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));

for (const game of GAMES) {
  test(`${game}: acesso direto sem hub não toca em nada`, () => {
    const storage = ser(EXISTING[game]);
    const r = run(game, { storage });
    assert.deepEqual(r.store, storage);
    assert.equal(r.replaced, null);
    assert.equal(r.player, undefined);
  });

  test(`${game}: convite direto (?room= e #sala=) intacto`, () => {
    const storage = ser(EXISTING[game]);
    const r = run(game, { url: `https://ederdandan.github.io/${game}/?room=XYZ#sala=TACO5`, storage });
    assert.deepEqual(r.store, storage);
    assert.equal(r.replaced, null);
  });

  test(`${game}: perfil próprio do jogo é respeitado mesmo com hub salvo`, () => {
    const storage = { ...ser(EXISTING[game]), [HUB_KEY]: JSON.stringify(HUB) };
    const r = run(game, { storage });
    assert.deepEqual(r.store, storage);
    assert.equal(r.player.n, 'Eder');
  });

  test(`${game}: vindo do hub limpa só gc_profile e preserva ?room/#sala`, () => {
    const r = run(game, { url: `https://ederdandan.github.io/${game}/?room=XYZ#sala=AB12&gc_profile=${encode(HUB)}` });
    assert.equal(r.replaced, `/${game}/?room=XYZ#sala=AB12`);
    assert.equal(JSON.parse(r.store[HUB_KEY]).n, 'Eder');
  });

  test(`${game}: payload inválido ou storage bloqueado não quebra`, () => {
    const r = run(game, { url: `https://ederdandan.github.io/${game}/#gc_profile=%%%lixo` });
    assert.equal(r.replaced, `/${game}/`);
    assert.equal(r.store[HUB_KEY], undefined);
    assert.doesNotThrow(() => run(game, { url: `https://ederdandan.github.io/${game}/#gc_profile=${encode(HUB)}`, throwingStorage: true }));
  });
}

test('validação: nome com HTML é limpo, cor e foto inválidas descartadas', () => {
  const evil = { v: 1, id: 'x', n: '<img src=x onerror=alert(1)>Zé', c: 'red;', p: 'data:text/html,oi', e: '"><b>', ts: 1 };
  const r = run('olho-vivo', { url: `https://ederdandan.github.io/olho-vivo/#gc_profile=${encode(evil)}` });
  const p = JSON.parse(r.store[HUB_KEY]);
  assert.ok(!/[<>]/.test(p.n));
  assert.equal(p.c, undefined);
  assert.equal(p.p, undefined);
  assert.equal(p.e, undefined);
});

test('nome com acento e emoji sobrevive ao Base64URL (UTF-8)', () => {
  const r = run('olho-vivo', { url: `https://ederdandan.github.io/olho-vivo/#gc_profile=${encode({ ...HUB, n: 'João 🎮' })}` });
  assert.equal(JSON.parse(r.store[HUB_KEY]).n, 'João 🎮');
});

// Resultados específicos por jogo quando vem do hub (merge, nunca perde stats/ids).
const fromHub = (game, hub = HUB) => run(game, { url: `https://ederdandan.github.io/${game}/#gc_profile=${encode(hub)}`, storage: ser(EXISTING[game]) });
const seed = (game, hub = HUB) => run(game, { storage: { [HUB_KEY]: JSON.stringify(hub) } });
const get = (r, k) => JSON.parse(r.store[k]);

test('snake: merge e semeadura', () => {
  const a = get(fromHub('snake'), 'serpente_arena_profile_v1');
  assert.deepEqual(a, { name: 'Eder', avatar: { type: 'emoji', value: '🦊' }, extra: 1 });
  const b = get(seed('snake', { ...HUB, e: '🎮', p: PHOTO }), 'serpente_arena_profile_v1');
  assert.deepEqual(b.avatar, { type: 'photo', value: PHOTO });
});

test('dobro: mantém preset (emoji não existe no jogo), aceita foto', () => {
  assert.deepEqual(get(fromHub('dobro'), 'sobrecarga2x_profile'), { name: 'Eder', avatar: 'preset:bolt' });
  assert.equal(get(seed('dobro'), 'sobrecarga2x_profile').avatar, 'preset:sun');
  assert.equal(get(seed('dobro', { ...HUB, p: PHOTO }), 'sobrecarga2x_profile').avatar, PHOTO);
});

test('pife: preserva vitórias e tema, mapeia emoji para avatarId', () => {
  const a = get(fromHub('pife'), 'pife_varanda_profile_v3');
  assert.equal(a.wins, 7); assert.equal(a.games, 9); assert.equal(a.theme, 'x');
  assert.equal(a.avatarId, 'fox'); assert.equal(a.name, 'Eder'); assert.equal(a.registered, true);
  const b = get(seed('pife'), 'pife_varanda_profile_v3');
  assert.equal(b.registered, true); assert.equal(b.avatarId, 'fox');
});

test('pife: perfil não registrado (padrão) é semeado no acesso direto', () => {
  const storage = { pife_varanda_profile_v3: JSON.stringify({ name: 'Jogador', registered: false, wins: 1 }), [HUB_KEY]: JSON.stringify(HUB) };
  const p = get(run('pife', { storage }), 'pife_varanda_profile_v3');
  assert.equal(p.name, 'Eder'); assert.equal(p.wins, 1);
});

test('taco-chaos: preserva userId/stats; cria userId e loggedIn na semeadura', () => {
  const a = get(fromHub('taco-chaos'), 'taco_chaos_user');
  assert.equal(a.userId, 'usr_keep'); assert.deepEqual(a.stats, { matches: 3, wins: 1, slaps: 9 }); assert.equal(a.avatar, '🦊');
  const b = get(seed('taco-chaos'), 'taco_chaos_user');
  assert.match(b.userId, /^usr_[a-z0-9]+$/); assert.equal(b.loggedIn, true);
});

test('ludo / ludo-new / adivinha: nome e avatar', () => {
  assert.deepEqual(get(fromHub('ludo'), 'ludo:profile'), { name: 'Eder', avatar: '🦊' });
  const novo = fromHub('ludo-new');
  assert.deepEqual(get(novo, 'ludo-new:profile'), { name: 'Eder', avatar: '🦊' });
  assert.deepEqual(get(novo, 'ludo-new:account'), { id: 'acc_keep', secret: 'segredo' }); // conta do servidor intacta
  assert.equal(get(fromHub('adivinha'), 'adv-name'), 'Eder');
  assert.equal(get(seed('adivinha'), 'adv-name'), 'Eder');
});

test('murdoku: só muda o profile, preserva progresso; respeita migração legada', () => {
  const a = get(fromHub('murdoku'), 'murdoku_v2');
  assert.deepEqual(a.solved, { a: 1 }); assert.equal(a.theme, 'noir');
  assert.equal(a.profile.name, 'Eder'); assert.equal(a.profile.icon, '🦊');
  const keep = get(fromHub('murdoku', { ...HUB, e: '🎮' }), 'murdoku_v2');
  assert.equal(keep.profile.icon, '🎩'); // emoji fora da lista: mantém o ícone do jogo
  assert.equal(a.profile.createdAt, 5);
  const legacy = { murdoku_pwa_v1: JSON.stringify({ profile: { name: 'Velho' } }), [HUB_KEY]: JSON.stringify(HUB) };
  assert.equal(run('murdoku', { storage: legacy }).store.murdoku_v2, undefined);
});

test('trinca-oculta: reaproveita perfil de mesmo nome, senão cria gc-hub ativo', () => {
  const a = get(fromHub('trinca-oculta'), 'trinca-oculta.profiles.v1');
  assert.equal(a.profiles.length, 2); assert.equal(a.activeId, 'gc-hub'); assert.equal(a.profiles[0].stats.played, 4);
  const b = get(fromHub('trinca-oculta', { ...HUB, n: 'TRINQUEIRO' }), 'trinca-oculta.profiles.v1');
  assert.equal(b.profiles.length, 1); assert.equal(b.activeId, 'p1'); assert.equal(b.profiles[0].stats.wins, 2);
  const c = get(seed('trinca-oculta'), 'trinca-oculta.profiles.v1');
  assert.equal(c.profiles.length, 1); assert.equal(c.activeId, 'gc-hub');
});

const isEmojiImg = (v, e = '🦊') => typeof v === 'string' && v.startsWith('data:image/svg+xml,') && decodeURIComponent(v).includes(e);

test('bandit / hitori / murdle / soroban: { name, avatar } com emoji em SVG ou foto', () => {
  for (const [game, k] of [['bandit', 'fuga_cela_profile_v1'], ['hitori', 'monolito_hitori_profile_v1'], ['murdle', 'dossie_noir_profile_v2'], ['soroban', 'soroban_mestre_profile_v1']]) {
    const a = get(fromHub(game), k);
    assert.equal(a.name, 'Eder'); assert.ok(isEmojiImg(a.avatar), game);
    assert.equal(get(seed(game, { ...HUB, p: PHOTO }), k).avatar, PHOTO);
  }
});

test('kakuro: preserva moedas/tema/desbloqueios; semeia onboarded', () => {
  const a = get(fromHub('kakuro'), 'abaco_zen_kakuro_v1');
  assert.equal(a.coins, 333); assert.equal(a.theme, 'sumi'); assert.deepEqual(a.unlocks, { vipAvatars: true });
  assert.equal(a.profile.name, 'Eder'); assert.equal(a.profile.avatarType, 'image'); assert.ok(isEmojiImg(a.profile.avatarVal));
  const b = get(seed('kakuro', { ...HUB, p: PHOTO }), 'abaco_zen_kakuro_v1');
  assert.equal(b.onboarded, true); assert.equal(b.profile.avatarVal, PHOTO);
});

test('kakuro: estado não concluído (onboarded false) recebe o perfil no acesso direto', () => {
  const storage = { abaco_zen_kakuro_v1: JSON.stringify({ onboarded: false, profile: { name: 'Mestre Zen' }, coins: 120 }), [HUB_KEY]: JSON.stringify(HUB) };
  const p = get(run('kakuro', { storage }), 'abaco_zen_kakuro_v1');
  assert.equal(p.profile.name, 'Eder'); assert.equal(p.coins, 120); assert.equal(p.onboarded, true);
});

test('pacman: nickname + avatar sempre imagem', () => {
  const a = get(fromHub('pacman'), 'eclipse_maze_profile_v1');
  assert.equal(a.nickname, 'Eder'); assert.ok(isEmojiImg(a.avatar));
  assert.equal(get(seed('pacman', { ...HUB, p: PHOTO }), 'eclipse_maze_profile_v1').avatar, PHOTO);
});

test('palavra-cruzada: preserva moedas/progresso/loja; emoji direto no icon', () => {
  const a = get(fromHub('palavra-cruzada'), 'almanaque_letra_pwa_v2');
  assert.equal(a.coins, 77); assert.deepEqual(a.completed, { ws_1: true }); assert.deepEqual(a.shop, { goldFrame: true });
  assert.deepEqual(a.profile, { name: 'Eder', icon: '🦊', photo: null });
  const b = get(seed('palavra-cruzada', { ...HUB, p: PHOTO }), 'almanaque_letra_pwa_v2');
  assert.equal(b.profile.photo, PHOTO);
});

test('wordle-catholic: preserva stats; avatar vira { type: image }', () => {
  const a = get(fromHub('wordle-catholic'), 'verbum_catolico_ux_v4');
  assert.deepEqual(a.stats, { played: 9, won: 6, streak: 2, maxStreak: 3 }); assert.equal(a.coins, 50);
  assert.equal(a.profile.name, 'Eder'); assert.equal(a.profile.avatar.type, 'image'); assert.ok(isEmojiImg(a.profile.avatar.value));
  assert.deepEqual(get(seed('wordle-catholic', { ...HUB, p: PHOTO }), 'verbum_catolico_ux_v4').profile.avatar, { type: 'image', value: PHOTO });
});

test('truco: preserva vitórias/tema/som, mapeia emoji; perfil padrão "Violeiro" é semeado', () => {
  const a = get(fromHub('truco', { ...HUB, e: '🤠' }), 'truco_raiz_profile_v1');
  assert.deepEqual(a, { name: 'Eder', avatarId: 'cowboy', photoDataUrl: null, theme: 'fazenda', wins: 5, games: 8, muted: true });
  assert.equal(get(fromHub('truco'), 'truco_raiz_profile_v1').avatarId, 'bull'); // 🦊 fora da lista: mantém
  const storage = { truco_raiz_profile_v1: JSON.stringify({ name: 'Violeiro', avatarId: 'cowboy', photoDataUrl: null, theme: 'boteco', wins: 0, games: 0 }), [HUB_KEY]: JSON.stringify({ ...HUB, p: PHOTO }) };
  const b = get(run('truco', { storage }), 'truco_raiz_profile_v1');
  assert.equal(b.name, 'Eder'); assert.equal(b.photoDataUrl, PHOTO); assert.equal(b.theme, 'boteco');
});

test('git-flow-game: preserva moedas/estrelas/fases; avatar vira imagem; semeia created', () => {
  const a = get(fromHub('git-flow-game'), 'git_flow_aventura_v1');
  assert.equal(a.coins, 40); assert.deepEqual(a.stars, { 1: 3 }); assert.equal(a.maxStage, 5);
  assert.equal(a.name, 'Eder'); assert.equal(a.picType, 'image'); assert.ok(isEmojiImg(a.picVal));
  const b = get(seed('git-flow-game', { ...HUB, p: PHOTO }), 'git_flow_aventura_v1');
  assert.equal(b.created, true); assert.equal(b.picVal, PHOTO);
});

test('runaquest: preserva fases/moedas/herói; emoji direto no avatarValue', () => {
  const a = get(fromHub('runaquest'), 'runaquest_floating_islands_v1');
  assert.equal(a.coins, 900); assert.deepEqual(a.completedLevels, { 1: 3 }); assert.equal(a.selectedHero, 'kitsu');
  assert.deepEqual(a.profile, { created: true, name: 'Eder', avatarType: 'icon', avatarValue: '🦊' });
  const b = get(seed('runaquest', { ...HUB, p: PHOTO }), 'runaquest_floating_islands_v1');
  assert.deepEqual(b.profile, { created: true, name: 'Eder', avatarType: 'image', avatarValue: PHOTO });
});

test('enigma: preserva moedas/casos/loja/notas; emoji direto no avatarValue', () => {
  const a = get(fromHub('enigma'), 'enigma_io_sha256_v2');
  assert.equal(a.coins, 260); assert.deepEqual(a.solvedCases, { 1: true }); assert.deepEqual(a.purchasedItems, ['lens']); assert.deepEqual(a.notes, { 1: 'x' });
  assert.deepEqual(a.profile, { created: true, name: 'Eder', avatarType: 'icon', avatarValue: '🦊' });
  const b = get(seed('enigma', { ...HUB, p: PHOTO }), 'enigma_io_sha256_v2');
  assert.deepEqual(b.profile, { created: true, name: 'Eder', avatarType: 'image', avatarValue: PHOTO });
});

test('enigma-rede: só troca o profile do v3 (sig intacta); sem v3 semeia pelo legado v2', () => {
  const a = get(fromHub('enigma-rede'), 'voidbreach_proto_zero_v3');
  assert.equal(a.coins, 480); assert.equal(a.sig, 'SIG'); assert.deepEqual(a.solvedNodes, { 1: 'p1' }); assert.deepEqual(a.purchasedItems, ['f1']);
  assert.equal(a.equippedFrame, 'f1'); assert.deepEqual(a.notes, { 1: 'x' }); assert.equal(a.theme, 'crimson');
  assert.deepEqual(a.profile, { created: true, name: 'Eder', avatarType: 'icon', avatarValue: '🦊' });
  const b = seed('enigma-rede', { ...HUB, p: PHOTO });
  assert.equal(b.store.voidbreach_proto_zero_v3, undefined);
  assert.deepEqual(get(b, 'voidbreach_proto_zero_v2'), { profile: { created: true, name: 'Eder', avatarType: 'image', avatarValue: PHOTO } });
  const legacy = { voidbreach_proto_zero_v2: JSON.stringify({ profile: { created: true, name: 'Velho', avatarType: 'icon', avatarValue: '👾' }, theme: 'arctic' }), [HUB_KEY]: JSON.stringify(HUB) };
  assert.equal(run('enigma-rede', { storage: legacy }).store.voidbreach_proto_zero_v2, legacy.voidbreach_proto_zero_v2);
  const c = get(run('enigma-rede', { url: 'https://ederdandan.github.io/enigma-rede/#gc_profile=' + encode(HUB), storage: legacy }), 'voidbreach_proto_zero_v2');
  assert.equal(c.theme, 'arctic'); assert.equal(c.profile.name, 'Eder');
});

test('battle-wordle: merge nome/ícone/foto, sem tocar em stats/tema; semeia e pula o onboarding', () => {
  const a = get(fromHub('battle-wordle'), 'bw_profile');
  assert.deepEqual(a, { name: 'Eder', icon: '🦊', photo: null });
  const b = get(fromHub('battle-wordle', { ...HUB, p: PHOTO }), 'bw_profile');
  assert.deepEqual(b, { name: 'Eder', icon: '🦊', photo: PHOTO });
  const c = get(seed('battle-wordle'), 'bw_profile');
  assert.deepEqual(c, { name: 'Eder', icon: '🦊', photo: null });
  const d = get(seed('battle-wordle', { ...HUB, e: undefined }), 'bw_profile');
  assert.equal(d.icon, '🎮');
  // Sem perfil no jogo e sem hub: nada é criado.
  assert.equal(run('battle-wordle', { storage: {} }).store.bw_profile, undefined);
});

test('battle-math: merge nome/ícone/foto, sem tocar em stats/tema; semeia e pula o onboarding', () => {
  assert.equal(fromHub('battle-math').store.bw_profile, undefined); // chave errada não existe: o perfil é bm_profile
  const p = get(fromHub('battle-math'), 'bm_profile');
  assert.deepEqual(p, { name: 'Eder', icon: '🦊', photo: null });
  const b = get(fromHub('battle-math', { ...HUB, p: PHOTO }), 'bm_profile');
  assert.deepEqual(b, { name: 'Eder', icon: '🦊', photo: PHOTO });
  const c = get(seed('battle-math'), 'bm_profile');
  assert.deepEqual(c, { name: 'Eder', icon: '🦊', photo: null });
  const d = get(seed('battle-math', { ...HUB, e: undefined }), 'bm_profile');
  assert.equal(d.icon, '🎮');
  // Sem perfil no jogo e sem hub: nada é criado.
  assert.equal(run('battle-math', { storage: {} }).store.bm_profile, undefined);
});

test('lhama: merge nome/avatar, sem tocar em moedas/stats; semeia padrões quando não há perfil', () => {
  const a = get(fromHub('lhama'), 'lhama_oficial_profile_v3');
  assert.equal(a.name, 'Eder');
  assert.equal(a.avatarType, 'svg');
  assert.ok(a.avatarValue.includes('🦊'));
  assert.equal(a.coins, 250);
  assert.equal(a.theme, 'classico-oficial');
  assert.deepEqual(a.stats, { played: 12, wins: 4, streak: 2, bestStreak: 3, knockouts: 1, zeroPointWins: 1 });
  assert.deepEqual(a.unlockedItems, ['back-style-oficial', 'skin-chullo', 'Novato da Lhama']);
  assert.deepEqual(a.claimedAchievements, []);
  const b = get(fromHub('lhama', { ...HUB, p: PHOTO }), 'lhama_oficial_profile_v3');
  assert.equal(b.avatarType, 'img'); assert.equal(b.avatarValue, PHOTO); assert.equal(b.coins, 250);
  // Acesso direto com perfil próprio e hub salvo: nada muda.
  const keep = get(run('lhama', { storage: { ...ser(EXISTING.lhama), [HUB_KEY]: JSON.stringify(HUB) } }), 'lhama_oficial_profile_v3');
  assert.deepEqual(keep, EXISTING.lhama.lhama_oficial_profile_v3);
  // Sem perfil no jogo e sem hub: nada é criado.
  assert.equal(run('lhama', { storage: {} }).store.lhama_oficial_profile_v3, undefined);
  // Vindo do hub sem perfil: semeia os padrões com o nome/avatar do hub.
  const d = get(run('lhama', { url: 'https://ederdandan.github.io/lhama/#gc_profile=' + encode(HUB), storage: {} }), 'lhama_oficial_profile_v3');
  assert.equal(d.name, 'Eder'); assert.equal(d.coins, 150); assert.equal(d.theme, 'classico-oficial');
  assert.deepEqual(d.stats, { played: 0, wins: 0, streak: 0, bestStreak: 0, knockouts: 0, zeroPointWins: 0 });
  assert.equal(d.equippedTitle, 'Novato da Lhama');
});
test('5-towers: merge nome/avatar, sem tocar em moedas/tema/lojinha; semeia quando não há perfil', () => {
  const a = get(fromHub('5-towers'), '5towers_guild_profile_v1');
  assert.equal(a.name, 'Eder');
  assert.ok(a.avatar.startsWith('data:image/svg+xml'));
  assert.ok(a.avatar.includes(encodeURIComponent('🦊')));
  assert.equal(a.coins, 150);
  assert.equal(a.theme, 'classico');
  assert.deepEqual(a.unlockedCardbacks, ['classic']);
  assert.equal(a.equippedFrame, 'frame-classic');
  const b = get(fromHub('5-towers', { ...HUB, p: PHOTO }), '5towers_guild_profile_v1');
  assert.equal(b.avatar, PHOTO); assert.equal(b.coins, 150);
  // Acesso direto com perfil próprio e hub salvo: nada muda.
  const keep = get(run('5-towers', { storage: { ...ser(EXISTING['5-towers']), [HUB_KEY]: JSON.stringify(HUB) } }), '5towers_guild_profile_v1');
  assert.deepEqual(keep, EXISTING['5-towers']['5towers_guild_profile_v1']);
  // Sem perfil no jogo e sem hub: nada é criado.
  assert.equal(run('5-towers', { storage: {} }).store['5towers_guild_profile_v1'], undefined);
  // Vindo do hub sem perfil: semeia nome/avatar do hub.
  const d = get(run('5-towers', { url: 'https://ederdandan.github.io/5-towers/#gc_profile=' + encode(HUB), storage: {} }), '5towers_guild_profile_v1');
  assert.equal(d.name, 'Eder'); assert.ok(d.avatar.includes(encodeURIComponent('🦊')));
});

test('mahjong-de-empurrar: merge nome/avatar; semeia quando não há perfil', () => {
  const a = get(fromHub('mahjong-de-empurrar'), 'mahjong_empurrar_profile_v1');
  assert.equal(a.name, 'Eder');
  assert.ok(a.avatar.startsWith('data:image/svg+xml'));
  assert.ok(a.avatar.includes(encodeURIComponent('🦊')));
  const b = get(fromHub('mahjong-de-empurrar', { ...HUB, p: PHOTO }), 'mahjong_empurrar_profile_v1');
  assert.equal(b.avatar, PHOTO);
  const keep = get(run('mahjong-de-empurrar', { storage: { ...ser(EXISTING['mahjong-de-empurrar']), [HUB_KEY]: JSON.stringify(HUB) } }), 'mahjong_empurrar_profile_v1');
  assert.deepEqual(keep, EXISTING['mahjong-de-empurrar'].mahjong_empurrar_profile_v1);
  assert.equal(run('mahjong-de-empurrar', { storage: {} }).store.mahjong_empurrar_profile_v1, undefined);
  const d = get(run('mahjong-de-empurrar', { url: 'https://ederdandan.github.io/mahjong-de-empurrar/#gc_profile=' + encode(HUB), storage: {} }), 'mahjong_empurrar_profile_v1');
  assert.equal(d.name, 'Eder'); assert.ok(d.avatar.includes(encodeURIComponent('🦊')));
});
