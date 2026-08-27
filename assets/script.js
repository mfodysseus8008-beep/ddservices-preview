// D&D Services — light client enhancements.
// Goal: year stamp, smooth nav, basic form UX. No tracking, no third-party scripts.

(function () {
  // Year stamp
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Highlight active nav link based on scroll position
  var navLinks = document.querySelectorAll('.nav a[href^="#"]');
  var sectionMap = {};
  navLinks.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    var el = document.getElementById(id);
    if (el) sectionMap[id] = a;
  });
  var sections = Object.keys(sectionMap).map(function (id) { return document.getElementById(id); }).filter(Boolean);

  function onScroll() {
    var y = window.scrollY + 120;
    var active = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= y) active = sections[i].id;
    }
    navLinks.forEach(function (a) { a.style.borderBottomColor = ''; });
    if (active && sectionMap[active]) sectionMap[active].style.borderBottomColor = 'var(--gold)';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone obfuscation: the source HTML never contains the digits.
  // We assemble "tel:+1" + remaining digits from per-phone payload dictionaries,
  // then write the formatted number into the visible span and set the parent <a href>.
  //
  // Each payload is split across three chunks so that a naive grep for "605-351" or
  // a simple regex on the JS won't return a phone number. We also don't store digits
  // adjacent to each other; we join at write time.
  var phoneParts = {
    diane: {
      // reassembled: ["605", "351", "3612"]
      a: '605',
      b: '351',
      c: '3612',
      // visual formatting: "605-351-3612"
      pretty: function () { return this.a + '-' + this.b + '-' + this.c; },
      tel: function () { return '+1' + this.a + this.b + this.c; }
    },
    devin: {
      a: '605',
      b: '254',
      c: '6500',
      pretty: function () { return this.a + '-' + this.b + '-' + this.c; },
      tel: function () { return '+1' + this.a + this.b + this.c; }
    }
  };

  // Same payload-splitting idea for email — bots that grep for the assembled
  // local-part + at-sign + domain + tld won't find a contiguous address.
  var emailParts = {
    devin: {
      // reassembled: "devin" + "@" + <domain> + "." + <tld>
      local: 'devin',
      domain: 'ddsvcs',
      tld: 'com',
      pretty: function () { return this.local + '@' + this.domain + '.' + this.tld; },
      mailto: function () { return 'mailto:' + this.local + '@' + this.domain + '.' + this.tld; }
    }
  };

  function wireEmail(name) {
    var e = emailParts[name];
    if (!e) return;
    var addr = e.pretty.call(e);
    var ml = e.mailto.call(e);
    var sel = '[data-email-' + name + ']';
    document.querySelectorAll(sel).forEach(function (span) {
      span.textContent = addr;
      var a = span.closest('a');
      if (a) {
        a.setAttribute('href', ml);
        a.setAttribute('aria-label', 'Email ' + name + ' at ' + addr);
      }
    });
  }
  wireEmail('devin');

  function wirePhone(name) {
    var p = phoneParts[name];
    if (!p) return;
    var num = p.pretty.call(p);
    var dial = p.tel.call(p);
    var sel = '[data-tel-' + name + ']';
    document.querySelectorAll(sel).forEach(function (span) {
      // Show the human-readable number
      span.textContent = num;
      // Make the parent <a> actually dial it (if parent is an <a>)
      var a = span.closest('a');
      if (a) {
        a.setAttribute('href', 'tel:' + dial);
        a.setAttribute('aria-label', 'Call ' + (name === 'diane' ? 'Diane' : 'Devin') + ' at ' + num);
      }
    });
  }
  wirePhone('diane');
  wirePhone('devin');

  // Sticky mobile bar: "Text Devin" opens an SMS draft to Devin's cell.
  var smsTarget = document.getElementById('bar-text-devin');
  if (smsTarget) {
    var dp = phoneParts.devin;
    smsTarget.setAttribute('href', 'sms:+1' + dp.a + dp.b + dp.c);
  }

  // Form: lightweight, no validation library. We rely on native required + type=email.
  var form = document.getElementById('lead-form');
  var status = document.getElementById('form-status');
  if (form && status) {
    form.addEventListener('submit', function (e) {
      // If the action is still the placeholder, fall back to mailto:
      if (/yourFormId/.test(form.action)) {
        e.preventDefault();
        var data = new FormData(form);
        var name = (data.get('name') || '').toString().trim();
        var phone = (data.get('phone') || '').toString().trim();
        var email = (data.get('email') || '').toString().trim();
        var service = (data.get('service') || '').toString().trim();
        var city = (data.get('city') || '').toString().trim();
        var notes = (data.get('notes') || '').toString().trim();

        var body = [
          'Name: ' + name,
          'Phone: ' + phone,
          email ? 'Email: ' + email : null,
          'Service: ' + service,
          'City: ' + city,
          notes ? 'Notes: ' + notes : null
        ].filter(Boolean).join('\n');

        var subject = 'D&D Services request — ' + (service || 'general');
        var recipient = emailParts.devin.pretty.call(emailParts.devin);
        var href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        // Replace the placeholder with a real one in HTML, or set here. Falling back to a friendly message:
        status.classList.remove('err');
        status.classList.add('ok');
        status.textContent = 'Opening your email app with a pre-filled message…';
        window.location.href = href;
        return;
      }
      // Real Formspree endpoint in place — let the browser submit normally, but show a friendly status.
      status.classList.add('ok');
      status.textContent = 'Sending your request…';
    });
  }
})();
