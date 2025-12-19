import type { Elf } from '@/components/common/elf-card'

/**
 * The 4 AI Elves available in the application
 */
export const elvz: Elf[] = [
  {
    slug: 'friday',
    name: 'Friday',
    role: 'AI Assistant',
    description:
      'Generative AI for copy, visuals, and campaign concepts. Your creative partner for all content needs.',
    image: '/elvz/friday.png',
  },
  {
    slug: 'soshie',
    name: 'Soshie',
    role: 'Social Media Manager',
    description:
      'Manages your social media presence across platforms. Schedule, post, and engage with your audience.',
    image: '/elvz/soshie.png',
  },
  {
    slug: 'scribble',
    name: 'Scribble',
    role: 'Copy Writer',
    description:
      'Creates compelling brand copy that converts. From headlines to full campaigns.',
    image: '/elvz/scribble.png',
  },
  {
    slug: 'rankie',
    name: 'Rankie',
    role: 'SEO Specialist',
    description:
      'Optimizes your website for search engines. Boost your rankings and organic traffic.',
    image: '/elvz/rankie.png',
  },
]
