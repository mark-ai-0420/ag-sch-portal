import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Daine Elementary School Community Portal',
    short_name: 'Daine ES Portal',
    description: 'Opisyal na School Community Portal ng Daine Elementary School, DepEd Region IV-A CALABARZON, Division of Cavite, District of Indang (School ID: 107985).',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFDF8',
    theme_color: '#1E3A5F',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
