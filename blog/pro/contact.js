import { $, sendMessage, SENT, FAILED, PREVIEW } from '../shared/core.js';
import { start, swap, track } from './kit.js';

start(); track();
const form = $('#contact-form'), say = $('#contact-status'), button = $('button[type=submit]', form);
form.addEventListener('submit', async e => {
    e.preventDefault(); if (button.disabled) return;
    const v = k => $('#contact-' + k).value.trim(), was = button.innerHTML;
    button.disabled = true; button.textContent = 'Sending...'; say.textContent = '';
    const how = await sendMessage({ name: v('name'), email: v('email'), subject: v('subject'), message: v('message') });
    button.disabled = false; button.innerHTML = was; swap(say, how !== 'failed'); say.textContent = { sent: SENT, failed: FAILED, preview: PREVIEW }[how]; if (how === 'sent') form.reset();
});
