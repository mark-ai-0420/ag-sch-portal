import type { MetadataRoute } from 'next';
import { schoolConfig } from '@/config/school';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${schoolConfig.platformName} - ${schoolConfig.schoolName}`,
    short_name: schoolConfig.platformName,
    description: `Opisyal na School Community Portal ng ${schoolConfig.schoolName}, DepEd ${schoolConfig.region}, ${schoolConfig.division}, ${schoolConfig.district} (School ID: ${schoolConfig.schoolId}).`,
    start_url: '/',
    display: 'standalone',
    background_color: '#FBFBFA',
    theme_color: '#0B2240',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
