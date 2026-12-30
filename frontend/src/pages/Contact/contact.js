import { useRef } from 'react';
import emailjs from '@emailjs/browser';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import Input from '../../components/Input/Input';
import Title from '../../components/Title/Title';
import { EMAIL } from '../../constants/patterns';
import page from '../../styles/page.module.css';
import classes from './contact.module.css';

// These EmailJS values are made to be public.
const EMAILJS_SERVICE = 'service_n40qigl';
const EMAILJS_TEMPLATE = 'template_wtl1zmb';
const EMAILJS_PUBLIC_KEY = 'pMoNR7z4RCbDQ8WbA';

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
        EMAILJS_PUBLIC_KEY,
      );
      toast.success('Message sent successfully!');
      reset();
    } catch {
      toast.error('The message was not sent, please try again');
    }
  };

  return (
    <div className={`${page.page} ${page.columns} ${classes.layout}`}>
      <div className={classes.intro}>
        <img
          src="https://res.cloudinary.com/dl7e8qndf/image/upload/f_auto,q_auto,w_900/v1734800488/image16_cofuwi.png"
          alt=""
        />
        <h1>Contact Me</h1>
        <p>
          <Icon name="email" />{' '}
          <a href="mailto:shanisoni7084@gmail.com">shanisoni7084@gmail.com</a>
        </p>
      </div>
      <div className={page.card}>
        <Title title="Email Me" as="h2" />
        <form
          ref={form}
          className={page.form}
          onSubmit={handleSubmit(send)}
          noValidate
        >
          <Input
            type="email"
            label="Your Email"
            icon="email"
            autoComplete="email"
            {...register('from_email', { required: true, pattern: EMAIL })}
            error={errors.from_email}
          />
          <Input
            label="Your Name"
            icon="user"
            autoComplete="name"
            {...register('from_name', { required: true })}
            error={errors.from_name}
          />
          <Input
            label="Subject"
            icon="edit"
            {...register('subject', { required: true })}
            error={errors.subject}
          />
          <Input
            multiline
            label="Message"
            icon="message"
            {...register('message', { required: true })}
            error={errors.message}
          />
          <Button
            type="submit"
            icon="send"
            text={isSubmitting ? 'Sending...' : 'Send'}
            disabled={isSubmitting}
          />
        </form>
      </div>
    </div>
  );
}
