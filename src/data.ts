import { Doctor, Department, Article, Leader } from './types';

export const DEPARTMENTS: Department[] = [
  {
    id: 'Cardiology',
    name: 'Cardiology',
    description: 'Comprehensive heart care utilizing the latest non-invasive diagnostic tools and surgical techniques for all ages.',
    icon: 'favorite',
    bgContainerColor: 'bg-primary-container/10',
    textColor: 'text-primary-container'
  },
  {
    id: 'Orthopedics',
    name: 'Orthopedics',
    description: 'Advanced treatment for bone and joint health, from sports injuries to complex reconstructive surgeries.',
    icon: 'orthopedics',
    bgContainerColor: 'bg-secondary-container/20',
    textColor: 'text-secondary'
  },
  {
    id: 'Pediatrics',
    name: 'Pediatrics',
    description: 'Specialized medical care for infants, children, and adolescents in a kid-friendly, supportive environment.',
    icon: 'child_care',
    bgContainerColor: 'bg-tertiary-fixed-dim/20',
    textColor: 'text-tertiary'
  },
  {
    id: 'Neurology',
    name: 'Neurology',
    description: 'Cutting-edge care for neurological disorders, focusing on the brain, spinal cord, and peripheral nerves.',
    icon: 'neurology',
    bgContainerColor: 'bg-primary-fixed/30',
    textColor: 'text-primary'
  },
  {
    id: 'Oncology',
    name: 'Oncology',
    description: 'Personalized cancer treatment plans combining precision medicine, immunotherapy, and dedicated support.',
    icon: 'oncology',
    bgContainerColor: 'bg-error-container/20',
    textColor: 'text-error'
  }
];

export const DOCTORS: Doctor[] = [
  {
    id: 'sterling',
    name: 'Dr. Elena Sterling',
    title: 'Cardiology Specialist',
    department: 'Cardiology',
    schedule: 'Mon - Fri, 9AM-5PM',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAGn-Jp_KL9KmgwwIgjfNPmpXX1AB8CtAHW4vne5g3JnSp8IlicPDG88IwGxJCR608SrTN4jYXsrODZ_oOfkFPsrCcq0DijTD96an3ioE6ya5C7QqPp2xH02QAfDQzozKwCWUmqYvgoZKwF5FTIE0BIHBmI8B7AV53SuJ0hUESHr3gNNDv7UEt9bEVENno70wOO4nNv5GmGV49fTaPlBv0BZXOwjaAFJLzBtr3nAyQExm6MuGfYIfI_cLofdVnmpd-JY-9qbuPFGiU',
    bio: '25+ years in surgical oncology and medical management.'
  },
  {
    id: 'vane',
    name: 'Dr. Julian Vane',
    title: 'Interventional Cardiologist',
    department: 'Cardiology',
    schedule: 'Tue - Sat, 10AM-6PM',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDn3fSGHiUPVf8bpnD6_aMWB9Q2q5zXw788e1usRjHQWunGn44A7RRrKGO2a6weZEb2UAMh7pLr_ngTnm2FTEUq9_8tkkChqv7bLlzgx_uCJjAlabcQ8I98_LAGpNLgvZx9aqxyMR7Pw_2v-Eby_EKHDiVq6puRGuxg3Etv2zx5vCtAnyibjTWP6YvQyIgxdKpjrOeBHIO3WlV30EFh7S7-aiJf5I3kbK1crgtgLXgsLFCqUaqXjat0XFH6jsK7Ubd0tMZFnJEVddU',
    bio: 'Pioneering cardiovascular expert with focus on minimally invasive procedures.'
  },
  {
    id: 'chen',
    name: 'Dr. Sarah Chen',
    title: 'Lead Pediatrician',
    department: 'Pediatrics',
    schedule: 'Mon - Thu, 8AM-4PM',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOlqyf0koPD9BTwvMORaMpDXNtXyMPowlvQcfdD3SP3IOaxBcGtZ4kJuNINUPaPpDXD3S0u0ZIlkeXhtRkgn4HndfjKCTm1v0LwmIXDLh75Vb2lSQoQOadKYDbg2DTUmzQ9MUN0mgaU4L3jX8BBzY5FUZpQKn6OeAbFWKXflkoHmAzFmVctiwl_nLIiOHYufc22_2Q5r4pllQtXiF17h7p2TPphBccwBz_RzSs8QtJtDkALTOOzkXQr_z3wVZlwN-UmKZCyF3ovR0',
    bio: 'Compassionate pediatric care specializing in developmental health and neonatology.'
  },
  {
    id: 'thorne',
    name: 'Dr. Marcus Thorne',
    title: 'Pediatric Surgeon',
    department: 'Pediatrics',
    schedule: 'Wed - Sun, 9AM-3PM',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuApdoL_AROID1oNhHxPAFdwAu-gfhTXrIJL5HMPZy7UQ6sO4V0y0a0eB3aeOuM3q5a0COz9pRmpbY41Sy_zD7Dl5zHWaxLi-m30iLXdmHX_-uDxMPduKuBXRv0aEDEwoY3QaphcwYyrEvlQ27g6xPHbDwVMAXJY7SawdK8AOEQ-j52vP2gPdkbbS9VYybzNq6rOA0nAUJl0t69cmotOvO4uow33uRvkfF2VXxfPQ6icZj2BdcFnsug5D1Ax_fyKoDaxXShSB9hbino',
    bio: 'Board-certified pediatric surgeon dedicated to child surgical excellence.'
  },
  {
    id: 'reddy',
    name: 'Dr. Anika Reddy',
    title: 'Neurosurgeon',
    department: 'Neurology',
    schedule: 'Mon - Fri, 7AM-3PM',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD18QpRlaot3MT2SUd2g9YMQP9BOSxAc_29YHeWKR9VuyW134GT5D77BtZ5svbbPKKrmDNtRgUWxDDjx_UVqBGY6ZYt6yJAIVmV1cqHFTuTrFdGwn6XrSoaBHtQDbCnO64-N1brPP-VIXIrTqNsHxOtIE9zZKSZiZby9VuTsJQ_-GpMYgtPcpaRElrzW2gqN8Qx-_N6rdS2TN2fM1Vryc9YguoOqqeZsZ24ToxpOFi29fHH7kA7ePmj9u8rxAGNUuuhYHMNqUR589I',
    bio: 'Specialist in complex spinal reconstructions and innovative neural micro-surgeries.'
  }
];

export const ARTICLES: Article[] = [
  {
    id: 'art1',
    title: '5 Simple Habits for a Healthier Heart in 2024',
    category: 'Nutrition',
    date: 'October 24, 2024',
    excerpt: 'Cardiologists share essential daily routines that can significantly reduce the risk of cardiovascular disease through minor lifestyle shifts.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAzBwwa5ROiRd3ZlMuZ97bzRx1VnfY1vMFR9JHgvUBhzLaILA0OjCuTgyV7RL7rimpL04Ah0Y0XbDA0DN4wiaUjf8Q3r3whhNVsTWFixaOgLp95Vb44rDSiQYf-F7vAAsVf8FnOQixbb6Wb8GK7U8Hy9UCZHQIYyfqXbWu6pPVe9dhVyAW-yTMBdN0KB5DG5ORLnvCX6P4VLs4u8t1riJVFrEY4mbNZsSytMFIOEWWJUf_iRMeNpr_F9FP6-uW0oI5JPwYJc4PsRlw',
    bgClass: 'bg-secondary'
  },
  {
    id: 'art2',
    title: 'The Future of Precision Surgery at WeCare',
    category: 'Innovation',
    date: 'October 12, 2024',
    excerpt: 'WeCare Hospitals unveils its latest AI-integrated robotic surgical suite, marking a new era in minimally invasive medical procedures.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC_DjgSDyLKRNguG6XJYTDeunpgL13gSTJi0U0cbZcDDE_uQH7Qa7GvaKO_N28M-r_dOwF0XtdEjRYK0DQm-JHlNEOzWyEhXWLpGGn0tym9ZDsxeyKGO007shY5VfYsgT80-ATLMh8fcDc-eoPk3pYJegqrOjPRAcUJHQObp8syC6RYGf49xJrktC7kK6ntyBdd4EH1ichp_iWhnWlVCV5WEgqo8zf9WAQw1hqQdPS4Viiosp27twkoeikj6csu8XDxFov2N2lQ268',
    bgClass: 'bg-primary'
  },
  {
    id: 'art3',
    title: 'Managing Workplace Stress: A Clinical Guide',
    category: 'Wellness',
    date: 'September 28, 2024',
    excerpt: 'Mental health specialists provide actionable strategies for maintaining equilibrium in high-pressure work environments to avoid burnout.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC4eY2cLY5KnLXzL784diHpPYp2OHb5yu0O95fImVumzV9FxyKfdFjhmqUuRb5_Xl2QNdaR8sPE0DrcMrg3BY2YTTpV21Vqk3X9DDa38H9M69A_OMdgFH1cBbNoGOXP4IW-mI6aKv0HEu7gTznr3ZL_rHXAdCmM0gwHiDbF1L-BLJZSpwKoIIUQ7ym8qc8ZWRyCcm4DvimoZ9aeVE6jZNHkFBbHQCwt25Z7HbtjB5FXoyJZcTkHK_QmBGUng1nQWlBE6pI5V5Qk-Kk',
    bgClass: 'bg-tertiary'
  }
];

export const LEADERSHIP: Leader[] = [
  {
    id: 'sterling',
    name: 'Dr. Elena Sterling',
    role: 'Chief Executive Officer',
    detail: '25+ years in surgical oncology and medical management.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWf4VREJ_zisjf8P8doOw3aZOnmQWfmAF9UO6X2vOu_Qcj8T0a-_WTMk4uSNDDKRtd1JO4HMB3H0wsc6pRD9xStrQ1YFdk31asc9vAaF-Jyc0bku2fnf_UJV6D8vNl1JbXvnARngihXLjDVN0LK2BOkGbf4SgdF5D7e2Wjdzu8VWtzGAltFBNBRqEwODJAq5RejEcZuWCzCLUTPHhQ8SV11LPt9EWBpAapZm5HGkhQMiCbKkjVCwmbJohZGmqoECvurYF-ydeC2FA'
  },
  {
    id: 'chen_ldr',
    name: 'Dr. Marcus Chen',
    role: 'Chief Medical Officer',
    detail: 'Leading expert in interventional cardiology and research.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJC23WeuUQtc6M1NG-o-plSzyoQwSBil_XfBHe4ok1pM8mU6Dv9tgUXBdK9_CfhJZFehV7ascJAFK3nw_7nbEb3tZe5FlQaDYq5SUkAIUb8L7iXVXLN56iYLQHdwBWvAeD50LnEfspq9mkxQksjSEFU7w8AK9YXGmyF36vzzbAYGycWNSTFiUCNFxKBxyvuTs665FIA2S4QZ9mWWcfa47APVoDtK43XJEvbEoz7V9b4fRMEIjpUuDQD5c-ysaVZirV8CRCLOeAfn4'
  },
  {
    id: 'jenkins',
    name: 'Sarah Jenkins',
    role: 'Director of Operations',
    detail: 'Master of healthcare administration and strategic logistics.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBexEIPTrzEfXARZ-bUcrQP9kuQdOlTrpWuMBBC5UhidU9Emz5A2Inc7CX7H2CHh-A-hUMWZe9LGfDQIQbxDkHhtw-MGEZagxsr5nwzNvIZSyG8fP56luF5AdCE9kS7U_WCgcLzhuJAzBlcLTs0NWvDCirZwfcYyG4Zw9a9CkvKOXUWfm6JQo9AvooWTmNVWkbUAYynneV_4-6tLd2pNx96LcoIthRF6Ee0Bn4t4pnsnYedFh8oTvugJwSVmTRVKoVmeJLD3hftokk'
  },
  {
    id: 'vance_ldr',
    name: 'Dr. Robert Vance',
    role: 'Head of Innovation',
    detail: 'Pioneer in AI-driven diagnostic tools and genetic research.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOOmTN0JOxV1sqz9adVGoDOhVK1czYwHzkGCpxkUY_c6FVCwFyUR6UzrHyI6hHEH_XweYWQltoh0VScu0jSA_sDNZSuP4JK3aIH0iWwlHHGHaqBVL5VCR7dL8ZAK8JisQvBTSm0LeSZk1q5US_mzZTUdUEXRXq3sfUXwO_tyIKPsszwL2MiRJJmzkA2li4OlgsOY6zrQutQY1DzS7qNWQS64ZK6rS3oewRQvjJbvMYyHGB3iS1GPVRF5H-7H8CpoGGprTt0DFJHlo'
  }
];
