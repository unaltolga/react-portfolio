// Commands shared by the tests. Test data is marked "ZZ TEST" and every test
// deletes what it created, because the local and the live site use the same database.

const apiUrl = () => Cypress.env('apiUrl').replace(/\/+$/, '');

// A new user with a unique email for each test run.
Cypress.Commands.add('makeTestUser', () => {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return cy.wrap({
    firstname: 'ZZ',
    lastname: 'TEST',
    email: `zz-test-${stamp}@example.com`,
    password: `Test-${stamp}`
  });
});

// Creates the user through the backend (the same endpoint the sign up form uses).
Cypress.Commands.add('createUserByApi', (user) => {
  return cy.request('POST', `${apiUrl()}/api/users`, user).its('body.data');
});

// Signs in through the backend and returns the token.
Cypress.Commands.add('tokenFor', (user) => {
  return cy
    .request('POST', `${apiUrl()}/auth/signin`, { email: user.email, password: user.password })
    .its('body.token');
});

// Signs in through the sign in form, like a visitor would.
Cypress.Commands.add('signInWithForm', (user) => {
  cy.visit('/signin');
  cy.get('#email').type(user.email);
  cy.get('#password').type(user.password, { log: false });
  cy.contains('button', 'Sign in').click();
  cy.location('pathname').should('eq', '/admin');
});

// Deletes the test user and any project whose title starts with the given text.
Cypress.Commands.add('cleanUp', (user, projectTitle) => {
  cy.request({
    method: 'POST',
    url: `${apiUrl()}/auth/signin`,
    body: { email: user.email, password: user.password },
    failOnStatusCode: false
  }).then((signin) => {
    if (signin.status !== 200) return;
    const headers = { Authorization: `Bearer ${signin.body.token}` };

    if (projectTitle) {
      cy.request(`${apiUrl()}/api/projects`).then(({ body }) => {
        body.data
          .filter((project) => project.title.startsWith(projectTitle))
          .forEach((project) => {
            cy.request({ method: 'DELETE', url: `${apiUrl()}/api/projects/${project.id}`, headers });
          });
      });
    }

    cy.request({ method: 'DELETE', url: `${apiUrl()}/api/users/${signin.body.user.id}`, headers });
  });
});
