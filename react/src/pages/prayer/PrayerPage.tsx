import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { pages } from '../../content';
import { contact } from '../../content/site';
import { Marquee } from '../../components/fx/Marquee';
import { PageHero } from '../../components/layout/PageHero';
import { cn } from '../../lib/cn';
import { useLang } from '../../lib/lang';
import { prefersReducedMotion } from '../../lib/scroll';
import { toast } from '../../lib/toast';
import './prayer.css';

const easeOut = [0.22, 1, 0.36, 1] as const;
const SUBMIT_URL = 'https://api.web3forms.com/submit';

type Method = 'whatsapp' | 'email';

interface Model {
  name: string;
  email: string;
  location: string;
  prayer_type: string;
  message: string;
}

const emptyModel: Model = { name: '', email: '', location: '', prayer_type: '', message: '' };

type TemplateKey = 'name' | 'place' | 'prayerType' | 'request';

function whatsappMessage(template: string, values: Record<TemplateKey, string>): string {
  let text: string;
  try {
    text = decodeURIComponent(template);
  } catch {
    text = template.replace(/%0A/gi, '\n');
  }
  return text.replace(/\$\{(name|place|prayerType|request)\}/g, (_match, key: TemplateKey) => values[key]);
}

export default function PrayerPage() {
  const lang = useLang();
  const copy = pages[lang].prayer;

  return (
    <>
      <PageHero title={copy.title} text={copy.subtitle} scene="candle" />

      <section className="section section-cream prayer-section">
        <div className="container prayer-layout">
          <VersePanel key={lang} />
          <PrayerForm key={`form-${lang}`} />
        </div>

        <div className="prayer-band" aria-hidden="true">
          <Marquee seconds={70}>
            {copy.verses.map((verse) => (
              <span key={verse.ref} className="prayer-verse-chip">
                <i className="fas fa-dove" />
                <strong>{verse.ref}</strong>
                <span>{verse.text}</span>
              </span>
            ))}
          </Marquee>
        </div>
      </section>
    </>
  );
}

function VersePanel() {
  const lang = useLang();
  const verses = pages[lang].prayer.verses;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const auto = verses.length > 1 && !prefersReducedMotion();
  const verse = verses[index] ?? verses[0];

  return (
    <motion.aside
      className="prayer-panel"
      initial={{ opacity: 0, x: -40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: easeOut }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <span className="prayer-panel-glow" aria-hidden="true" />
      <span className="prayer-panel-icon" aria-hidden="true">
        <i className="fas fa-praying-hands" />
      </span>

      <div className="prayer-verse-stage" aria-live={auto && !paused ? 'off' : 'polite'}>
        {verses.map((item) => (
          <blockquote key={item.ref} className="prayer-verse prayer-verse-sizer" aria-hidden="true">
            <p>{item.text}</p>
            <cite>{item.ref}</cite>
          </blockquote>
        ))}
        <AnimatePresence mode="wait">
          {verse && (
            <motion.blockquote
              key={index}
              className="prayer-verse"
              initial={{ opacity: 0, y: 26, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -18, filter: 'blur(8px)' }}
              transition={{ duration: 0.6, ease: easeOut }}
            >
              <p>{verse.text}</p>
              <cite>{verse.ref}</cite>
            </motion.blockquote>
          )}
        </AnimatePresence>
      </div>

      <div className="prayer-verse-dots">
        {verses.map((item, i) => (
          <button
            key={item.ref}
            type="button"
            className={cn('prayer-dot', i === index && 'is-active')}
            aria-label={item.ref}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>

      {auto && (
        <span className="prayer-verse-progress" aria-hidden="true">
          <span
            key={index}
            style={{ animationPlayState: paused ? 'paused' : 'running' }}
            onAnimationEnd={() => setIndex((current) => (current + 1) % verses.length)}
          />
        </span>
      )}
    </motion.aside>
  );
}

function PrayerForm() {
  const lang = useLang();
  const form = pages[lang].prayer.form;
  const methods = pages[lang].prayer.methods;
  const title = pages[lang].prayer.title;
  const id = useId();
  const mounted = useRef(true);
  const [method, setMethod] = useState<Method>('whatsapp');
  const [model, setModel] = useState<Model>(emptyModel);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const fieldId = (name: string) => `${id}-${name}`;
  const update =
    (key: keyof Model) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setModel((prev) => ({ ...prev, [key]: event.target.value }));

  const sendWhatsapp = () => {
    const message = whatsappMessage(form.whatsappTemplate, {
      name: model.name,
      place: model.location,
      prayerType: model.prayer_type,
      request: model.message,
    });
    const url = new URL(contact.whatsapp);
    url.searchParams.set('text', message);
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
    toast(form.whatsappToast);
    setModel(emptyModel);
  };

  const sendEmail = async () => {
    setSubmitting(true);
    try {
      const body = new FormData();
      for (const [key, value] of Object.entries(model)) body.append(key, value);
      body.append('access_key', form.accessKey);
      const response = await fetch(SUBMIT_URL, { method: 'POST', body, headers: { Accept: 'application/json' } });
      const json = (await response.json()) as { success?: boolean };
      if (!json.success) throw new Error('Prayer request was not accepted');
      toast(form.successToast, 'success');
      if (mounted.current) setModel(emptyModel);
    } catch {
      if (mounted.current) toast(form.errorToast, 'error');
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (method === 'whatsapp') sendWhatsapp();
    else void sendEmail();
  };

  const options: { value: Method; label: string; icon: string }[] = [
    { value: 'whatsapp', label: methods.whatsapp, icon: 'fab fa-whatsapp' },
    { value: 'email', label: methods.email, icon: 'fas fa-envelope' },
  ];

  return (
    <motion.form
      className="card prayer-form"
      onSubmit={submit}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: easeOut, delay: 0.1 }}
    >
      <div className="chip-row prayer-methods" role="group" aria-label={title}>
        {options.map((option) => {
          const selected = option.value === method;
          return (
            <button
              key={option.value}
              type="button"
              className={cn('chip', selected && 'is-active')}
              aria-pressed={selected}
              onClick={() => setMethod(option.value)}
            >
              {selected && (
                <motion.span
                  layoutId={`${id}-method-pill`}
                  className="chip-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <i className={option.icon} aria-hidden="true" />
              {option.label}
            </button>
          );
        })}
      </div>

      <fieldset className="prayer-fieldset" disabled={submitting}>
        <div className="field">
          <label htmlFor={fieldId('name')}>{form.fields.name.label}</label>
          <input
            id={fieldId('name')}
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder={form.fields.name.placeholder}
            value={model.name}
            onChange={update('name')}
          />
        </div>

        <AnimatePresence>
          {method === 'email' && (
            <motion.div
              key="email"
              className="prayer-collapse"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: easeOut }}
            >
              <div className="field">
                <label htmlFor={fieldId('email')}>{form.fields.email.label}</label>
                <input
                  id={fieldId('email')}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={form.fields.email.placeholder}
                  value={model.email}
                  onChange={update('email')}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="field">
          <label htmlFor={fieldId('location')}>{form.fields.place.label}</label>
          <input
            id={fieldId('location')}
            name="location"
            type="text"
            autoComplete="address-level2"
            placeholder={form.fields.place.placeholder}
            value={model.location}
            onChange={update('location')}
          />
        </div>

        <div className="field">
          <label htmlFor={fieldId('prayer-type')}>{form.fields['prayer-type'].label}</label>
          <select
            id={fieldId('prayer-type')}
            name="prayer_type"
            required
            value={model.prayer_type}
            onChange={update('prayer_type')}
          >
            {form.options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.value === ''}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={fieldId('message')}>{form.fields['prayer-request'].label}</label>
          <textarea
            id={fieldId('message')}
            name="message"
            rows={6}
            required
            placeholder={form.fields['prayer-request'].placeholder}
            value={model.message}
            onChange={update('message')}
          />
        </div>

        <button type="submit" className="btn btn-gold prayer-submit" aria-busy={submitting}>
          <AnimatePresence mode="wait">
            <motion.span
              key={method}
              className="prayer-submit-label"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.25, ease: easeOut }}
            >
              <i
                className={
                  submitting ? 'fas fa-circle-notch fa-spin' : method === 'whatsapp' ? 'fab fa-whatsapp' : 'fas fa-paper-plane'
                }
                aria-hidden="true"
              />
              {method === 'whatsapp' ? form.whatsappLabel : form.emailLabel}
            </motion.span>
          </AnimatePresence>
        </button>
      </fieldset>
    </motion.form>
  );
}
