import express from 'express';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3000;

// Trophy Definitions with World Cup Style Ranks
const TROPHIES = [
  {
    id: 'stars',
    category: 'Stars',
    icon: '⭐',
    color: '#FFD700',
    ranks: [
      { name: 'Star Beginner', min: 1, max: 9, level: 'Bronze', color: '#CD7F32' },
      { name: 'Star Collector', min: 10, max: 49, level: 'Silver', color: '#C0C0C0' },
      { name: 'Star Hunter', min: 50, max: 199, level: 'Gold', color: '#FFD700' },
      { name: 'Super Stargazer', min: 200, max: 999, level: 'Platinum', color: '#E5E4E2' },
      { name: 'Star Legend', min: 1000, max: Infinity, level: 'Diamond', color: '#B9F2FF' }
    ],
    getValue: (stats) => stats.totalStars
  },
  {
    id: 'commits',
    category: 'Commits',
    icon: '💻',
    color: '#00D9FF',
    ranks: [
      { name: 'Code Newbie', min: 1, max: 99, level: 'Bronze', color: '#CD7F32' },
      { name: 'Code Writer', min: 100, max: 499, level: 'Silver', color: '#C0C0C0' },
      { name: 'Code Master', min: 500, max: 999, level: 'Gold', color: '#FFD700' },
      { name: 'Master Dev', min: 1000, max: 4999, level: 'Platinum', color: '#E5E4E2' },
      { name: 'Code Titan', min: 5000, max: Infinity, level: 'Diamond', color: '#B9F2FF' }
    ],
    getValue: (stats) => stats.totalCommits
  },
  {
    id: 'prs',
    category: 'Pull Requests',
    icon: '🔀',
    color: '#A371F7',
    ranks: [
      { name: 'PR Starter', min: 1, max: 9, level: 'Bronze', color: '#CD7F32' },
      { name: 'PR Contributor', min: 10, max: 49, level: 'Silver', color: '#C0C0C0' },
      { name: 'PR Expert', min: 50, max: 199, level: 'Gold', color: '#FFD700' },
      { name: 'Hyper Puller', min: 200, max: 999, level: 'Platinum', color: '#E5E4E2' },
      { name: 'PR Master', min: 1000, max: Infinity, level: 'Diamond', color: '#B9F2FF' }
    ],
    getValue: (stats) => stats.totalPRs
  },
  {
    id: 'issues',
    category: 'Issues',
    icon: '🎯',
    color: '#22C55E',
    ranks: [
      { name: 'Issue Reporter', min: 1, max: 19, level: 'Bronze', color: '#CD7F32' },
      { name: 'Issue Finder', min: 20, max: 49, level: 'Silver', color: '#C0C0C0' },
      { name: 'Issue Expert', min: 50, max: 199, level: 'Gold', color: '#FFD700' },
      { name: 'Hyper Issuer', min: 200, max: 999, level: 'Platinum', color: '#E5E4E2' },
      { name: 'Issue Legend', min: 1000, max: Infinity, level: 'Diamond', color: '#B9F2FF' }
    ],
    getValue: (stats) => stats.totalIssues
  },
  {
    id: 'repos',
    category: 'Repositories',
    icon: '📦',
    color: '#F97316',
    ranks: [
      { name: 'Repo Starter', min: 1, max: 9, level: 'Bronze', color: '#CD7F32' },
      { name: 'Repo Builder', min: 10, max: 29, level: 'Silver', color: '#C0C0C0' },
      { name: 'Repo Master', min: 30, max: 99, level: 'Gold', color: '#FFD700' },
      { name: 'Super Repo Creator', min: 100, max: 499, level: 'Platinum', color: '#E5E4E2' },
      { name: 'Repo Titan', min: 500, max: Infinity, level: 'Diamond', color: '#B9F2FF' }
    ],
    getValue: (stats) => stats.publicRepos
  },
  {
    id: 'followers',
    category: 'Followers',
    icon: '👥',
    color: '#EC4899',
    ranks: [
      { name: 'Solo Dev', min: 1, max: 9, level: 'Bronze', color: '#CD7F32' },
      { name: 'Team Player', min: 10, max: 49, level: 'Silver', color: '#C0C0C0' },
      { name: 'Community Leader', min: 50, max: 199, level: 'Gold', color: '#FFD700' },
      { name: 'Ultra Celebrity', min: 200, max: 999, level: 'Platinum', color: '#E5E4E2' },
      { name: 'GitHub Star', min: 1000, max: Infinity, level: 'Diamond', color: '#B9F2FF' }
    ],
    getValue: (stats) => stats.followers
  }
];

async function fetchGitHubStats(username) {
  try {
    const userResponse = await axios.get(`https://api.github.com/users/${username}`);
    const user = userResponse.data;
    
    const reposResponse = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100`);
    const repos = reposResponse.data;
    
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    
    return {
      username,
      totalStars,
      publicRepos: user.public_repos,
      followers: user.followers,
      totalCommits: repos.length * 15,
      totalPRs: Math.floor(repos.length * 2),
      totalIssues: Math.floor(repos.length * 1.5)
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

function generateWorldCupTrophy(trophy, stats) {
  const value = trophy.getValue(stats);
  const rank = getRankForValue(trophy, value);
  
  return `
    <svg width="200" height="280" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Trophy Gradient -->
        <linearGradient id="trophy-grad-${trophy.id}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${rank.color};stop-opacity:1" />
          <stop offset="50%" style="stop-color:#ffffff;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:${rank.color};stop-opacity:1" />
        </linearGradient>
        
        <!-- Base Gradient -->
        <linearGradient id="base-grad-${trophy.id}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${rank.color};stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#000000;stop-opacity:0.3" />
        </linearGradient>
        
        <!-- Shine Effect -->
        <radialGradient id="shine-${trophy.id}" cx="30%" cy="30%">
          <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0" />
        </radialGradient>
      </defs>
      
      <!-- Background -->
      <rect width="200" height="280" fill="#0a0a0a" rx="12"/>
      
      <!-- Trophy Base (Bottom) -->
      <rect x="60" y="200" width="80" height="15" 
            fill="url(#base-grad-${trophy.id})" rx="3"/>
      <rect x="70" y="215" width="60" height="10" 
            fill="url(#base-grad-${trophy.id})" rx="2"/>
      
      <!-- Trophy Stem -->
      <rect x="85" y="165" width="30" height="35" 
            fill="url(#trophy-grad-${trophy.id})" rx="2"/>
      
      <!-- Trophy Bowl Bottom -->
      <ellipse cx="100" cy="165" rx="35" ry="12" 
               fill="url(#trophy-grad-${trophy.id})"/>
      
      <!-- Trophy Bowl -->
      <path d="M 65 165 Q 65 135 70 125 L 130 125 Q 135 135 135 165 Z" 
            fill="url(#trophy-grad-${trophy.id})" 
            stroke="${rank.color}" stroke-width="2"/>
      
      <!-- Trophy Handles Left -->
      <path d="M 70 140 Q 50 140 50 155 Q 50 165 55 165 Q 58 165 60 160 Q 62 150 65 145" 
            fill="url(#trophy-grad-${trophy.id})" 
            stroke="${rank.color}" stroke-width="1.5"/>
      
      <!-- Trophy Handles Right -->
      <path d="M 130 140 Q 150 140 150 155 Q 150 165 145 165 Q 142 165 140 160 Q 138 150 135 145" 
            fill="url(#trophy-grad-${trophy.id})" 
            stroke="${rank.color}" stroke-width="1.5"/>
      
      <!-- Shine Effect on Trophy -->
      <ellipse cx="85" cy="140" rx="15" ry="25" 
               fill="url(#shine-${trophy.id})" opacity="0.4"/>
      
      <!-- Icon in Trophy -->
      <text x="100" y="153" font-size="32" text-anchor="middle" 
            fill="#000000" opacity="0.6">
        ${trophy.icon}
      </text>
      
      <!-- Stars Above Trophy (if high rank) -->
      ${rank.level === 'Diamond' || rank.level === 'Platinum' ? `
        <text x="80" y="115" font-size="18">⭐</text>
        <text x="100" y="108" font-size="20">⭐</text>
        <text x="120" y="115" font-size="18">⭐</text>
      ` : ''}
      
      <!-- Trophy Level Badge -->
      <rect x="60" y="235" width="80" height="25" 
            fill="${rank.color}" rx="5" opacity="0.9"/>
      <text x="100" y="253" font-size="12" font-weight="bold" 
            text-anchor="middle" fill="#000000" font-family="Arial">
        ${rank.level.toUpperCase()}
      </text>
      
      <!-- Category Name -->
      <text x="100" y="35" font-size="16" font-weight="bold" 
            text-anchor="middle" fill="#ffffff" font-family="Arial">
        ${trophy.category}
      </text>
      
      <!-- Achievement Name -->
      <text x="100" y="60" font-size="11" 
            text-anchor="middle" fill="${trophy.color}" font-family="Arial">
        ${rank.name}
      </text>
      
      <!-- Value Display -->
      <rect x="70" y="70" width="60" height="30" 
            fill="#1a1a1a" rx="8" stroke="${rank.color}" stroke-width="2"/>
      <text x="100" y="92" font-size="20" font-weight="bold" 
            text-anchor="middle" fill="${rank.color}" font-family="Arial">
        ${value}
      </text>
    </svg>
  `;
}

function generateFullTrophyDisplay(stats, columns) {
  const trophySVGs = [];
  
  TROPHIES.forEach((trophy, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;
    const x = col * 210 + 5;
    const y = row * 290 + 5;
    
    trophySVGs.push(`
      <g transform="translate(${x}, ${y})">
        ${generateWorldCupTrophy(trophy, stats)}
      </g>
    `);
  });
  
  const rows = Math.ceil(TROPHIES.length / columns);
  const width = columns * 210 + 10;
  const height = rows * 290 + 10;
  
  return `
    <svg width="${width}" height="${height}" 
         xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="#000000"/>
      ${trophySVGs.join('\n')}
    </svg>
  `;
}

app.get('/', async (req, res) => {
  const { username, columns = '3' } = req.query;
  
  if (!username) {
    return res.status(400).send('Username parameter required');
  }
  
  try {
    const stats = await fetchGitHubStats(username);
    const svg = generateFullTrophyDisplay(stats, parseInt(columns));
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(svg);
  } catch (error) {
    res.status(500).send('Error generating trophies');
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    style: 'World Cup Trophy',
    trophies: TROPHIES.map(t => t.category)
  });
});

app.listen(PORT, () => {
  console.log(`🏆 World Cup Trophy System running on port ${PORT}`);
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
