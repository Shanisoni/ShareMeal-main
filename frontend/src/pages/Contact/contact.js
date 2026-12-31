import { useRef } from 'react';
import emailjs from '@emailjs/browser';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import Input from '../../components/Input/Input';
import { EMAIL, SOCIAL } from '../../constants/contact';
import { EMAIL as EMAIL_PATTERN } from '../../constants/patterns';
import page from '../../styles/page.module.css';
import classes from './contact.module.css';

// These EmailJS values are made to be public.
const EMAILJS_SERVICE = 'service_n40qigl';
const EMAILJS_TEMPLATE = 'template_wtl1zmb';
const EMAILJS_PUBLIC_KEY = 'pMoNR7z4RCbDQ8WbA';

const LINKS = [
  { name: 'Email', url: `mailto:${EMAIL}`, icon: 'email' },
  ...SOCIAL,
];

export default function ContactPage() {
  const form = useRef();
  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const send = async () => {
    try {
      await emailjs.sendForm(
        EMAILJS_SERVICE,
        EMAILJS_TEMPLATE,
        form.current,
        EMAILJS_PUBLIC_KEY
      );
      toast.success('Thanks, we got your message');
      reset();
    } catch {
      toast.error("That didn't send. Please try again");
    }
  };

  return (
    <div className={`${page.page} ${classes.layout}`}>
      <h1>Contact us</h1>

      <div className={page.card}>
        <form
          ref={form}
          className={page.form}
          onSubmit={handleSubmit(send)}
          noValidate
        >
          <Input
            label="Your name"
            autoComplete="name"
            {...register('from_name', { required: true })}
            error={errors.from_name}
          />
          <Input
            type="email"
            label="Your email"
            autoComplete="email"
            {...register('from_email', {
              required: true,
              pattern: EMAIL_PATTERN,
            })}
            error={errors.from_email}
          />
          <Input
            label="Subject"
            {...register('subject', { required: true })}
            error={errors.subject}
          />
          <Input
            multiline
            label="Message"
            {...register('message', { required: true })}
            error={errors.message}
          />
          <Button
            type="submit"
            text={isSubmitting ? 'Sending...' : 'Send message'}
            disabled={isSubmitting}
          />
        </form>
      </div>

      <ul className={classes.links}>
        {LINKS.map(({ name, url, icon }) => (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
            >
              <Icon name={icon} size="md" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
