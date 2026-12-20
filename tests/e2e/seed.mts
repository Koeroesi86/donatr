export const accessCode = 'e2e-full-access';

export const seed = {
  organisation: { 'org-1': { id: 'org-1', name: 'Red Cross', description: 'We collect blankets.' } },
  location: {
    'loc-1': {
      id: 'loc-1',
      organisationId: 'org-1',
      name: 'North Branch',
      location: { lat: 47.5, lng: 19.05, text: 'Main street 1' },
    },
  },
  need: { 'need-1': { id: 'need-1', locationId: 'loc-1', name: 'Blankets' } },
  access: { 'access-1': { id: 'access-1', code: accessCode, all: true, translations: true } },
};
