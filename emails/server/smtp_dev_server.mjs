import 'dotenv/config';
import MailDev from 'maildev';


if (process.env.NODE_ENV === 'development') {
  const maildev = new MailDev({
    smtp: 1025,
  });
  maildev.listen(function (error) {
    console.error(error);
  });
  console.log(
    'MailDev server started on port 1025 and web ui is on the port 1080',
  );
}
