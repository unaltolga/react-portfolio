// 3. Add one project through the admin form.
describe('Add a project', () => {
  let user;
  const title = `ZZ TEST project ${Date.now()}`;

  before(() => {
    cy.makeTestUser().then((made) => {
      user = made;
      cy.createUserByApi(user);
    });
  });

  after(() => {
    cy.cleanUp(user, title);
  });

  it('adds a project and shows it in the admin list and on the Projects page', () => {
    cy.signInWithForm(user);
    cy.contains('a', 'Manage projects').click();
    cy.location('pathname').should('eq', '/admin/projects');
    cy.contains('a', 'Add project').click();

    cy.get('#projects-title').type(title);
    cy.get('#projects-completion').type('2026-12-01');
    cy.get('#projects-description').type('A project added by the Cypress test.');
    cy.get('#projects-image').type('/images/project-travel.jpg');
    cy.contains('button', 'Add project').click();

    cy.location('pathname').should('eq', '/admin/projects');
    cy.contains('The project was added.');
    cy.contains('tr', title).should('exist');

    cy.contains('nav a', 'Projects').click();
    cy.contains('h2', title).should('exist');
  });
});
