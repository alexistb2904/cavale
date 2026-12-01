import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

// A tiny SMTP server that accepts one message and keeps what it received.
function fakeSmtp() {
  const received = { data: '' };
  const server = net.createServer((socket) => {
    let inData = false;
    socket.write('220 fake ESMTP\r\n');
    socket.on('data', (chunk) => {
      const text = chunk.toString();
      if (inData) {
        received.data += text;
        if (received.data.endsWith('\r\n.\r\n')) {
          inData = false;
          socket.write('250 queued\r\n');
        }
        return;
      }
      for (const line of text.split('\r\n').filter(Boolean)) {
        if (/^EHLO|^HELO/i.test(line)) socket.write('250 fake\r\n');
        else if (/^MAIL FROM|^RCPT TO/i.test(line)) socket.write('250 ok\r\n');
        else if (/^DATA/i.test(line)) {
          inData = true;
          socket.write('354 go\r\n');
        } else if (/^QUIT/i.test(line)) socket.end('221 bye\r\n');
      }
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, received, port: server.address().port })));
}

test('SMTP_HOST routes mails through SMTP and logs them as sent', async () => {
  const { server, received, port } = await fakeSmtp();
  process.env.DB_PATH = path.join(os.tmpdir(), `cavale-test-${process.pid}.db`);
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = String(port);
  process.env.SMTP_SECURE = 'false';
  process.env.MAIL_FROM = 'Cavale <test@example.com>';
  const { sendMail } = await import('../server/mail.js');
  const { db } = await import('../server/db.js');

  const status = await sendMail({ to: 'client@example.com', subject: 'Test SMTP', html: '<p>Bonjour</p>' });

  assert.equal(status, 'sent');
  assert.match(received.data, /Subject: Test SMTP/);
  assert.match(received.data, /To: client@example.com/);
  assert.equal(db.prepare('SELECT status FROM mails ORDER BY id DESC').get().status, 'sent');
  db.close();
  server.close();
});
