/* ============================================================
   NEWOOD — Helper Supabase partagé (configurateur + admin)
   Auth par CODE e-mail (OTP) + client singleton + garde admin.
   À charger APRÈS supabase-config.js ET supabase-js v2 (UMD → window.supabase).
   N'utilise QUE la clé publishable (publique) — RLS verrouille la base.
   ============================================================ */
(function () {
  'use strict';

  var _client = null;
  var _initError = null;

  /* Client Supabase singleton — null si la lib / la config manque (robuste, sans crash). */
  function client() {
    if (_client) return _client;
    if (_initError) return null;
    try {
      if (!window.supabase || !window.supabase.createClient) throw new Error('Librairie supabase-js non chargée');
      if (!window.NEWOOD_SUPABASE || !window.NEWOOD_SUPABASE.url || !window.NEWOOD_SUPABASE.key) throw new Error('Config Supabase manquante (supabase-config.js)');
      _client = window.supabase.createClient(window.NEWOOD_SUPABASE.url, window.NEWOOD_SUPABASE.key, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (e) {
      _initError = e;
      console.warn('[NEWOOD] Supabase indisponible :', e.message);
      return null;
    }
    return _client;
  }

  function ready() { return !!client(); }

  /* Plan gratuit Supabase = LIEN de connexion par e-mail (magic link).
     On renvoie l'utilisateur sur la page courante une fois le lien cliqué.
     `profile` (optionnel, rétro-compatible) : { nom, prenom, tel } passé en
     options.data → alimente la table `profiles` via trigger à la création. */
  async function sendCode(email, profile) {
    var sb = client();
    if (!sb) throw new Error('Service indisponible');
    var redirect = window.location.origin + window.location.pathname;
    var options = { shouldCreateUser: true, emailRedirectTo: redirect };
    if (profile && typeof profile === 'object') {
      var data = {};
      if (profile.nom != null) data.nom = String(profile.nom).trim();
      if (profile.prenom != null) data.prenom = String(profile.prenom).trim();
      if (profile.tel != null) data.tel = String(profile.tel).trim();
      if (Object.keys(data).length) options.data = data;
    }
    var r = await sb.auth.signInWithOtp({
      email: String(email || '').trim(),
      options: options
    });
    if (r.error) throw r.error;
    return true;
  }

  /* Vérification du code saisi → ouvre la session. */
  async function verifyCode(email, token) {
    var sb = client();
    if (!sb) throw new Error('Service indisponible');
    var r = await sb.auth.verifyOtp({ email: String(email || '').trim(), token: String(token || '').trim(), type: 'email' });
    if (r.error) throw r.error;
    return r.data;
  }

  async function getSession() {
    var sb = client();
    if (!sb) return null;
    try { var r = await sb.auth.getSession(); return (r && r.data) ? r.data.session : null; }
    catch (e) { return null; }
  }

  async function getUser() {
    var s = await getSession();
    return s ? s.user : null;
  }

  /* S'abonne aux changements de session. Renvoie une fonction de désabonnement. */
  function onChange(cb) {
    var sb = client();
    if (!sb) return function () {};
    var r = sb.auth.onAuthStateChange(function (_event, session) { try { cb(session); } catch (e) {} });
    return function () { try { r.data.subscription.unsubscribe(); } catch (e) {} };
  }

  async function signOut() {
    var sb = client();
    if (sb) { try { await sb.auth.signOut(); } catch (e) {} }
  }

  /* Vérifie si l'e-mail courant est admin (RLS : lecture de sa propre ligne autorisée).
     Renvoie false proprement si la table n'existe pas encore / non connecté. */
  async function isAdmin(email) {
    var sb = client();
    if (!sb || !email) return false;
    try {
      var r = await sb.from('admins').select('email').eq('email', email).maybeSingle();
      if (r.error) { console.warn('[NEWOOD] lecture admins :', r.error.message); return false; }
      return !!r.data;
    } catch (e) { console.warn('[NEWOOD] isAdmin exception :', e.message); return false; }
  }

  window.NewoodAuth = {
    client: client, ready: ready,
    sendCode: sendCode, verifyCode: verifyCode,
    getSession: getSession, getUser: getUser,
    onChange: onChange, signOut: signOut, isAdmin: isAdmin
  };
})();
