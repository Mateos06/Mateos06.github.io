export const engine = '/assets/models/intelligence-engine/';
export const assistant = '/assets/models/intelligence-assistant/';
export const workshop = '/assets/environments/workshop/';
export const library = '/assets/models/mechanical-library/';
export const exhibits = [
  {
    name: 'Intelligence engine',
    code: 'AUREL / IE–07',
    image: '/media/aurel.webp',
    desktop: engine + 'intelligence-engine.glb',
    mobile: engine + 'intelligence-engine-mobile.glb',
    clip: 'EXPLODE',
  },
  {
    name: 'Robotic manipulator',
    code: 'KESTREL / P–04',
    image: '/assets/models/robotic-arm/thumb-hero.webp',
    desktop: '/assets/models/robotic-arm/robotic-arm.glb',
    mobile: '/assets/models/robotic-arm/robotic-arm-mobile.glb',
    clip: 'PICK_UP',
  },
  {
    name: 'Invention display',
    code: 'ATRIUM / D–06',
    image: '/assets/models/project-display/thumb-hero.webp',
    desktop: '/assets/models/project-display/project-display.glb',
    mobile: '/assets/models/project-display/project-display-mobile.glb',
    clip: 'CHAMBER_OPEN',
  },
];
export const drawerModel = assistant + 'intelligence-assistant-widget.glb';
export const sculptureParts = [
  'vernier-spur-gear',
  'angular-contact-bearing',
  'chevron-reduction-gear',
].map((id) => library + 'objects-mobile/' + id + '.glb');
export const interiors = ['workshop-cinematic', 'engineering', 'research'].map(
  (name) => workshop + 'backgrounds/' + name + '.webp',
);

export const roomFiles = [
  'architecture',
  'entrance',
  'engineering',
  'research',
  'exterior',
  'gallery',
  'robotics',
].map((x) => workshop + 'modules/' + x + '.glb');
