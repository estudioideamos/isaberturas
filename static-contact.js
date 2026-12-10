'use strict';

document.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('.isa-contact')) return;
  event.preventDefault();
  if (!form.reportValidity()) return;

  const fields = new FormData(form);
  const text = [
    'Hola ISAberturas, quisiera hacer una consulta.',
    '',
    'Nombre: ' + fields.get('input_1.3'),
    'Email: ' + fields.get('input_2'),
    'Teléfono: ' + fields.get('input_5'),
    '',
    fields.get('input_3')
  ].join('\n');
  window.location.assign('https://wa.me/5491127120030?text=' + encodeURIComponent(text));
});
