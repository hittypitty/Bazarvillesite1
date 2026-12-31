/* Google Analytics 4. Paste your Measurement ID (looks like G-XXXXXXXXXX) between the quotes and push. Empty = off. */
(function(){
  var GA_ID = "";
  if(!GA_ID || /^(admin|pos|inventory|dashboard)/.test(location.pathname.replace(/^\//,""))) return;
  var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID; document.head.appendChild(s);
  window.dataLayer = window.dataLayer || []; function gtag(){ dataLayer.push(arguments); }
  gtag("js", new Date()); gtag("config", GA_ID);
})();
