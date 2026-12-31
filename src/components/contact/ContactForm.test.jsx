import React from 'react';
import {
  render, screen, cleanup, fireEvent, act
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../config/theme';
import ContactForm from './ContactForm';

const mockResponse = (status, body) => {
  window.fetch = jest.fn(() => Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body)
  }));
};

const close = jest.fn();

const fillAndSubmit = async({
  name = 'Jo', email = 'jo@example.com', message = 'Hello'
} = {}) => {
  render(
    <ThemeProvider theme={theme}><MemoryRouter>
      <ContactForm side="amphead" formId="1" handleClosePopup={close} />
    </MemoryRouter></ThemeProvider>
  );
  const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type('your name', name);
  type('your email', email);
  type('a brief message', message);
  await act(async() => {
    fireEvent.click(screen.getByText('Submit'));
  });
};

describe('ContactForm', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    close.mockClear();
    mockResponse(200, { status: 'success' });
  });
  afterEach(() => {
    cleanup();
    jest.useRealTimers();
    delete window.fetch;
  });

  it.each([
    [{ name: '   ' }, /fill out all/],
    [{ name: 'a'.repeat(101) }, /100 characters/],
    [{ email: 'jo@example' }, /valid email/],
    [{ email: 'a@example.com, b@example.com' }, /valid email/],
    [{ message: 'a'.repeat(5001) }, /5000 or fewer/]
  ])('does not send invalid fields (case %#)', async(fields, expected) => {
    await fillAndSubmit(fields);
    expect(screen.getByRole('alert')).toHaveTextContent(expected);
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('thanks the visitor, clears the form, then closes', async() => {
    await fillAndSubmit();
    expect(JSON.parse(window.fetch.mock.calls[0][1].body)).toEqual({
      name: 'Jo',
      senderEmail: 'jo@example.com',
      message: 'Hello',
      flag: 'this message was sent from the amphead contact form.',
      clientName: 'amphead.org'
    });
    expect(screen.getByText('Thank you!')).toBeInTheDocument();
    expect(screen.getByLabelText('your name')).toHaveValue('');
    expect(close).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(3000); });
    expect(close).toHaveBeenCalledTimes(1);
  });

  it.each([400, 403, 429, 502])('keeps input on a %i', async(status) => {
    mockResponse(status, { error: 'API says no' });
    await fillAndSubmit();
    expect(screen.getByRole('alert')).toHaveTextContent('API says no');
    expect(screen.queryByText('Thank you!')).toBeNull();
    expect(screen.getByLabelText('your name')).toHaveValue('Jo');
    expect(screen.getByLabelText('your email')).toHaveValue('jo@example.com');
    expect(screen.getByLabelText('a brief message')).toHaveValue('Hello');
  });

  it('shows a fallback error when the request itself fails', async() => {
    window.fetch = jest.fn(() => Promise.reject(new TypeError('offline')));
    await fillAndSubmit();
    expect(screen.getByRole('alert')).toHaveTextContent(/could not be sent/);
    expect(screen.getByLabelText('a brief message')).toHaveValue('Hello');
  });
});
