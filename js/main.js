const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
}

burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
document.addEventListener('click', (e) => { if (!e.target.closest('.nav, .burger')) setMenu(false); });
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Suzuvchi tugma doim ko'rinadi. Forma ochiq turganda uni to'smaslik uchun qo'ng'iroq tugmasiga aylanadi.
const floatCta = document.querySelector('.float-cta');
let formVisible = false;

function updateFloatCta() {
  floatCta.classList.toggle('is-call', formVisible);
  floatCta.href = formVisible ? 'tel:+998508854404' : '#contact';
  floatCta.setAttribute('aria-label', formVisible ? `${t('call')}: +998 50 885 44 04` : t('order'));
}

addEventListener('langchange', updateFloatCta);
updateFloatCta();
new IntersectionObserver(([entry]) => {
  formVisible = entry.isIntersecting;
  updateFloatCta();
}).observe(document.getElementById('contact'));

  const botToken = '7803746265:AAGK7Gz86PijJKYCTV7Yx3VXOCc0iGXh1zY';
    const chatId = '-1002316778057';

    // Toast funksiyasi
    function showToast(message) {
      let toast = document.getElementById("toast");
      toast.className = "show";
      toast.innerText =  message;
      setTimeout(function() { toast.className = toast.className.replace("show", ""); }, 3000);
    }

    let nameInput = document.getElementById("name");
    let phoneInput = document.getElementById("phone");
    phoneInput.value = "+998 ";
    
    phoneInput.addEventListener("input", function (e) {
      let value = phoneInput.value.replace(/\D/g, "");
    
      if (!value.startsWith("998")) {
        value = "998" + value;
      }
    
      if (value.length > 12) {
        value = value.slice(0, 12);
      }
    
      const formattedValue = formatPhoneNumber(value);
      phoneInput.value = formattedValue;
    });
    
    function formatPhoneNumber(value) {
      return "+998 " + value.slice(3);
    }
    
    phoneInput.addEventListener("keydown", function (e) {
      const value = phoneInput.value.replace(/\D/g, "");
    
      if (
        phoneInput.selectionStart <= 5 &&
        (e.key === "Backspace" || e.key === "Delete")
      ) {
        e.preventDefault();
      }
    
      if (value.length >= 12 && /^\d$/.test(e.key) && phoneInput.selectionStart === phoneInput.selectionEnd) {
        e.preventDefault();
      }
    });

    // Yuborilgandan keyingi animatsiya: forma qahva bilan to'ladi, keyin ochiladi.
    function showSent() {
      const sent = document.getElementById('sent');
      const text = document.getElementById('sentText');
      text.innerHTML = `<strong>${t('sent.title')}</strong><span>${t('sent.text')}</span>`;
      sent.classList.add('is-on');
      setTimeout(() => {
        sent.classList.remove('is-on');
        text.textContent = '';
      }, 6000);
    }

    document.getElementById('telegramForm').addEventListener('submit', function (e) {
      e.preventDefault();



      if (phoneInput.value.replace(/\D/g, "").length !== 12) {
        showToast(t('error.phone'));
        phoneInput.focus();
        return;
      }

      const message = `Ism: ${nameInput?.value}\nTelefon: ${phoneInput?.value?.toString()?.split(" ").join("")}`;
      
      const button = e.target.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = t('sending');

      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      })
      .then(response => response.json())
      .then(data => {
        // showToast("Telefon raqami noto‘g‘ri formatda kiritilgan! To'g'ri format: +998 (90) 123-45-67");
   

        if (data.ok) {
          showSent();
          document.getElementById('telegramForm').reset();
            phoneInput.value = "+998 ";
        } else {
          showToast(t('error.send'));
        }
      })
      .catch(error => {
        console.error("Xatolik:", error.message);
        showToast(t('error.send'));
      })
      .finally(() => {
        button.disabled = false;
        button.textContent = t('order');
      });
    });


