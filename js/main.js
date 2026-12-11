/**
 * FUMITOTAL — JavaScript Principal
 * Funcionalidad: Menú accesible móvil, scroll dinámico, envío asíncrono Netlify Forms
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- 1. Menú Móvil Accesible ---
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
      mainNav.classList.toggle('active');
      document.body.style.overflow = !isExpanded ? 'hidden' : '';
    });

    // Cerrar menú al hacer click en cualquier enlace de navegación
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Cerrar menú con tecla ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('active')) {
        navToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // --- 2. Sombra sutil en Header al scrollear ---
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
      } else {
        header.style.boxShadow = 'none';
      }
    });
  }

  // --- 3. Formulario de Contacto (FormSubmit AJAX & Feedback en vivo) ---
  const contactForm = document.querySelector('#contact-form');
  const formStatus = document.querySelector('.form-status');
  const CONTACT_ENDPOINT = 'https://formsubmit.co/ajax/gerenciacomercialfumitotal@gmail.com';

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(contactForm);

      // Protección anti-spam con campo oculto honeypot
      if ((formData.get('bot-field') || '').toString().trim() !== '') {
        contactForm.reset();
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Enviar';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Enviando consulta...';
      }

      formStatus.className = 'form-status';
      formStatus.textContent = '';

      const payload = {
        nombre: formData.get('nombre') || '',
        telefono: formData.get('telefono') || '',
        email: formData.get('email') || '',
        tipo_plaga: formData.get('tipo_plaga') || '',
        mensaje: formData.get('mensaje') || '',
        _replyto: formData.get('email') || '',
        _subject: 'Nueva consulta desde la web — FumiTotal',
        _template: 'table',
        _captcha: 'false'
      };

      fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false || data.success === 'false') {
          throw new Error(data.message || 'No se pudo enviar el formulario.');
        }
        formStatus.className = 'form-status success';
        formStatus.textContent = '¡Gracias por comunicarte con FumiTotal! Hemos recibido tu solicitud de presupuesto y te responderemos a la brevedad.';
        contactForm.reset();
      })
      .catch(() => {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Hubo un inconveniente al enviar tu mensaje. Por favor, intenta de nuevo o comunícate directamente por teléfono/WhatsApp.';
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      });
    });
  }

  // --- 4. Enlaces suaves automáticos ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- 5. Lightbox para ampliar Permisos y Habilitaciones ---
  const lightbox = document.getElementById('image-lightbox');
  const zoomTrigger = document.getElementById('permits-zoom-trigger');

  if (lightbox && zoomTrigger) {
    const closeTargets = lightbox.querySelectorAll('[data-lightbox-close]');
    const closeBtn = lightbox.querySelector('.lightbox-close');

    const openLightbox = () => {
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeLightbox = () => {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.style.overflow = '';
      zoomTrigger.focus();
    };

    zoomTrigger.addEventListener('click', openLightbox);

    closeTargets.forEach(el => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }
});
