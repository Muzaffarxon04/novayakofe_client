const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
}

burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Suzuvchi tugma doim ko'rinadi. Forma ochiq turganda uni to'smaslik uchun qo'ng'iroq tugmasiga aylanadi.
const floatCta = document.querySelector('.float-cta');
new IntersectionObserver(([entry]) => {
  const call = entry.isIntersecting;
  floatCta.classList.toggle('is-call', call);
  floatCta.href = call ? 'tel:+998508854404' : '#contact';
  floatCta.setAttribute('aria-label', call ? 'Qo‘ng‘iroq qilish: +998 50 885 44 04' : 'Buyurtma berish');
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
      text.innerHTML = '<strong>Buyurtmangiz yuborildi!</strong><span>Tez orada o‘zimiz qo‘ng‘iroq qilamiz.</span>';
      sent.classList.add('is-on');
      setTimeout(() => {
        sent.classList.remove('is-on');
        text.textContent = '';
      }, 6000);
    }

    document.getElementById('telegramForm').addEventListener('submit', function (e) {
      e.preventDefault();



      if (phoneInput.value.replace(/\D/g, "").length !== 12) {
        showToast("Telefon raqamini to‘liq kiriting: +998 va 9 ta raqam");
        phoneInput.focus();
        return;
      }

      const message = `Ism: ${nameInput?.value}\nTelefon: ${phoneInput?.value?.toString()?.split(" ").join("")}`;
      
      const button = e.target.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = 'Yuborilmoqda…';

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
          showToast("Buyurtma yuborilmadi. Qayta urinib ko‘ring yoki qo‘ng‘iroq qiling.");
        }
      })
      .catch(error => {
        console.error("Xatolik:", error.message);
        showToast("Buyurtma yuborilmadi. Qayta urinib ko‘ring yoki qo‘ng‘iroq qiling.");
      })
      .finally(() => {
        button.disabled = false;
        button.textContent = 'Buyurtma berish';
      });
    });


