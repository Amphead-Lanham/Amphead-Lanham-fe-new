import React from 'react';
import { render, screen } from '@testing-library/react';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import App from './App';
import { Provider } from 'react-redux';
import store from '../../store';
import { mockAllIsIntersecting } from 'react-intersection-observer/test-utils';

const server = setupServer(
  // Not logged in: /verify rejects with 401.
  rest.get(`${process.env.AUTH_API_URL}/:verify`, (req, res, ctx) =>
    res(ctx.status(401), ctx.json({ message: 'jwt must be provided' }))
  ),
  rest.get(process.env.API_URL, (req, res, ctx) => res(ctx.json([])))
);

describe('App component', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it('renders the Amphead home page', async() => {
    // App brings its own Router, AuthProvider and ParallaxProvider.
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    mockAllIsIntersecting(true);

    expect(await screen.findByTestId('ampheadComponent')).toBeInTheDocument();
  });
});
