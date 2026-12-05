// 5. Sign out: the token is deleted and the admin area is closed again.
describe('Sign out', () => {
  let user;

  before(() => {
    cy.makeTestUser().then((made) => {
      user = made;
      cy.createUserByApi(user);
    });
  });

  after(() => {
    cy.cleanUp(user);
  });

  it('signs out, removes the token and hides the admin area', () => {
    cy.signInWithForm(user);
    cy.contains('nav button', 'Sign out').click();

    cy.location('pathname').should('eq', '/signin');
    cy.contains('You have signed out.');
    cy.contains('nav a', 'Sign in').should('exist');
    cy.contains('nav a', 'Admin').should('not.exist');
    cy.window().its('localStorage').invoke('getItem', 'portfolio-auth').should('be.null');

    cy.visit('/admin');
    cy.location('pathname').should('eq', '/signin');
  });
});
