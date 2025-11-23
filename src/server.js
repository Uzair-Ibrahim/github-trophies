import express from 'express';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3000;

// Color Themes
const THEMES = {
  default: {
    title: '#4c71f2',
    rank: '#4c71f2',
    background: '#ffffff',
    border: '#e1e4e8',
    text: '#586069'
  },
  dark: {
    title: '#58a6ff',
    rank: '#58a6ff',
    background: '#0d1117',
    border: '#30363d',
    text: '#8b949e'
  },
  radical: {
    title: '#fe428e',
    rank: '#f8d847',
    background: '#141321',
    border: '#a9fef7',
    text: '#a9fef7'
  },
  ocean: {
    title: '#64ffda',
    rank: '#64ffda',
    background: '#0a192f',
    border: '#64ffda',
    text: '#8892b0'
  }
};

// Trophy Definitions
const TROPHIES = [
  {
    id: 'commits',
    title: 'Commits',
    icon: '🔥',
    getValue: (stats) => stats.totalCommits,
    ranks: [
      { name: 'Unknown', min: 0, max: 0 },
      { name: 'C', min: 1, max: 99 },
      { name: 'B', min: 100, max: 499 },
      { name: 'A', min: 500, max: 999 },
      { name: 'AA', min: 1000, max: 4999 },
      { name: 'AAA', min: 5000, max: 9999 },
      { name: 'S', min: 10000, max: 19999 },
      { name: 'SS', min: 20000, max: 49999 },
      { name: 'SSS', min: 50000, max: Infinity }
    ]
  },
  {
    id: 'stars',
    title: 'Stars',
    icon: '⭐',
    getValue: (stats) => stats.totalStars,
    ranks: [
      { name: 'Unknown', min: 0, max: 0 },
      { name: 'C', min: 1, max: 9 },
      { name: 'B', min: 10, max: 49 },
      { name: 'A', min: 50, max: 199 },
      { name: 'AA', min: 200, max: 499 },
      { name: 'AAA', min: 500, max: 999 },
      { name: 'S', min: 1000, max: 4999 },
      { name: 'SS', min: 5000, max: 9999 },
      { name: 'SSS', min: 10000, max: Infinity }
    ]
  },
  {
    id: 'followers',
    title: 'Followers',
    icon: '👥',
    getValue: (stats) => stats.followers,
    ranks: [
      { name: 'Unknown', min: 0, max: 0 },
      { name: 'C', min: 1, max: 9 },
      { name: 'B', min: 10, max: 49 },
      { name: 'A', min: 50, max: 99 },
      { name: 'AA', min: 100, max: 199 },
      { name: 'AAA', min: 200, max: 499 },
      { name: 'S', min: 500, max: 999 },
      { name: 'SS', min: 1000, max: 4999 },
      { name: 'SSS', min: 5000, max: Infinity }
    ]
  },
  {
    id: 'repositories',
    title: 'Repositories',
    icon: '📦',
    getValue: (stats) => stats.publicRepos,
    ranks: [
      { name: 'Unknown', min: 0, max: 0 },
      { name: 'C', min: 1, max: 9 },
      { name: 'B', min: 10, max: 19 },
      { name: 'A', min: 20, max: 29 },
      { name: 'AA', min: 30, max: 49 },
      { name: 'AAA', min: 50, max: 99 },
      { name: 'S', min: 100, max: 199 },
      { name: 'SS', min: 200, max: 499 },
      { name: 'SSS', min: 500, max: Infinity }
    ]
  },
  {
    id: 'prs',
    title: 'Pull Requests',
    icon: '🔀',
    getValue: (stats) => stats.totalPRs,
    ranks: [
      { name: 'Unknown', min: 0, max: 0 },
      { name: 'C', min: 1, max: 9 },
      { name: 'B', min: 10, max: 49 },
      { name: 'A', min: 50, max: 99 },
      { name: 'AA', min: 100, max: 199 },
      { name: 'AAA', min: 200, max: 499 },
      { name: 'S', min: 500, max: 999 },
      { name: 'SS', min: 1000, max: 4999 },
      { name: 'SSS', min: 5000, max: Infinity }
    ]
  },
  {
    id: 'issues',
    title: 'Issues',
    icon: '🎯',
    getValue: (stats) => stats.totalIssues,
    ranks: [
      { name: 'Unknown', min: 0, max: 0 },
      { name: 'C', min: 1, max: 9 },
      { name: 'B', min: 10, max: 49 },
      { name: 'A', min: 50, max: 99 },
      { name: 'AA', min: 100, max: 199 },
      { name: 'AAA', min: 200, max: 499 },
      { name: 'S', min: 500, max: 999 },
      { name: 'SS', min: 1000, max: 4999 },
      { name: 'SSS', min: 5000, max: Infinity }
    ]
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

function generateTrophyCard(trophy, stats, theme) {
  const value = trophy.getValue(stats);
  const rank = getRankForValue(trophy, value);
  const isUnknown = rank.name === 'Unknown';
  
  return `
    <svg width="300" height="170" xmlns="http://www.w3.org/2000/svg">
      <!-- Background -->
      <rect width="300" height="170" fill="${theme.background}" rx="4.5"/>
      
      <!-- Border -->
      <rect x="0.5" y="0.5" width="299" height="169" 
            fill="none" stroke="${theme.border}" 
            stroke-width="1" rx="4.5"/>
      
      <!-- Trophy Icon Circle Background -->
      <circle cx="150" cy="50" r="35" fill="${theme.title}" opacity="0.1"/>
      
      <!-- Trophy Icon -->
      <text x="150" y="63" font-size="36" text-anchor="middle">
        ${isUnknown ? '🏆' : trophy.icon}
      </text>
      
      <!-- Title -->
      <text x="150" y="95" font-size="18" font-weight="600" 
            text-anchor="middle" fill="${theme.title}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto">
        ${trophy.title}
      </text>
      
      <!-- Rank Background -->
      <rect x="115" y="105" width="70" height="30" 
            fill="${theme.rank}" opacity="0.1" rx="4"/>
      
      <!-- Rank Text -->
      <text x="150" y="128" font-size="24" font-weight="700" 
            text-anchor="middle" fill="${theme.rank}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto">
        ${isUnknown ? '?' : rank.name}
      </text>
      
      <!-- Value -->
      <text x="150" y="155" font-size="14" font-weight="500" 
            text-anchor="middle" fill="${theme.text}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto">
        ${isUnknown ? '0' : value.toLocaleString()}
      </text>
    </svg>
  `;
}

function generateFullDisplay(stats, themeName, columns, noFrame, noBg) {
  const theme = THEMES[themeName] || THEMES.default;
  const trophySVGs = [];
  
  TROPHIES.forEach((trophy, index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;
    const x = col * 310;
    const y = row * 180;
    
    let svg = generateTrophyCard(trophy, stats, theme);
    
    // Remove frame if requested
    if (noFrame) {
      svg = svg.replace(/<rect x="0\.5"[^>]*><\/rect>/, '');
    }
    
    // Make background transparent if requested
    if (noBg) {
      svg = svg.replace(/fill="#[0-9a-f]{6}"/, 'fill="transparent"');
    }
    
    trophySVGs.push(`
      <g transform="translate(${x}, ${y})">
        ${svg}
      </g>
    `);
  });
  
  const rows = Math.ceil(TROPHIES.length / columns);
  const width = columns * 310;
  const height = rows * 180;
  
  return `
    <svg width="${width}" height="${height}" 
         xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="${noBg ? 'transparent' : theme.background}"/>
      ${trophySVGs.join('\n')}
    </svg>
  `;
}

app.get('/', async (req, res) => {
  const { 
    username, 
    theme = 'default',
    column = '6',
    'no-frame': noFrame = 'false',
    'no-bg': noBg = 'false'
  } = req.query;
  
  if (!username) {
    return res.status(400).send('Username parameter required');
  }
  
  try {
    const stats = await fetchGitHubStats(username);
    const svg = generateFullDisplay(
      stats, 
      theme, 
      parseInt(column),
      noFrame === 'true',
      noBg === 'true'
    );
    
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
    style: 'GitHub Profile Trophy Original',
    themes: Object.keys(THEMES),
    trophies: TROPHIES.map(t => t.title)
  });
});

app.listen(PORT, () => {
  console.log(`🏆 GitHub Profile Trophy System running on port ${PORT}`);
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
