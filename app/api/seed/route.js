import { NextResponse } from 'next/server';
import db from '@/lib/db';

const sampleData = [
  {
    title: 'Inception',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
    youtube_url: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    thumbnail_url: 'https://img.youtube.com/vi/YoHD9XEInc0/maxresdefault.jpg',
    category: 'movie',
    genre: 'Action, Sci-Fi',
    year: 2010,
    rating: 'PG-13',
    duration: '2h 28m',
    is_featured: 1,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 1,
    is_continue_watching: 0
  },
  {
    title: 'Interstellar',
    description: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.',
    youtube_url: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    thumbnail_url: 'https://img.youtube.com/vi/zSWdZVtXT7E/maxresdefault.jpg',
    category: 'movie',
    genre: 'Adventure, Drama, Sci-Fi',
    year: 2014,
    rating: 'PG-13',
    duration: '2h 49m',
    is_featured: 1,
    is_trending: 0,
    is_top10: 1,
    top10_rank: 2,
    is_continue_watching: 1,
    watch_progress: 45
  },
  {
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    youtube_url: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    thumbnail_url: 'https://img.youtube.com/vi/EXeTwQWrcwY/maxresdefault.jpg',
    category: 'movie',
    genre: 'Action, Crime, Drama',
    year: 2008,
    rating: 'PG-13',
    duration: '2h 32m',
    is_featured: 0,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 3,
    is_continue_watching: 0
  },
  {
    title: 'Stranger Things',
    description: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.',
    youtube_url: 'https://www.youtube.com/watch?v=b9EkMc79ZSU',
    thumbnail_url: 'https://img.youtube.com/vi/b9EkMc79ZSU/maxresdefault.jpg',
    category: 'tvshow',
    genre: 'Drama, Fantasy, Horror',
    year: 2016,
    rating: 'TV-14',
    season_info: '4 Seasons',
    is_featured: 1,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 4,
    is_continue_watching: 1,
    watch_progress: 80
  },
  {
    title: 'Breaking Bad',
    description: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student in order to secure his family's future.",
    youtube_url: 'https://www.youtube.com/watch?v=HhesaQXLnao',
    thumbnail_url: 'https://img.youtube.com/vi/HhesaQXLnao/maxresdefault.jpg',
    category: 'tvshow',
    genre: 'Crime, Drama, Thriller',
    year: 2008,
    rating: 'TV-MA',
    season_info: '5 Seasons',
    is_featured: 0,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 5,
    is_continue_watching: 0
  },
  {
    title: 'The Witcher',
    description: 'Geralt of Rivia, a solitary monster hunter, struggles to find his place in a world where people often prove more wicked than beasts.',
    youtube_url: 'https://www.youtube.com/watch?v=ndl1W4ltcmg',
    thumbnail_url: 'https://img.youtube.com/vi/ndl1W4ltcmg/maxresdefault.jpg',
    category: 'original',
    genre: 'Action, Adventure, Drama',
    year: 2019,
    rating: 'TV-MA',
    season_info: '3 Seasons',
    is_featured: 1,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 6,
    is_continue_watching: 1,
    watch_progress: 15
  },
  {
    title: 'Squid Game',
    description: "Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits with deadly high stakes.",
    youtube_url: 'https://www.youtube.com/watch?v=oqxAJKy0ii4',
    thumbnail_url: 'https://img.youtube.com/vi/oqxAJKy0ii4/maxresdefault.jpg',
    category: 'original',
    genre: 'Action, Drama, Mystery',
    year: 2021,
    rating: 'TV-MA',
    season_info: '1 Season',
    is_featured: 0,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 7,
    is_continue_watching: 0
  },
  {
    title: 'Money Heist',
    description: 'An unusual group of robbers attempt to carry out the most perfect robbery in Spanish history - stealing 2.4 billion euros from the Royal Mint of Spain.',
    youtube_url: 'https://www.youtube.com/watch?v=_InqQJRqGW4',
    thumbnail_url: 'https://img.youtube.com/vi/_InqQJRqGW4/maxresdefault.jpg',
    category: 'original',
    genre: 'Action, Crime, Drama',
    year: 2017,
    rating: 'TV-MA',
    season_info: '5 Parts',
    is_featured: 0,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 8,
    is_continue_watching: 0
  },
  {
    title: 'Peaky Blinders',
    description: 'A gangster family epic set in 1900s England, centering on a gang who sew razor blades in the peaks of their caps, and their fierce boss Tommy Shelby.',
    youtube_url: 'https://www.youtube.com/watch?v=oVzVdvGIC7U',
    thumbnail_url: 'https://img.youtube.com/vi/oVzVdvGIC7U/maxresdefault.jpg',
    category: 'tvshow',
    genre: 'Crime, Drama',
    year: 2013,
    rating: 'TV-MA',
    season_info: '6 Seasons',
    is_featured: 1,
    is_trending: 0,
    is_top10: 1,
    top10_rank: 9,
    is_continue_watching: 0
  },
  {
    title: 'Wednesday',
    description: "Follows Wednesday Addams' years as a student, when she attempts to master her emerging psychic ability, thwart and solve the mystery that embroiled her parents.",
    youtube_url: 'https://www.youtube.com/watch?v=b_TkFexkCXA',
    thumbnail_url: 'https://img.youtube.com/vi/b_TkFexkCXA/maxresdefault.jpg',
    category: 'original',
    genre: 'Comedy, Crime, Fantasy',
    year: 2022,
    rating: 'TV-14',
    season_info: '1 Season',
    is_featured: 0,
    is_trending: 1,
    is_top10: 1,
    top10_rank: 10,
    is_continue_watching: 1,
    watch_progress: 30
  },
  {
    title: 'Oppenheimer',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    youtube_url: 'https://www.youtube.com/watch?v=uYPbbksJxIg',
    thumbnail_url: 'https://img.youtube.com/vi/uYPbbksJxIg/maxresdefault.jpg',
    category: 'movie',
    genre: 'Biography, Drama, History',
    year: 2023,
    rating: 'R',
    duration: '3h',
    is_featured: 1,
    is_trending: 1,
    is_top10: 0,
    is_continue_watching: 0
  },
  {
    title: 'Dune',
    description: "A noble family becomes embroiled in a war for control over the galaxy's most valuable asset while its heir becomes troubled by visions of a dark future.",
    youtube_url: 'https://www.youtube.com/watch?v=n9xhJrPXop4',
    thumbnail_url: 'https://img.youtube.com/vi/n9xhJrPXop4/maxresdefault.jpg',
    category: 'movie',
    genre: 'Action, Adventure, Drama',
    year: 2021,
    rating: 'PG-13',
    duration: '2h 35m',
    is_featured: 1,
    is_trending: 0,
    is_top10: 0,
    is_continue_watching: 1,
    watch_progress: 60
  },
  {
    title: 'The Batman',
    description: "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption and question his family's involvement.",
    youtube_url: 'https://www.youtube.com/watch?v=mqqft2x_Aa4',
    thumbnail_url: 'https://img.youtube.com/vi/mqqft2x_Aa4/maxresdefault.jpg',
    category: 'movie',
    genre: 'Action, Crime, Drama',
    year: 2022,
    rating: 'PG-13',
    duration: '2h 56m',
    is_featured: 0,
    is_trending: 1,
    is_top10: 0,
    is_continue_watching: 0
  },
  {
    title: 'Top Gun: Maverick',
    description: "After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past when he leads TOP GUN's elite graduates on a mission.",
    youtube_url: 'https://www.youtube.com/watch?v=giXco2jaZ_4',
    thumbnail_url: 'https://img.youtube.com/vi/giXco2jaZ_4/maxresdefault.jpg',
    category: 'movie',
    genre: 'Action, Drama',
    year: 2022,
    rating: 'PG-13',
    duration: '2h 10m',
    is_featured: 1,
    is_trending: 1,
    is_top10: 0,
    is_continue_watching: 0
  },
  {
    title: 'Avatar: The Way of Water',
    description: "Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns, Jake must work with Neytiri and the army of the Na'vi race to protect their home.",
    youtube_url: 'https://www.youtube.com/watch?v=d9MyW72ELq0',
    thumbnail_url: 'https://img.youtube.com/vi/d9MyW72ELq0/maxresdefault.jpg',
    category: 'movie',
    genre: 'Action, Adventure, Fantasy',
    year: 2022,
    rating: 'PG-13',
    duration: '3h 12m',
    is_featured: 1,
    is_trending: 1,
    is_top10: 0,
    is_continue_watching: 1,
    watch_progress: 10
  }
];

export async function POST(request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let count = 0;
    for (const item of sampleData) {
      await db.addContent(item);
      count++;
    }

    return NextResponse.json({ success: true, seeded: count });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
