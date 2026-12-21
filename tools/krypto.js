// Verschlüsselung der Auslieferung. Gleiches Verfahren wie im Browser (auslieferung/labor-web.js und Lesezeichen):
//   Schlüssel = PBKDF2-SHA256(Passwort, SALZ, RUNDEN) → 32 Byte, AES-256-GCM
//   Datei     = 12 Byte IV | Geheimtext | 16 Byte Prüfsumme (wie WebCrypto sie erwartet)
// Der Schlüssel (nicht das Passwort) steht base64url-kodiert in Links für DX und Jira (&k=…).
'use strict';
const crypto = require('crypto');

const SALZ = 'hp-layout-labor/v1'; // öffentlich; ein neues Passwort ergibt einen neuen Schlüssel
const RUNDEN = 600000;            // Empfehlung OWASP für PBKDF2-SHA256

const schluessel = passwort => crypto.pbkdf2Sync(passwort, SALZ, RUNDEN, 32, 'sha256');
const b64url = buf => Buffer.from(buf).toString('base64url');

function verschluesseln(key, daten) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const inhalt = Buffer.concat([c.update(daten), c.final()]);
  return Buffer.concat([iv, inhalt, c.getAuthTag()]);
}

function entschluesseln(key, buf) {
  const d = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(buf.length - 16));
  return Buffer.concat([d.update(buf.subarray(12, buf.length - 16)), d.final()]);
}

// Dateiname eines Bildes: verrät ohne Schlüssel weder Teil noch Variante
const bildname = (key, name) => crypto.createHash('sha256').update(b64url(key) + '|' + name).digest('hex').slice(0, 24);

module.exports = { SALZ, RUNDEN, schluessel, b64url, verschluesseln, entschluesseln, bildname };
