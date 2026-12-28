ALTER TABLE appointment_requests
  MODIFY COLUMN service ENUM(
    'Hernia surgery',
    'Gallbladder care',
    'Laparoscopic surgery',
    'Bariatric surgery',
    'Proctology',
    'Other procedures',
    'General consultation'
  ) NOT NULL;
