const { sendContactNotification } = require('./email');
const nodemailer = require('nodemailer');

async function run() {
  const entry = {
    id: 0,
    name: 'E2E Tester',
    email: 'e2e@test.local',
    subject: 'E2E Test Message',
    message: 'This is a test message sent by automated test script.',
    receivedAt: new Date().toISOString(),
  };

  try {
    const info = await sendContactNotification(entry);
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('Preview URL:', preview);
    console.log('Send result:', info.messageId || info.response || info);
  } catch (err) {
    console.error('Error sending test contact:', err);
  }
}

run();
