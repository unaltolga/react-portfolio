// 1. Sign up: a visitor creates an account with the sign up form.
describe('Sign up', () => {
  let user;

  before(() => {
    cy.makeTestUser().then((made) => {
      user = made;
    });
  });

  after(() => {
    cy.cleanUp(user);
  });

  it('shows errors for an empty form', () => {
    cy.visit('/signup');
    cy.contains('button', 'Sign up').click();
    cy.contains('Please enter your first name.');
    cy.contains('Please enter a valid email address.');
    cy.contains('The password needs at least 6 characters.');
  });

  it('creates an account and goes to the sign in page', () => {
    cy.visit('/');
    cy.contains('nav a', 'Sign in').click();
    cy.contains('a', 'Create one').click();
    cy.location('pathname').should('eq', '/signup');

    cy.get('#firstname').type(user.firstname);
    cy.get('#lastname').type(user.lastname);
    cy.get('#email').type(user.email);
    cy.get('#password').type(user.password);
    cy.get('#confirm').type(user.password);
    cy.contains('button', 'Sign up').click();

    cy.location('pathname').should('eq', '/signin');
    cy.contains('Your account was created. Please sign in.');
    cy.get('#email').should('have.value', user.email);
  });

  it('does not accept the same email twice', () => {
    cy.visit('/signup');
    cy.get('#firstname').type(user.firstname);
    cy.get('#lastname').type(user.lastname);
    cy.get('#email').type(user.email);
    cy.get('#password').type(user.password);
    cy.get('#confirm').type(user.password);
    cy.contains('button', 'Sign up').click();
    cy.contains('An account with this email already exists.');
  });
});
