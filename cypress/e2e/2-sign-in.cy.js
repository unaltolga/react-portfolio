// 2. Sign in: the user signs in, the token is stored and the admin area opens.
describe('Sign in', () => {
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

  it('keeps the admin area closed before signing in', () => {
    cy.visit('/');
    cy.contains('nav a', 'Admin').should('not.exist');
    cy.visit('/admin/projects');
    cy.location('pathname').should('eq', '/signin');
    cy.contains('Please sign in to open the admin area.');
  });

  it('shows an error for a wrong password', () => {
    cy.visit('/signin');
    cy.get('#email').type(user.email);
    cy.get('#password').type('wrong-password');
    cy.contains('button', 'Sign in').click();
    cy.contains("Email and password don't match.");
    cy.location('pathname').should('eq', '/signin');
  });

  it('signs in, stores the token and opens the admin dashboard', () => {
    cy.signInWithForm(user);
    cy.contains('h1', 'Admin dashboard');
    cy.contains(`Signed in as ZZ TEST (${user.email})`);
    cy.contains('nav a', 'Admin').should('exist');
    cy.contains('nav button', 'Sign out').should('exist');
    cy.window().then((win) => {
      const stored = JSON.parse(win.localStorage.getItem('portfolio-auth'));
      expect(stored.token.split('.')).to.have.length(3);
      expect(stored.user.email).to.eq(user.email);
    });
  });
});
