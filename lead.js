const leadEndpoint = 'https://formsubmit.co/ajax/kushal@kmfstrategicventures.com';

document.querySelectorAll('form[data-lead-form]').forEach(form => {
  const submitButton = form.querySelector('[type="submit"]');
  const status = document.createElement('p');
  status.className = 'lead-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.style.cssText = 'margin-top:12px;font-size:13px;line-height:1.5';
  form.appendChild(status);

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const honeypot = form.elements.namedItem('website');
    if (honeypot && honeypot.value) return;

    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'SENDING...';
    status.textContent = '';
    status.style.color = '';

    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload.website;
    payload._subject = `Website enquiry: ${form.dataset.project || 'KMF'}`;
    payload._template = 'table';
    payload.project = form.dataset.project || 'KMF';

    try {
      const response = await fetch(leadEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        throw new Error(result.message || 'The enquiry could not be sent. Please try again.');
      }

      form.reset();
      status.textContent = 'Thanks! Your enquiry has been sent.';
      status.style.color = '#1f4a33';
    } catch (error) {
      status.textContent = error instanceof Error
        ? error.message
        : 'A network error prevented sending. Please try again.';
      status.style.color = '#a12622';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  });
});
