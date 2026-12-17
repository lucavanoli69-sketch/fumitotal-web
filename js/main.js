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

  // --- 3. Formulario de Contacto (Netlify Forms AJAX & Feedback en vivo) ---
  const contactForm = document.querySelector('#contact-form');
  const formStatus = document.querySelector('.form-status');

  if (contactForm && formStatus) {
    let isSubmitting = false;

    const showFormError = (message, fieldToFocus) => {
      formStatus.className = 'form-status error';
      formStatus.textContent = message;
      if (fieldToFocus && typeof fieldToFocus.focus === 'function') {
        fieldToFocus.focus();
      }
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (isSubmitting) return;

      const formData = new FormData(contactForm);

      // Protección anti-spam con campo oculto honeypot
      if ((formData.get('bot-field') || '').toString().trim() !== '') {
        contactForm.reset();
        return;
      }

      const nombreInput = contactForm.querySelector('#nombre');
      const telefonoInput = contactForm.querySelector('#telefono');
      const emailInput = contactForm.querySelector('#email');
      const tipoPlagaSelect = contactForm.querySelector('#tipo-plaga');

      const nombre = (formData.get('nombre') || '').toString().trim();
      const telefono = (formData.get('telefono') || '').toString().trim();
      const email = (formData.get('email') || '').toString().trim();
      const tipoPlaga = (formData.get('tipo_plaga') || '').toString().trim();
      const mensaje = (formData.get('mensaje') || '').toString().trim();

      if (!nombre) {
        showFormError('Por favor, ingresá tu nombre y apellido.', nombreInput);
        return;
      }

      if (!telefono) {
        showFormError('Por favor, ingresá un teléfono o WhatsApp de contacto.', telefonoInput);
        return;
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError('Por favor, ingresá un correo electrónico válido.', emailInput);
        return;
      }

      if (!tipoPlaga) {
        showFormError('Por favor, seleccioná el tipo de plaga o consulta.', tipoPlagaSelect);
        return;
      }

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent.trim() : 'Enviar';

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando consulta...';
      }

      formStatus.className = 'form-status';
      formStatus.textContent = '';

      const payload = new URLSearchParams();
      payload.append('form-name', contactForm.getAttribute('name') || 'contacto');
      payload.append('bot-field', '');
      payload.append('nombre', nombre);
      payload.append('telefono', telefono);
      payload.append('email', email);
      payload.append('tipo_plaga', tipoPlaga);
      payload.append('mensaje', mensaje);

      const submitUrl = contactForm.getAttribute('action') || '/';

      fetch(submitUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: payload.toString()
      })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Error al enviar el formulario (${response.status})`);
        }
        formStatus.className = 'form-status success';
        formStatus.textContent = '¡Gracias por comunicarte con FumiTotal! Hemos recibido tu solicitud de presupuesto y te responderemos a la brevedad.';
        contactForm.reset();
      })
      .catch(() => {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Hubo un inconveniente al enviar tu mensaje. Por favor, intentá de nuevo o comunicate directamente por teléfono/WhatsApp.';
      })
      .finally(() => {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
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
