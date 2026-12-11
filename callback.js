(function(){
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
var q = new URLSearchParams(location.search);
var code = q.get('code'), state = q.get('state'), err = q.get('error'), errd = q.get('error_description');
if (location.search) history.replaceState(null, '', location.pathname);
var KEEP = 'tesla_cb_code', KEEP_MS = 10 * 60 * 1000;
var saved = null;
try { saved = JSON.parse(localStorage.getItem('tesla_oauth_state') || 'null'); } catch (e) {}
function show(id){ document.getElementById(id).hidden = false; }
if (err) { 
try { localStorage.removeItem('tesla_oauth_state'); } catch (e) {}
document.getElementById('errtext').textContent = (err + (errd ? ': ' + errd : '')).slice(0, 300);
show('err'); return;
}
if (!code) {
var kept = null;
try { kept = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); } catch (e) {}
if (kept && typeof kept.c === 'string' && (Date.now() - kept.t) < KEEP_MS && /^[A-Za-z0-9._~-]{8,4096}$/.test(kept.c)) { showCode(kept.c, true); return; }
try { sessionStorage.removeItem(KEEP); } catch (e) {}
show('none'); return;
}
try { localStorage.removeItem('tesla_oauth_state'); } catch (e) {}
var fresh = saved && typeof saved.s === 'string' && saved.s.length === 64 && state === saved.s && (Date.now() - saved.t) < 20 * 60 * 1000;
if (!fresh || !/^[A-Za-z0-9._~-]{8,4096}$/.test(code)) { show('bad'); return; }
try { sessionStorage.setItem(KEEP, JSON.stringify({ c: code, t: Date.now() })); } catch (e) {}
showCode(code, false);
function showCode(code, restored){
var box = document.getElementById('code'), btn = document.getElementById('copy'), st = document.getElementById('status');
box.value = code;
show('ok');
window.scrollTo(0, 0);
function say(msg, cls){ st.textContent = msg; st.className = cls || ''; }
say((restored ? 'Same code as before. ' : '') + 'The code is ' + code.length + ' characters long.');
function selectBox(){
try { box.setSelectionRange(0, box.value.length); } catch (e) {}
}
box.addEventListener('focus', function(){ setTimeout(selectBox, 0); });
function legacyCopy(){
var t = document.createElement('textarea');
t.className = 'clip'; t.value = code; t.setAttribute('aria-hidden', 'true');
document.body.appendChild(t);
var ok = false;
try {
try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
t.setSelectionRange(0, code.length);
ok = document.execCommand('copy') === true;
} catch (e) { ok = false; }
t.blur(); document.body.removeChild(t);
return ok;
}
var timer = null;
function result(ok){
clearTimeout(timer);
if (ok) {
btn.textContent = 'Copied';
say('Copied all ' + code.length + ' characters. Now tap Open tesla-connect.', 'ok');
timer = setTimeout(function(){ btn.textContent = 'Copy code'; }, 3000);
} else {
btn.textContent = 'Copy code';
try { box.focus({ preventScroll: true }); } catch (e) { box.focus(); }
selectBox();
say("Couldn't copy automatically. The code is selected: tap Copy, or press and hold it, Select All, Copy.", 'warn');
}
}
btn.addEventListener('click', function(){
if (legacyCopy()) { result(true); return; }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(code).then(function(){ result(true); }, function(){ result(false); });
} else { result(false); }
});
}
})();
