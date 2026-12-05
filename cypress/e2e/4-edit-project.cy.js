// 4. Edit one project through the admin form.
describe('Edit a project', () => {
  let user;
  const title = `ZZ TEST project ${Date.now()}`;
  const newTitle = `${title} (edited)`;

  before(() => {
    cy.makeTestUser().then((made) => {
      user = made;
      cy.createUserByApi(user);
      // The project to edit is created through the backend with the user's token.
      cy.tokenFor(user).then((token) => {
        cy.request({
          method: 'POST',
          url: `${Cypress.env('apiUrl')}/api/projects`,
          headers: { Authorization: `Bearer ${token}` },
          body: { title, description: 'A project the Cypress test will edit.' }
        });
      });
    });
  });

  after(() => {
    cy.cleanUp(user, title);
  });

  it('changes the title and the description of a project', () => {
    cy.signInWithForm(user);
    cy.visit('/admin/projects');
    cy.contains('tr', title).within(() => {
      cy.contains('a', 'Edit').click();
    });

    cy.location('pathname').should('match', /^\/admin\/projects\/[a-f0-9]+\/edit$/);
    cy.get('#projects-title').should('have.value', title).clear().type(newTitle);
    cy.get('#projects-description').clear().type('Edited by the Cypress test.');
    cy.contains('button', 'Save changes').click();

    cy.location('pathname').should('eq', '/admin/projects');
    cy.contains('The project was updated.');
    cy.contains('tr', newTitle).should('contain', 'Edited by the Cypress test.');
  });
});
