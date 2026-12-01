// Site-wide settings. Every device that opens this site uses these values.
// 1. apiUrl: paste the public HTTPS address of your hosted Python API
//    (for example https://campus-vision-vehicletrace-api.onrender.com).
// 2. apiKey: the permanent shared key. The same value must be set as
//    API_ACCESS_TOKEN on the API host (Render env var).
// Note: this file is readable by anyone who opens the site, so this key
// only makes setup automatic; it is not a secret once the site is public.
window.VEHICLETRACE_CONFIG = {
  apiUrl: 'https://campus-vision-vehicletrace-api.onrender.com',
  apiKey: 'cv-9f160da44064e9c3ea8d30cc680f9b943a86bfcdf6e588a2'
};
