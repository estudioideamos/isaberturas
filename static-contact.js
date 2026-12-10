'use strict';

const endpoint = 'https://formularios.isaberturas.com.ar/';
const form = document.querySelector('.isa-contact');

if (form) {
  const button = form.querySelector('[type="submit"]');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const trap = document.createElement('input');
  trap.name = 'website';
  trap.tabIndex = -1;
  trap.autocomplete = 'off';
  trap.hidden = true;
  form.append(trap, status);
  button.value = 'Enviar consulta';

  async function requestToken() {
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
      if (response.ok) return (await response.json()).token;
    } catch {
      // The visitor can retry without clearing the fields.
    }
    return null;
  }

  let token = requestToken();
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity() || button.disabled) return;
    const fields = new FormData(form);
    button.disabled = true;
    status.textContent = 'Enviando…';
    try {
      let proof = await token;
      if (!proof) {
        token = requestToken();
        proof = await token;
        if (proof) await new Promise(resolve => setTimeout(resolve, 2100));
      }
      if (!proof) throw Error('El formulario no está disponible. Intentá nuevamente.');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          token: proof,
          name: fields.get('input_1.3'),
          email: fields.get('input_2'),
          phone: fields.get('input_5'),
          message: fields.get('input_3'),
          website: fields.get('website')
        })
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw Error(result.error || 'No se pudo enviar la consulta.');
      form.reset();
      status.textContent = 'Gracias. Tu consulta fue enviada.';
    } catch (error) {
      status.textContent = error.name === 'TimeoutError' || error instanceof TypeError
        ? 'No se pudo confirmar el envío. Intentá nuevamente.'
        : error.message;
    } finally {
      token = requestToken();
      button.disabled = false;
    }
  });
}
