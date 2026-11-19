/*

    ____   ___   _      ____      _      ____  _____
   / ___| / _ \ | |    |  _ \    / \    / ___|| ____|
  | |  _ | | | || |    | | | |  / _ \  | |  _ |  _|
  | |_| || |_| || |___ | |_| | / ___ \ | |_| || |___
   \____| \___/ |_____||____/ /_/   \_\ \____||_____|
                            /\
                            \/
  Goldage Jewellery Limited
  Hong Kong fine jewellery, made for trade

  Developer: Prinseyy

*/

(function () {
  'use strict';

  try {
    const approved = localStorage.getItem('goldage-buyer-preview') === 'approved';
    const email = localStorage.getItem('goldage-buyer-email');
    document.documentElement.classList.toggle('buyer-session-active', approved && Boolean(email));
  } catch (error) {
    document.documentElement.classList.remove('buyer-session-active');
  }
})();
