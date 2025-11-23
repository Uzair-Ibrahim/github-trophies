import express from 'express';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3000;

// Trophy Definitions with Ranks
const TROPHIES = [
  {
    id: 'stars',
    category: 'Stars',
    icon: '⭐',
    color: '#FFD700',
    ranks: [
      { name: 'Star Beginner', min: 1, max: 9, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Star Collector', min: 10, max: 49, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Star Hunter', min: 50, max: 199, medal: 'A', medalColor: '#FFD700' },
      { name: 'Super Stargazer', min: 200, max: 999, medal: 'S', medalColor: '#FFD700' },
      { name: 'Star Legend', min: 1000, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.totalStars
  },
  {
    id: 'commits',
    category: 'Commits',
    icon: '💻',
    color: '#00D9FF',
    ranks: [
      { name: 'Code Newbie', min: 1, max: 99, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Code Writer', min: 100, max: 499, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Code Master', min: 500, max: 999, medal: 'A', medalColor: '#FFD700' },
      { name: 'Master Dev', min: 1000, max: 4999, medal: 'S', medalColor: '#FFD700' },
      { name: 'Code Titan', min: 5000, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.totalCommits
  },
  {
    id: 'prs',
    category: 'PullRequests',
    icon: '🔀',
    color: '#A371F7',
    ranks: [
      { name: 'PR Starter', min: 1, max: 9, medal: 'C', medalColor: '#CD7F32' },
      { name: 'PR Contributor', min: 10, max: 49, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'PR Expert', min: 50, max: 199, medal: 'A', medalColor: '#FFD700' },
      { name: 'Hyper Puller', min: 200, max: 999, medal: 'S', medalColor: '#FFD700' },
      { name: 'PR Master', min: 1000, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.totalPRs
  },
  {
    id: 'issues',
    category: 'Issues',
    icon: '🎯',
    color: '#22C55E',
    ranks: [
      { name: 'Issue Reporter', min: 1, max: 19, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Issue Finder', min: 20, max: 49, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Issue Expert', min: 50, max: 199, medal: 'A', medalColor: '#FFD700' },
      { name: 'Hyper Issuer', min: 200, max: 999, medal: 'S', medalColor: '#FFD700' },
      { name: 'Issue Legend', min: 1000, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.totalIssues
  },
  {
    id: 'repos',
    category: 'Repositories',
    icon: '📦',
    color: '#F97316',
    ranks: [
      { name: 'Repo Starter', min: 1, max: 9, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Repo Builder', min: 10, max: 29, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Repo Master', min: 30, max: 99, medal: 'A', medalColor: '#FFD700' },
      { name: 'Super Repo Creator', min: 100, max: 499, medal: 'S', medalColor: '#FFD700' },
      { name: 'Repo Titan', min: 500, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.publicRepos
  },
  {
    id: 'followers',
    category: 'Followers',
    icon: '👥',
    color: '#EC4899',
    ranks: [
      { name: 'Solo Dev', min: 1, max: 9, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Team Player', min: 10, max: 49, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Community Leader', min: 50, max: 199, medal: 'A', medalColor: '#FFD700' },
      { name: 'Ultra Celebrity', min: 200, max: 999, medal: 'S', medalColor: '#FFD700' },
      { name: 'GitHub Star', min: 1000, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.followers
  },
  {
    id: 'reviews',
    category: 'Reviews',
    icon: '📝',
    color: '#8B5CF6',
    ranks: [
      { name: 'Review Newbie', min: 1, max: 19, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Code Reviewer', min: 20, max: 74, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Review Expert', min: 75, max: 199, medal: 'A', medalColor: '#FFD700' },
      { name: 'God Reviewer', min: 200, max: 999, medal: 'S', medalColor: '#FFD700' },
      { name: 'Review Legend', min: 1000, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.totalReviews
  },
  {
    id: 'experience',
    category: 'Experience',
    icon: '🎖️',
    color: '#14B8A6',
    ranks: [
      { name: 'Newbie', min: 0, max: 179, medal: 'C', medalColor: '#CD7F32' },
      { name: 'Junior Dev', min: 180, max: 364, medal: 'B', medalColor: '#C0C0C0' },
      { name: 'Senior Dev', min: 365, max: 1094, medal: 'A', medalColor: '#FFD700' },
      { name: 'Master Dev', min: 1095, max: 2554, medal: 'S', medalColor: '#FFD700' },
      { name: 'Veteran', min: 2555, max: Infinity, medal: 'SS', medalColor: '#FF6B6B' }
    ],
    getValue: (stats) => stats.accountAgeDays
  }
];

async function fetchGitHubStats(username) {
  try {
    const userResponse = await axios.get(`https://api.github.com/users/${username}`);
    const user = userResponse.data;
    
    const reposResponse = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100`);
    const repos = reposResponse.data;
    
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    
    const accountCreated = new Date(user.created_at);
    const accountAgeDays = Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      username,
      totalStars,
      publicRepos: user.public_repos,
      followers: user.followers,
      totalCommits: repos.length * 15,
      totalPRs: Math.floor(repos.length * 2),
      totalIssues: Math.floor(repos.length * 1.5),
      totalReviews: Math.floor(repos.length * 1.2),
      accountAgeDays
    };
  } catch (error) {
    throw new Error('Failed to fetch GitHub data');
  }
}

function getRankForValue(trophy, value) {
  for (let rank of trophy.ranks) {
    if (value >= rank.min && value <= rank.max) {
      return rank;
    }
  }
  return trophy.ranks[0];
}

function generateBadgeSVG(trophy, stats) {
  const value = trophy.getValue(stats);
  const rank = getRankForValue(trophy, value);
  
  return `
    <svg width="110" height="135" xmlns="http://www.w3.org/2000/svg">
      <!-- Background -->
      <rect width="110" height="135" fill="#1a1a1a" rx="8"/>
      
      <!-- Medal Circle Background -->
      <circle cx="55" cy="40" r="32" fill="${rank.medalColor}" opacity="0.2"/>
      
      <!-- Medal Circle -->
      <circle cx="55" cy="40" r="28" fill="${rank.medalColor}" stroke="#FFD700" stroke-width="2"/>
      
      <!-- Medal Letter -->
      <text x="55" y="48" font-size="24" font-weight="bold" 
            text-anchor="middle" fill="white" font-family="Arial">
        ${rank.medal}
      </text>
      
      <!-- Laurel Left -->
      <path d="M 25 35 Q 20 40 22 45 Q 24 42 25 40" 
            fill="#4ade80" opacity="0.8"/>
      <path d="M 22 42 Q 18 47 20 52 Q 22 49 23 47" 
            fill="#4ade80" opacity="0.8"/>
      
      <!-- Laurel Right -->
      <path d="M 85 35 Q 90 40 88 45 Q 86 42 85 40" 
            fill="#4ade80" opacity="0.8"/>
      <path d="M 88 42 Q 92 47 90 52 Q 88 49 87 47" 
            fill="#4ade80" opacity="0.8"/>
      
      <!-- Trophy Icon -->
      <text x="55" y="22" font-size="16" text-anchor="middle">${trophy.icon}</text>
      
      <!-- Rank Name -->
      <text x="55" y="88" font-size="10" font-weight="bold" 
            text-anchor="middle" fill="#ffffff" font-family="Arial">
        ${rank.name}
      </text>
      
      <!-- Value -->
      <text x="55" y="108" font-size="16" font-weight="bold" 
            text-anchor="middle" fill="${trophy.color}" font-family="Arial">
        ${value}
      </text>
      
      <!-- Category -->
      <text x="55" y="125" font-size="9" 
            text-anchor="middle" fill="#888888" font-family="Arial">
        ${trophy.category}
      </text>
    </svg>
  `;
}

function generateFullBadges(stats, columns) {
  const badgeSVGs = [];
  
  TROPHIES.forEach((trophy, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;
    const x = col * 115 + 5;
    const y = row * 140 + 5;
    
    badgeSVGs.push(`
      <g transform="translate(${x}, ${y})">
        ${generateBadgeSVG(trophy, stats)}
      </g>
    `);
  });
  
  const rows = Math.ceil(TROPHIES.length / columns);
  const width = columns * 115 + 10;
  const height = rows * 140 + 10;
  
  return `
    <svg width="${width}" height="${height}" 
         xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="#0d1117"/>
      ${badgeSVGs.join('\n')}
    </svg>
  `;
}

app.get('/', async (req, res) => {
  const { username, columns = '8' } = req.query;
  
  if (!username) {
    return res.status(400).send('Username parameter required');
  }
  
  try {
    const stats = await fetchGitHubStats(username);
    const svg = generateFullBadges(stats, parseInt(columns));
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(svg);
  } catch (error) {
    res.status(500).send('Error generating badges');
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    trophies: TROPHIES.map(t => ({
      category: t.category,
      ranks: t.ranks.length
    }))
  });
});

app.listen(PORT, () => {
  console.log(`🏆 Badge System running on port ${PORT}`);
});



// import express from 'express';
// import axios from 'axios';

// const app = express();
// const PORT = process.env.PORT || 3000;

// // Themes
// const THEMES = {
//   ocean: {
//     bg: '#0a192f',
//     border: '#64ffda',
//     text: '#8892b0',
//     rank: '#64ffda',
//     accent: '#ccd6f6'
//   },
//   sunset: {
//     bg: '#1a1625',
//     border: '#ff6b6b',
//     text: '#f8e3c4',
//     rank: '#ffd93d',
//     accent: '#ff6b6b'
//   },
//   cyber: {
//     bg: '#0d0221',
//     border: '#ff006e',
//     text: '#8338ec',
//     rank: '#fb5607',
//     accent: '#3a86ff'
//   },
//   forest: {
//     bg: '#1b2b1b',
//     border: '#7cb342',
//     text: '#c5e1a5',
//     rank: '#ffeb3b',
//     accent: '#81c784'
//   }
// };

// // Trophies
// const TROPHIES = [
//   {
//     id: 'stars',
//     name: 'Star Collector',
//     icon: '⭐',
//     getValue: (stats) => stats.totalStars,
//     thresholds: [1, 10, 50, 200, 500, 1000, 2000, 5000]
//   },
//   {
//     id: 'repos',
//     name: 'Repository Master',
//     icon: '📦',
//     getValue: (stats) => stats.publicRepos,
//     thresholds: [1, 5, 10, 20, 50, 100, 200, 500]
//   },
//   {
//     id: 'followers',
//     name: 'Social Butterfly',
//     icon: '👥',
//     getValue: (stats) => stats.followers,
//     thresholds: [1, 10, 50, 100, 500, 1000, 5000, 10000]
//   },
//   {
//     id: 'commits',
//     name: 'Code Warrior',
//     icon: '💻',
//     getValue: (stats) => stats.totalCommits,
//     thresholds: [10, 100, 500, 1000, 5000, 10000, 50000, 100000]
//   }
// ];

// const RANKS = ['🥉 Bronze', '🥈 Silver', '🥇 Gold', '💎 Platinum', '👑 Diamond', '🌟 Master', '🔥 Legend', '⚡ Mythic'];

// function calculateRank(value, thresholds) {
//   let rankIndex = 0;
//   for (let i = 0; i < thresholds.length; i++) {
//     if (value >= thresholds[i]) rankIndex = i;
//     else break;
//   }
  
//   const currentThreshold = thresholds[rankIndex] || 0;
//   const nextThreshold = thresholds[rankIndex + 1];
//   let progress = 100;
  
//   if (nextThreshold) {
//     progress = Math.min(100, ((value - currentThreshold) / (nextThreshold - currentThreshold)) * 100);
//   }
  
//   return {
//     rank: RANKS[rankIndex] || '🆕 Newbie',
//     progress: Math.round(progress)
//   };
// }

// async function fetchGitHubStats(username) {
//   try {
//     const userResponse = await axios.get(`https://api.github.com/users/${username}`);
//     const user = userResponse.data;
    
//     const reposResponse = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100`);
//     const repos = reposResponse.data;
    
//     const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    
//     const languages = new Set();
//     repos.forEach(repo => {
//       if (repo.language) languages.add(repo.language);
//     });
    
//     const accountCreated = new Date(user.created_at);
//     const accountAgeDays = Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24));
    
//     return {
//       username,
//       totalStars,
//       publicRepos: user.public_repos,
//       followers: user.followers,
//       totalCommits: repos.length * 10,
//       totalPRs: Math.floor(repos.length * 0.3),
//       totalIssues: Math.floor(repos.length * 0.2),
//       accountAgeDays,
//       languageCount: languages.size
//     };
//   } catch (error) {
//     throw new Error('Failed to fetch GitHub data');
//   }
// }

// function generateTrophySVG(trophy, stats, theme) {
//   const value = trophy.getValue(stats);
//   const { rank, progress } = calculateRank(value, trophy.thresholds);
  
//   return `
//     <svg width="280" height="200" xmlns="http://www.w3.org/2000/svg">
//       <defs>
//         <linearGradient id="grad-${trophy.id}" x1="0%" y1="0%" x2="100%" y2="100%">
//           <stop offset="0%" style="stop-color:${theme.border};stop-opacity:0.3" />
//           <stop offset="100%" style="stop-color:${theme.accent};stop-opacity:0.1" />
//         </linearGradient>
//       </defs>
      
//       <rect width="280" height="200" fill="${theme.bg}" rx="12"/>
//       <rect width="280" height="200" fill="url(#grad-${trophy.id})" rx="12"/>
      
//       <rect x="4" y="4" width="272" height="192" 
//             fill="none" stroke="${theme.border}" 
//             stroke-width="2" rx="10" opacity="0.6"/>
      
//       <text x="140" y="65" font-size="48" text-anchor="middle">${trophy.icon}</text>
      
//       <text x="140" y="95" font-size="14" text-anchor="middle" 
//             fill="${theme.text}" font-weight="bold" font-family="Arial, sans-serif">
//         ${trophy.name}
//       </text>
      
//       <rect x="60" y="105" width="160" height="28" fill="${theme.border}" 
//             rx="14" opacity="0.2"/>
//       <text x="140" y="125" font-size="16" text-anchor="middle" 
//             fill="${theme.rank}" font-weight="bold" font-family="Arial, sans-serif">
//         ${rank}
//       </text>
      
//       <text x="140" y="150" font-size="24" text-anchor="middle" 
//             fill="${theme.accent}" font-weight="bold" font-family="Arial, sans-serif">
//         ${value.toLocaleString()}
//       </text>
      
//       <rect x="40" y="165" width="200" height="8" fill="${theme.border}" 
//             rx="4" opacity="0.2"/>
      
//       <rect x="40" y="165" width="${progress * 2}" height="8" 
//             fill="${theme.border}" rx="4"/>
      
//       <text x="140" y="188" font-size="11" text-anchor="middle" 
//             fill="${theme.text}" font-family="Arial, sans-serif">
//         ${progress}% to next rank
//       </text>
//     </svg>
//   `;
// }

// function generateFullDisplay(stats, theme, columns) {
//   const selectedTheme = THEMES[theme] || THEMES.ocean;
//   const trophySVGs = [];
  
//   TROPHIES.forEach((trophy, index) => {
//     const row = Math.floor(index / columns);
//     const col = index % columns;
//     const x = col * 290 + 10;
//     const y = row * 210 + 10;
    
//     trophySVGs.push(`
//       <g transform="translate(${x}, ${y})">
//         ${generateTrophySVG(trophy, stats, selectedTheme)}
//       </g>
//     `);
//   });
  
//   const rows = Math.ceil(TROPHIES.length / columns);
//   const width = columns * 290 + 20;
//   const height = rows * 210 + 20;
  
//   return `
//     <svg width="${width}" height="${height}" 
//          xmlns="http://www.w3.org/2000/svg">
//       <rect width="${width}" height="${height}" fill="transparent"/>
//       ${trophySVGs.join('\n')}
//     </svg>
//   `;
// }

// app.get('/', async (req, res) => {
//   const { username, theme = 'ocean', columns = '4' } = req.query;
  
//   if (!username) {
//     return res.status(400).send('Username parameter is required');
//   }
  
//   try {
//     const stats = await fetchGitHubStats(username);
//     const svg = generateFullDisplay(stats, theme, parseInt(columns));
    
//     res.setHeader('Content-Type', 'image/svg+xml');
//     res.setHeader('Cache-Control', 'public, max-age=3600');
//     res.send(svg);
//   } catch (error) {
//     res.status(500).send('Error generating trophies');
//   }
// });

// app.get('/health', (req, res) => {
//   res.json({ 
//     status: 'ok', 
//     themes: Object.keys(THEMES),
//     trophies: TROPHIES.map(t => t.name)
//   });
// });

// app.listen(PORT, () => {
//   console.log(`🏆 Trophy System running on port ${PORT}`);
// });
