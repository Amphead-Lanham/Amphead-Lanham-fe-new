import React, { useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { sendMessage } from '../../services/amphead-api';
import styles from './ContactForm.css';
import PropTypes from 'prop-types';
import { Alert, TextField, Button } from '@mui/material';

const MAX_NAME_LENGTH = 100;
const MAX_MESSAGE_LENGTH = 5000;
// a single address like name@example.com
const EMAIL_PATTERN = /^[^\s@,;<>]+@[^\s@,;<>.]+(\.[^\s@,;<>.]+)+$/;
const DEFAULT_ERROR =
  'Sorry, your message could not be sent. Please try again later.';

const getValidationError = ({ name, senderEmail, message }) => {
  if(!name || !senderEmail || !message) {
    return 'Please fill out all form fields';
  }
  if(name.length > MAX_NAME_LENGTH) {
    return `Please keep your name to ${MAX_NAME_LENGTH} characters or fewer`;
  }
  if(!EMAIL_PATTERN.test(senderEmail)) {
    return 'Please enter a valid email address, like name@example.com';
  }
  if(message.length > MAX_MESSAGE_LENGTH) {
    return `Your message is ${message.length} characters long. ` +
      `Please shorten it to ${MAX_MESSAGE_LENGTH} or fewer.`;
  }
  return null;
};

const ContactForm = ({ side, formId, handleClosePopup }) => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [messageSent, setMessageSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const checkBoxRef = useRef();
  const history = useHistory();
  const clientName = 'amphead.org';
  const flag = `this message was sent from the ${side} contact form.`;

  // Leave the thank-you message up for a moment before closing. Navigating
  // sooner would unmount the form on the detail pages and hide the message.
  useEffect(() => {
    if(!messageSent) return;

    const timer = setTimeout(() => {
      setMessageSent(false);
      handleClosePopup?.();
      history.push(side === 'amphead' ? '/' : '/lanham');
    }, 3000);

    return () => clearTimeout(timer);
  }, [messageSent]);

  const handleSubmit = async e => {
    e.preventDefault();
    if(sending) return;

    const fields = {
      name: name.trim(),
      senderEmail: senderEmail.trim(),
      message: message.trim()
    };

    const validationError = getValidationError(fields);
    setError(validationError);
    if(validationError) return;

    setSending(true);
    try {
      await sendMessage({ ...fields, flag, clientName });
      setName('');
      setSenderEmail('');
      setMessage('');
      setMessageSent(true);
    } catch(err) {
      // API errors look like { error: '...' }; network errors do not
      setError(typeof err?.error === 'string' ? err.error : DEFAULT_ERROR);
    } finally {
      setSending(false);
    }
  };

  const handleChange = ({ target }) => {
    if(target.name === 'name') setName(target.value);
    if(target.name === 'email') setSenderEmail(target.value);
    if(target.name === 'message') setMessage(target.value);
  };

  return (
    <div className={styles[`contact${side}`]} >
      <label htmlFor={'checkbox'} className={styles.Xbox}>X</label>
      <input
        type={'checkbox'}
        id={`checkbox${formId}`}
        className={styles.checkbox}
        ref={checkBoxRef}
      ></input>
      {messageSent &&
      <div className={styles.returnMessage}>
        <h1>Thank you!</h1>
        <h2>
          your message has been sent. We usually respond within one day M-F.
        </h2>
      </div>
      }
      <form
        id={`contact-form${side}${formId}`}
        className={styles.contactForm}
        onSubmit={handleSubmit}
        method={'POST'}
      >
        <div className={styles.inputWrapper}>
          <TextField
            fullWidth
            id={`name${side}${formId}`}
            name={'name'}
            value={name}
            label="your name"
            variant="filled"
            color="zomp"
            onChange={handleChange}
            disabled={sending}
          />
        </div>
        <div className={styles.inputWrapper}>
          <TextField
            fullWidth
            id={`email${side}${formId}`}
            name={'email'}
            value={senderEmail}
            label="your email"
            variant="filled"
            color="zomp"
            onChange={handleChange}
            disabled={sending}
          />
        </div>
        <div className={styles.inputWrapper}>
          <TextField
            fullWidth
            multiline
            id={`message${side}${formId}`}
            name={'message'}
            value={message}
            label="a brief message"
            variant="filled"
            color="zomp"
            onChange={handleChange}
            disabled={sending}
            rows={4}
          />
        </div>
        {error &&
        <div className={styles.inputWrapper}>
          <Alert severity={'error'}>{error}</Alert>
        </div>
        }
        <div className={styles.buttonWrapper}>
          <Button
            variant={'contained'}
            color={'secondary'}
            onClick={handleSubmit}
            disabled={sending}
          >
            {sending ? 'Sending...' : 'Submit'}
          </Button>
        </div>
      </form>
      
    </div>
  );
};

ContactForm.propTypes = {
  side: PropTypes.string.isRequired,
  formId: PropTypes.string.isRequired,
  handleClosePopup: PropTypes.func
};

export default ContactForm;
