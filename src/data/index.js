export const projectCategories = [
  'All',
  'Web',
  'AI / ML',
  'Cloud',
  'Java',
  'Rust',
];

export const projects = [
  {
    name: 'Wordle',
    image: '/wordle.webp',
    link: 'https://jungp22-wordle.netlify.app/',
    description: 'Recreation of the famous online game.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    categories: ['Web'],
  },
  {
    name: 'FarmLink',
    image: '/farmlink.webp',
    link: 'https://github.com/Lmah0/FarmLink',
    description: 'Mock e-commerce website built with a team of 6.',
    tags: ['React', 'PostgreSQL', 'Flask'],
    categories: ['Web'],
  },
  {
    name: 'DoorDash ETA Model',
    image: '/mlproject.webp',
    link: 'https://github.com/jp9124/doordash-eta-prediction-model/tree/main',
    description: 'Regression model to predict delivery ETAs.',
    tags: ['Python', 'scikit-learn', 'ML'],
    categories: ['AI / ML'],
  },
  {
    name: 'Lotion++',
    image: '/lotionpp.webp',
    link: 'https://lotionplusplus.netlify.app/',
    description: 'Notes app built with React; used Terraform to provision AWS services.',
    tags: ['React', 'Terraform', 'AWS'],
    categories: ['Web', 'Cloud'],
  },
  {
    name: 'ObituaryGPT',
    image: '/obituarygpt.webp',
    link: 'https://obituarygpt.netlify.app/',
    description: 'Obituary generator built with React; used Cloudinary, OpenAI API, and Terraform for AWS.',
    tags: ['React', 'Cloudinary', 'OpenAI API', 'Terraform', 'AWS'],
    categories: ['Web', 'AI / ML', 'Cloud'],
  },
  {
    name: 'Pong',
    image: '/pong.webp',
    link: 'https://github.com/jp9124/pong',
    description: 'Recreation of the famous 1972 video game implemented with Rust.',
    tags: ['Rust', 'Macroquad'],
    categories: ['Rust'],
  },
  {
    name: 'Animal Rescue Scheduler',
    image: '/animalrescue.webp',
    imagePosition: 'top',
    link: '#/demo/animal-rescue-scheduler',
    repo: 'https://github.com/jp9124/animal-rescue-scheduler',
    hasDemo: true,
    description: 'Desktop app that builds daily volunteer schedules for a wildlife rescue.',
    tags: ['Java', 'Swing', 'MySQL', 'JUnit'],
    categories: ['Java'],
  },
  {
    name: 'Subway Screen Plus',
    image: '/subwayscreen.webp',
    link: '#/demo/subway-screen-plus',
    hasDemo: true,
    description: 'Subway train display with a live network map, ads, weather, news, and spoken stop announcements.',
    tags: ['Java', 'Swing', 'SQLite', 'Maven'],
    categories: ['Java'],
  },
];

export const experience = [];

export const volunteeringExperience = [
  {
    role: 'Library Volunteer',
    org: 'Bowness Public Library',
    duration: '2020',
    location: 'Calgary, AB, Canada',
  },
];

export const education = [
  {
    role: 'B.Sc. in Software Engineering',
    org: 'University of Calgary',
    duration: '2021 – 2026',
    location: 'Calgary, AB, Canada',
  },
  {
    role: 'High School Diploma',
    org: 'Western Canada High School',
    duration: '2018 – 2021',
    location: 'Calgary, AB, Canada',
  },
];
