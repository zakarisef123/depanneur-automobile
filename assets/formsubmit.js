// Every request sent by a form also goes by e-mail through FormSubmit (formsubmit.co), to the address in its
// data-formsubmit. system.js sends the form to Netlify Forms (data-endpoint), which keeps every request and shows
// the "sent" line; this copy runs beside it, so a FormSubmit outage never loses a request.
for (const form of document.querySelectorAll('form[data-formsubmit]')) {
  form.addEventListener('submit', () => {
    if (!form.checkValidity()) return; // system.js shows what to fix; nothing leaves
    const data = new FormData(form);
    if (data.get('_honey') || data.get('bot-field')) return;
    data.delete('form-name'); data.delete('bot-field');
    fetch(form.dataset.formsubmit, { method: 'POST', body: data, headers: { Accept: 'application/json' }, keepalive: true }).catch(() => {});
  });
}
